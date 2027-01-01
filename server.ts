import express from 'express';
import path from 'path';
import cors from 'cors';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import QRCode from 'qrcode';
import { db, initDatabase, DDL_SCHEMA_SQL, getDbConfig, PACKAGES, licenseStatusByUserId, getInstitutionByUserId, saveContactMessage, unsubscribeByToken, logAudit, logAdminAudit } from './src/server/db';
import { createCaptcha, verifyCaptcha, checkCaptcha, turnstileConfigured, turnstileSiteKey, rateLimit, isValidEmail, verifyPassword } from './src/server/security';
import { sendVerificationEmail, sendContactEmail, sendPasswordResetEmail, BRAND_NAME } from './src/server/mailer';
import { generateSecret, verifyTotp, otpauthUrl, isStrongPassword, isStrongUsername } from './src/server/totp';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  const ALLOWED_ORIGINS = new Set(
    [
      process.env.APP_URL || 'https://menu.polimersoft.com',
      'https://menu.polimersoft.com',
      'http://localhost:5173',
      'http://localhost:3000',
    ].filter(Boolean)
  );
  app.use(cors({
    origin(origin, cb) {
      if (!origin || ALLOWED_ORIGINS.has(origin)) return cb(null, true);
      return cb(null, false);
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  }));
  app.use(express.json({ limit: '10mb' }));
  app.set('trust proxy', true);

  function maintenancePage(message: string): string {
    const safe = (message || 'Sitemiz kısa süreli bakım çalışmasında. En kısa sürede tekrar hizmetinizdeyiz.')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Bakımdayız · Polimersoft QR Menü</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0a08;color:#f5e6d3;font-family:system-ui,-apple-system,Segoe UI,sans-serif;padding:24px}main{max-width:480px;text-align:center}.badge{display:inline-flex;align-items:center;gap:8px;border:1px solid rgba(229,169,98,.35);border-radius:999px;padding:6px 14px;font-size:12px;font-weight:700;color:#e5a962;background:rgba(229,169,98,.08)}.dot{width:7px;height:7px;border-radius:50%;background:#e5a962}h1{margin:18px 0 10px;font-size:28px;line-height:1.2}p{margin:0;color:#a49d95;line-height:1.6}.info{margin-top:24px;font-size:13px;color:#6f6862}</style></head>
<body><main><div class="badge"><span class="dot"></span>Bakım modu</div><h1>Kısa bir bakım çalışması yapıyoruz</h1><p>${safe}</p><p class="info">Polimersoft &middot; Gaziosmanpaşa, İstanbul &middot; +90 543 507 33 42 &middot; info@polimersoft.com</p></main></body></html>`;
  }

  // Bakım modu: süper admin paneli ve API'ler açık kalır, ziyaretçiler bakım ekranı görür.
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    const p = req.path || '/';
    if (
      p.startsWith('/api') ||
      p === '/super-admin' || p.startsWith('/super-admin/') ||
      p.startsWith('/assets/') || p.startsWith('/@') || p.startsWith('/src/') || p.startsWith('/node_modules/') ||
      /\.[a-z0-9]+$/i.test(p)
    ) return next();
    if (db.getSiteSetting('maintenance_mode') !== '1') return next();
    res.status(503);
    res.setHeader('Retry-After', '3600');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.send(maintenancePage(db.getSiteSetting('maintenance_message') || ''));
  });

  function emptyHubStats() {
    const trend: { date: string; count: number }[] = [];
    const now = new Date();
    for (let k = 6; k >= 0; k--) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - k));
      trend.push({ date: d.toISOString().slice(0, 10), count: 0 });
    }
    return {
      project: 'menu',
      status: 'degraded',
      totalUsers: 0,
      activeLicenses: 0,
      trialUsers: 0,
      newUsers7d: 0,
      pendingRequests: 0,
      unreadMessages: 0,
      recentUsers: [],
      recentRequests: [],
      recentMessages: [],
      dailyTrend: trend,
      excludedUsers: 0,
    };
  }

  app.get('/api/hub/stats', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const secret = String(process.env.HUB_STATS_SECRET || '');
    const provided = req.headers['x-hub-secret'];
    if (!secret || typeof provided !== 'string' || !provided) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const a = crypto.createHash('sha256').update(provided, 'utf8').digest();
    const b = crypto.createHash('sha256').update(secret, 'utf8').digest();
    if (!crypto.timingSafeEqual(a, b)) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    try {
      const stats = db.getHubStats(req.query.exclude_emails);
      return res.json({ project: 'menu', status: 'online', ...stats });
    } catch {
      return res.json(emptyHubStats());
    }
  });

  // ---- HUB bakım modu ucu (sunucudan sunucuya, x-hub-secret) ----
  const hubMaintSecretOk = (req: express.Request): boolean => {
    const secret = String(process.env.HUB_STATS_SECRET || '');
    const provided = req.headers['x-hub-secret'];
    if (!secret || typeof provided !== 'string' || !provided) return false;
    const a = crypto.createHash('sha256').update(provided, 'utf8').digest();
    const b = crypto.createHash('sha256').update(secret, 'utf8').digest();
    return crypto.timingSafeEqual(a, b);
  };
  app.get('/api/hub/maintenance', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!hubMaintSecretOk(req)) return res.status(401).json({ error: 'Unauthorized' });
    res.json({
      mode: db.getSiteSetting('maintenance_mode') === '1',
      message: db.getSiteSetting('maintenance_message') || '',
    });
  });
  app.post('/api/hub/maintenance', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!hubMaintSecretOk(req)) return res.status(401).json({ error: 'Unauthorized' });
    const b = req.body || {};
    const mode = b.mode === true || b.mode === '1' || b.mode === 1;
    const current = db.getSiteSetting('maintenance_message') || '';
    const message = String(b.message ?? current).slice(0, 500) || current;
    db.setSiteSetting('maintenance_mode', mode ? '1' : '0');
    if (message) db.setSiteSetting('maintenance_message', message);
    res.json({ ok: true, mode, message });
  });

  // ---- Oturum / çerez yardımcıları ----
  function readCookie(req: express.Request, name: string): string | null {
    const header = req.headers['cookie'];
    if (typeof header !== 'string') return null;
    for (const part of header.split(';')) {
      const idx = part.indexOf('=');
      if (idx < 0) continue;
      if (part.slice(0, idx).trim() === name) return decodeURIComponent(part.slice(idx + 1).trim());
    }
    return null;
  }
  function getToken(req: express.Request): string | null {
    const auth = req.headers['authorization'];
    if (typeof auth === 'string' && auth.startsWith('Bearer ')) return auth.slice(7).trim();
    return readCookie(req, 'ps_session');
  }
  function authUser(req: express.Request): any | null {
    const token = getToken(req);
    if (!token) return null;
    return db.getSessionUser(token) || null;
  }
  function setSessionCookie(res: express.Response, token: string) {
    res.append('Set-Cookie', `ps_session=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${7 * 86400}`);
  }
  function clearSessionCookie(res: express.Response) {
    res.append('Set-Cookie', 'ps_session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0');
  }
  function clientIp(req: express.Request): string {
    return String((req.headers['x-forwarded-for'] as string || '').split(',')[0].trim() || req.ip || 'unknown');
  }
  // Zorunlu şifre değiştirme (must_change_password=1) sırasında açık kalan uçlar
  const MUST_CHANGE_ALLOWED_PATHS = new Set<string>([
    '/api/change-password',
    '/api/logout',
    '/api/me',
    '/api/auth/me',
    '/api/impersonation/stop',
    '/api/admin/login',
    '/api/admin/2fa',
    '/api/health',
    '/api/captcha',
    '/api/captcha-config',
    '/api/legal',
    '/api/register',
    '/api/verify-email',
    '/api/resend-code',
    '/api/unsubscribe',
    '/api/auth/google',
    '/api/auth/google/callback',
    '/api/hub/stats',
  ]);
  function isMustChangeAllowedPath(p: string): boolean {
    return MUST_CHANGE_ALLOWED_PATHS.has(p) || p.startsWith('/api/auth/google');
  }
  function mustChangeBlock(res: express.Response) {
    res.status(403).json({ error: 'MUST_CHANGE_PASSWORD', code: 'MUST_CHANGE_PASSWORD', mustChangePassword: true });
  }
  function requireAuth(req: express.Request, res: express.Response): any | null {
    const u = authUser(req);
    if (!u) { res.status(401).json({ error: 'Oturum gerekli' }); return null; }
    if (u.mustChangePassword && !isMustChangeAllowedPath(req.path)) { mustChangeBlock(res); return null; }
    return u;
  }
  function isSuperRole(user: any): boolean {
    const role = String(user?.role || '').trim();
    return role === 'superadmin' || role === 'super_admin';
  }
  function sessionUserPayload(u: any) {
    return {
      id: u.id,
      username: u.username,
      role: u.role,
      email: u.email ?? null,
      emailVerified: Number(u.email_verified ?? 1) === 1,
      institutionId: u.institution_id ?? null,
      mustChangePassword: !!u.mustChangePassword,
      impersonation: u.impersonation || null,
    };
  }
  // İçerik (menü/masa vb.) sahibi kiracı kimliğini oturumdan türetir.
  // İstemciden gelen ?u parametresi yalnızca yetkili kiracıyla eşleşiyorsa kabul edilir.
  function contentUserId(req: express.Request, res: express.Response): string | null {
    const user = requireAuth(req, res);
    if (!user) return null;
    const q = String((req.query.u as string) || '');
    if (isSuperRole(user)) return q || user.id;
    const inst = getInstitutionByUserId(user.id);
    const ownerId = inst?.user_id || user.id;
    if (q && q !== ownerId && q !== user.id) {
      res.status(403).json({ error: 'Bu kurumun verilerine erişim yetkiniz yok' });
      return null;
    }
    return ownerId;
  }

  // Bekleyen 2FA doğrulamaları (kısa ömürlü, bellek içi)
  const pending2fa = new Map<string, { userId: string; expires: number; attempts: number }>();
  setInterval(() => {
    const now = Date.now();
    for (const [k, v] of pending2fa) if (v.expires < now) pending2fa.delete(k);
  }, 60 * 1000).unref?.();

  // ---- Paket limit & özellik yardımcıları ----
  const LIMIT_MESSAGES: Record<string, string> = {
    items: 'Paket limitinize ulaştınız. Daha fazla ürün eklemek için üst pakete geçmek için bizimle iletişime geçin.',
    categories: 'Paket limitinize ulaştınız. Daha fazla kategori eklemek için üst pakete geçmek için bizimle iletişime geçin.',
    tables: 'Paket limitinize ulaştınız. Daha fazla masa eklemek için üst pakete geçmek için bizimle iletişime geçin.',
  };
  function limitForKind(st: any, kind: string): number | null {
    if (kind === 'items') return st.maxItems;
    if (kind === 'categories') return st.maxCategories;
    if (kind === 'tables') return st.maxTables;
    return null;
  }
  // Oluşturma sırasında limit kontrolü. Mevcut kaydın güncellenmesi engellenmez.
  function enforceLimit(res: express.Response, ownerId: string, kind: 'items' | 'categories' | 'tables'): boolean {
    const st = licenseStatusByUserId(ownerId);
    if (!st.hasInstitution) return true; // eski/bağımsız kurumlar kilitlenmez
    const max = limitForKind(st, kind);
    if (max == null) return true; // sınırsız
    const counts = db.countContent(ownerId);
    const current = kind === 'items' ? counts.items : kind === 'categories' ? counts.categories : counts.tables;
    if (current >= max) {
      res.status(403).json({
        error: LIMIT_MESSAGES[kind] || 'Paket limitinize ulaştınız.',
        code: 'LIMIT_REACHED',
        kind,
        limit: max,
        current,
        packageName: st.packageName,
      });
      return false;
    }
    return true;
  }
  function featureAllowed(ownerId: string, feature: 'multilang' | 'branding' | 'salon' | 'waiter' | 'prioritySupport' | 'vipSupport'): boolean {
    const st = licenseStatusByUserId(ownerId);
    if (!st.hasInstitution) return true;
    return !!st.features?.[feature];
  }
  function enforceFeature(res: express.Response, ownerId: string, feature: 'multilang' | 'branding' | 'salon' | 'waiter' | 'prioritySupport' | 'vipSupport', label: string): boolean {
    if (featureAllowed(ownerId, feature)) return true;
    const st = licenseStatusByUserId(ownerId);
    res.status(403).json({
      error: `Bu özellik mevcut paketinizde (${st.packageName || '-'}) kapalı. Paket yükseltmek için bizimle iletişime geçin.`,
      code: 'FEATURE_LOCKED',
      feature,
      label,
      packageName: st.packageName,
    });
    return false;
  }

  // Polimersoft panelinden tek tıkla süper admin girişi (HMAC imzalı kısa ömürlü token)
  app.get('/api/sso/enter', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Referrer-Policy', 'no-referrer');
    try {
      const secret = process.env.SSO_SHARED_SECRET || '';
      const token = String(req.query.token || '');
      if (secret.length < 16 || !token) return res.status(404).send('SSO kapalı');
      const [payload, sig] = token.split('.');
      if (!payload || !sig) return res.status(400).send('Geçersiz token');
      const expected = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
      const a = Buffer.from(sig);
      const b = Buffer.from(expected);
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(403).send('Geçersiz imza');
      const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { aud?: string; exp?: number };
      const now = Math.floor(Date.now() / 1000);
      if (data.aud !== 'menu' || typeof data.exp !== 'number' || data.exp < now) return res.status(403).send('Token süresi dolmuş');
      const admin = db.getPrimarySuperAdmin();
      if (!admin) return res.status(404).send('Süper admin bulunamadı');
      const sessionToken = db.createSession(admin.id);
      const tokenJson = JSON.stringify(sessionToken).replace(/</g, '\\u003c');
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.send(`<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer"><meta name="robots" content="noindex"><title>Yönlendiriliyor…</title></head><body style="background:#0b0a08;color:#f5e6d3;font-family:system-ui;display:grid;place-items:center;min-height:100vh;margin:0"><p>Süper admin paneline yönlendiriliyorsunuz…</p><script>try{localStorage.setItem('qr_sa_token',${tokenJson});}catch(e){}location.replace('/super-admin');</script></body></html>`);
    } catch {
      return res.status(400).send('SSO hatası');
    }
  });

  // SQLite veritabanını başlat / şemayı doğrula
  initDatabase().catch((e) => {
    console.warn('[SQLite Initial Connect]', e.message);
  });

  // Süper admin oturum doğrulama
  function requireSuper(req: express.Request, res: express.Response): any | null {
    const u = authUser(req);
    if (!u) { res.status(401).json({ error: 'Oturum gerekli' }); return null; }
    if (!isSuperRole(u)) { res.status(403).json({ error: 'Yetkisiz' }); return null; }
    if (u.mustChangePassword) { mustChangeBlock(res); return null; }
    return u;
  }

  // Aktif oturum bilgisi (mustChangePassword + impersonation dâhil)
  const meHandler = (req: express.Request, res: express.Response) => {
    const u = requireAuth(req, res);
    if (!u) return;
    try {
      res.json({
        ok: true,
        user: sessionUserPayload(u),
        mustChangePassword: !!u.mustChangePassword,
        impersonation: u.impersonation || null,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  };
  app.get('/api/me', meHandler);
  app.get('/api/auth/me', meHandler);

  // Zorunlu şifre değiştirme kapısı: must_change_password=1 olan oturumlar
  // change-password / logout / me ve zorunlu public uçlar dışında 403 alır.
  app.use((req, res, next) => {
    if (!req.path.startsWith('/api/')) return next();
    if (isMustChangeAllowedPath(req.path)) return next();
    const token = getToken(req);
    if (!token) return next();
    const u = db.getSessionUser(token);
    if (!u || !u.mustChangePassword) return next();
    return mustChangeBlock(res);
  });

  // Lisans kapısı: süresi dolmuş / askıya alınmış kurumlarda yazma işlemlerini engeller
  app.use((req, res, next) => {
    const mutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method);
    if (!mutating) return next();
    if (
      req.path.startsWith('/api/super-admin') ||
      req.path === '/api/register' ||
      req.path === '/api/verify-email' ||
      req.path === '/api/resend-code' ||
      req.path === '/api/contact' ||
      req.path === '/api/captcha' ||
      req.path === '/api/waiter-call' ||
      req.path === '/api/admin/login' ||
      req.path === '/api/logout' ||
      req.path === '/api/change-password' ||
      req.path === '/api/impersonation/stop' ||
      req.path === '/api/account/password' ||
      req.path.startsWith('/api/auth/')
    ) return next();
    // Oturum yoksa requireAuth ilgili rotada 401 döndürür.
    const user = authUser(req);
    if (!user) return next();
    if (isSuperRole(user)) return next();
    const targetId = String((req.query.u as string) || user.id);
    const st = licenseStatusByUserId(targetId);
    if (st.hasInstitution && (st.expired || st.suspended)) {
      return res.status(403).json({
        error: st.suspended ? 'Kurum hesabı askıya alınmış' : 'Lisans süreniz doldu',
        code: 'LICENSE_EXPIRED',
        license: st,
      });
    }
    next();
  });

  // --- Google OAuth yardımcıları ---
  const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
  const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
  const OAUTH_STATE_COOKIE = 'g_oauth_state';

  const getGoogleOrigin = (req: express.Request): string => {
    const appUrl = String(process.env.APP_URL || '').trim().replace(/\/+$/, '');
    if (/^https?:\/\//i.test(appUrl)) return appUrl;
    const xfHost = req.headers['x-forwarded-host'];
    const host = (typeof xfHost === 'string' && xfHost.split(',')[0].trim()) || String(req.headers['host'] || '');
    const xfProto = req.headers['x-forwarded-proto'];
    const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host);
    const proto = (typeof xfProto === 'string' && xfProto.split(',')[0].trim()) || (isLocal ? 'http' : 'https');
    return `${proto}://${host}`;
  };

  const readOAuthCookie = (req: express.Request, name: string): string => {
    try { return readCookie(req, name) || ''; } catch { return ''; }
  };

  const safeEqualStr = (a: string, b: string): boolean => {
    const ba = Buffer.from(a, 'utf8');
    const bb = Buffer.from(b, 'utf8');
    return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
  };

  const decodeIdToken = (idToken: string): any | null => {
    try {
      const parts = idToken.split('.');
      if (parts.length < 2) return null;
      const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(Buffer.from(b64, 'base64').toString('utf8'));
    } catch {
      return null;
    }
  };

  const oauthErrorUrl = (from: string, code: string): string =>
    from === 'kayit'
      ? `/kayit?oauth_error=${encodeURIComponent(code)}`
      : `/?admin=true&oauth_error=${encodeURIComponent(code)}`;

  // --- Google OAuth: başlat ---
  app.get('/api/auth/google', (req, res) => {
    try {
      const from = req.query.from === 'kayit' ? 'kayit' : 'login';
      const clientId = String(process.env.GOOGLE_CLIENT_ID || '').trim();
      if (!clientId) return res.redirect(302, oauthErrorUrl(from, 'disabled'));
      const origin = getGoogleOrigin(req);
      const redirectUri = `${origin}/api/auth/google/callback`;
      const state = crypto.randomBytes(16).toString('base64url') + '.' + from;
      res.cookie(OAUTH_STATE_COOKIE, state, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 10 * 60 * 1000,
        secure: origin.startsWith('https://'),
      });
      const params = new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        response_type: 'code',
        scope: 'openid email profile',
        state,
        prompt: 'select_account',
      });
      return res.redirect(302, `${GOOGLE_AUTH_URL}?${params.toString()}`);
    } catch (err: any) {
      console.warn('[Google OAuth] başlatma hatası:', err?.message || err);
      return res.redirect(302, oauthErrorUrl('login', 'token'));
    }
  });

  // --- Google OAuth: callback ---
  app.get('/api/auth/google/callback', async (req, res) => {
    const stateCookie = readOAuthCookie(req, OAUTH_STATE_COOKIE);
    const from = stateCookie.endsWith('.kayit') ? 'kayit' : 'login';
    const secureCookie = getGoogleOrigin(req).startsWith('https://');
    const clearState = () =>
      res.clearCookie(OAUTH_STATE_COOKIE, { httpOnly: true, sameSite: 'lax', path: '/', secure: secureCookie });
    const fail = (code: string) => {
      clearState();
      return res.redirect(302, oauthErrorUrl(from, code));
    };

    try {
      const clientId = String(process.env.GOOGLE_CLIENT_ID || '').trim();
      const clientSecret = String(process.env.GOOGLE_CLIENT_SECRET || '').trim();
      if (!clientId || !clientSecret) return fail('disabled');
      if (req.query.error) return fail('denied');
      const code = typeof req.query.code === 'string' ? req.query.code : '';
      const state = typeof req.query.state === 'string' ? req.query.state : '';
      if (!stateCookie || !code || !state || !safeEqualStr(state, stateCookie)) return fail('state');
      clearState();

      const origin = getGoogleOrigin(req);
      const redirectUri = `${origin}/api/auth/google/callback`;
      let idToken = '';
      try {
        const body = new URLSearchParams({
          code,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: redirectUri,
          grant_type: 'authorization_code',
        });
        const tokenRes = await fetch(GOOGLE_TOKEN_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: body.toString(),
        });
        if (!tokenRes.ok) return fail('token');
        const tokenJson: any = await tokenRes.json();
        idToken = typeof tokenJson?.id_token === 'string' ? tokenJson.id_token : '';
      } catch {
        return fail('token');
      }
      if (!idToken) return fail('token');

      const payload = decodeIdToken(idToken);
      if (!payload || payload.email_verified !== true || !payload.email || !payload.sub) return fail('email');
      const email = String(payload.email).trim().toLowerCase();
      const name = String(payload.name || '').trim() || email.split('@')[0];
      const sub = String(payload.sub);
      const ip = clientIp(req);

      let userId = '';
      let isSuper = false;
      let isNewUser = false;
      try {
        const user = db.findUserByGoogleId(sub) || db.findUserByEmail(email);
        if (user) {
          if (Number(user.active ?? 1) === 0) return fail('inactive');
          const inst = getInstitutionByUserId(user.id);
          if (inst && Number(inst.active) === 0) return fail('inactive');
          db.linkGoogleAccount(user.id, sub);
          userId = user.id;
          const role = String(user.role || '').trim();
          isSuper = role === 'superadmin' || role === 'super_admin';
        } else {
          const created = db.registerGoogle({ name, email, googleId: sub, consentIp: ip });
          userId = created.userId;
          isNewUser = true;
        }
      } catch (e: any) {
        console.warn('[Google OAuth] kayıt/eşleştirme hatası:', e?.message || e);
        return fail('signup');
      }

      const token = db.createSession(userId);
      setSessionCookie(res, token);
      const publicUser = db.getPublicUser(userId);
      if (!publicUser) return fail('signup');
      logAudit(
        isNewUser ? 'auth.oauth.signup' : 'auth.login.ok',
        `Google ile ${isNewUser ? 'kayıt' : 'giriş'}: ${email.slice(0, 80)}`,
        ip,
        userId,
        publicUser.institutionId ?? null
      );
      const dest = isSuper ? '/?admin=true' : `/?u=${encodeURIComponent(userId)}&admin=true`;
      const safeJson = (v: any) => JSON.stringify(v).replace(/</g, '\\u003c');
      res.setHeader('Cache-Control', 'no-store');
      res.type('html').send(`<!doctype html>
<html lang="tr">
<head><meta charset="utf-8"><title>Giriş yapılıyor…</title></head>
<body>
<script>
try {
  sessionStorage.setItem('admin_token', ${safeJson(token)});
  sessionStorage.setItem('admin_user', ${safeJson(JSON.stringify(publicUser))});
} catch (e) {}
window.location.replace(${safeJson(dest)});
</script>
<p>Yönlendiriliyorsunuz… <a href="${dest.replace(/&/g, '&amp;')}">Devam et</a></p>
</body>
</html>`);
      return;
    } catch (err: any) {
      console.warn('[Google OAuth] callback hatası:', err?.message || err);
      return fail('token');
    }
  });

  // --- API ROUTES ---

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.get('/api/unsubscribe', (req, res) => {
    const ok = unsubscribeByToken(String(req.query.token || ''));
    if (ok) logAudit('consent.unsubscribe', 'Pazarlama izni kaldırıldı', req.ip);
    const title = ok ? 'İzniniz kaldırıldı' : 'Bağlantı geçersiz';
    const message = ok
      ? 'Pazarlama amaçlı e-posta ve SMS gönderimlerinden çıkarıldınız. Teşekkür ederiz.'
      : 'Bu çıkış bağlantısı geçersiz veya daha önce kullanılmış.';
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.status(ok ? 200 : 404).send(
      `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head><body style="font-family:system-ui,sans-serif;background:#f4f7fb;color:#0a1628;display:flex;min-height:100vh;align-items:center;justify-content:center;margin:0"><div style="background:#fff;border-radius:16px;padding:32px;max-width:420px;text-align:center"><h1 style="font-size:20px;margin:0 0 12px">${title}</h1><p style="font-size:14px;line-height:1.6;margin:0">${message}</p></div></body></html>`
    );
  });

  // Sunucu tarafında doğrulanan CAPTCHA (SVG matematik)
  app.get('/api/captcha', (req, res) => {
    try {
      const c = createCaptcha();
      // Güvenlik: cevap/ifade JSON'da gönderilmez, yalnızca görsel SVG döner.
      res.json({ id: c.id, svg: c.svg });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/captcha-config', (_req, res) =>
    res.json({
      enabled: turnstileConfigured(),
      provider: turnstileConfigured() ? 'turnstile' : 'svg',
      siteKey: turnstileConfigured() ? turnstileSiteKey() : null,
    }),
  );

  // Lisans durumu (panel üst bandı + kilit ekranı için)
  app.get('/api/license', (req, res) => {
    try {
      const u = (req.query.u as string) || 'admin-1';
      const st = licenseStatusByUserId(u);
      res.json(st);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Herkese açık WhatsApp iletişim ayarı (lisans talebi yönlendirmesi)
  app.get('/api/whatsapp', (req, res) => {
    try {
      res.json(db.getWhatsappConfig());
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Kullanıcının kendi lisans uzatma talepleri
  app.get('/api/license/requests', (req, res) => {
    try {
      const auth = req.headers['authorization'];
      const sessionUser = typeof auth === 'string' && auth.startsWith('Bearer ')
        ? db.getSessionUser(auth.slice(7).trim())
        : null;
      if (!sessionUser) return res.status(401).json({ error: 'Oturum gerekli' });
      res.json({ requests: db.listLicenseRequestsByUser(sessionUser.id) });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Lisans uzatma talebi gönder
  app.post('/api/license/request', (req, res) => {
    try {
      const auth = req.headers['authorization'];
      const sessionUser = typeof auth === 'string' && auth.startsWith('Bearer ')
        ? db.getSessionUser(auth.slice(7).trim())
        : null;
      if (!sessionUser) return res.status(401).json({ error: 'Oturum gerekli' });
      const inst = getInstitutionByUserId(sessionUser.id);
      if (!inst) return res.status(400).json({ error: 'Kurum bulunamadı' });
      const result = db.createLicenseRequest(inst.id, sessionUser.id, req.body?.message);
      res.json({ ok: true, ...result });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Yeni kurum kaydı (e-posta doğrulanınca 7 gün ücretsiz deneme aktive olur)
  app.post('/api/register', async (req, res) => {
    try {
      const ip = clientIp(req);
      const rl = rateLimit(`register:${ip}`, 5, 60 * 60 * 1000);
      if (!rl.allowed) {
        res.setHeader('Retry-After', String(rl.retryAfter));
        return res.status(429).json({ error: `Çok fazla kayıt denemesi. ${rl.retryAfter} sn sonra tekrar deneyin.` });
      }
      const b = req.body || {};
      if (!(await checkCaptcha(b, ip))) {
        return res.status(400).json({ error: 'Güvenlik doğrulaması hatalı veya süresi dolmuş. Lütfen tekrar deneyin.', code: 'CAPTCHA' });
      }
      if (String(b.pin || '').length < 4) {
        return res.status(400).json({ error: 'Şifre (PIN) en az 4 karakter olmalı' });
      }
      if (!isValidEmail(String(b.email || ''))) {
        return res.status(400).json({ error: 'Geçerli bir e-posta adresi girin' });
      }
      if (b.kvkk !== true) {
        return res.status(400).json({ error: 'KVKK Aydınlatma Metni onayı gereklidir.' });
      }
      const result = db.register({
        institutionName: String(b.institutionName || ''),
        name: String(b.name || ''),
        email: String(b.email || ''),
        username: String(b.username || ''),
        pin: String(b.pin || ''),
        marketing: b.marketing === true,
        consentIp: ip || null,
      });
      const code = db.createVerificationCode(result.userId, result.email);
      const mail = await sendVerificationEmail({
        to: result.email,
        code,
        institutionName: String(b.institutionName || ''),
      });
      res.json({
        ok: true,
        needsVerification: true,
        userId: result.userId,
        email: result.email,
        institutionCode: result.code,
        mailSent: !!mail.ok && !mail.skipped,
        message: 'Doğrulama kodu e-posta adresinize gönderildi. 10 dakika içinde doğrulayın.',
        // SMTP tanımlı değilse ve üretim dışı ortamdaysa kodu geliştiriciye göster
        devCode: process.env.NODE_ENV !== 'production' && mail.skipped ? code : undefined,
      });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // E-posta doğrulama kodunu onayla → deneme lisansını aktive et ve oturum aç
  app.post('/api/verify-email', async (req, res) => {
    try {
      const ip = clientIp(req);
      const rl = rateLimit(`verify:${ip}`, 15, 10 * 60 * 1000);
      if (!rl.allowed) {
        res.setHeader('Retry-After', String(rl.retryAfter));
        return res.status(429).json({ error: `Çok fazla doğrulama denemesi. ${rl.retryAfter} sn sonra tekrar deneyin.` });
      }
      const b = req.body || {};
      const userId = String(b.userId || '').trim();
      const code = String(b.code || '').trim();
      if (!userId || !/^\d{6}$/.test(code)) {
        return res.status(400).json({ error: 'Kullanıcı ve 6 haneli kod gerekli' });
      }
      const result = db.verifyEmailCode(userId, code);
      if (!result.ok) return res.status(400).json({ error: result.error || 'Doğrulama başarısız' });
      const token = db.createSession(userId);
      setSessionCookie(res, token);
      const user = result.user;
      res.json({
        ok: true,
        success: true,
        user,
        token,
        license: result.license,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Doğrulama kodunu yeniden gönder (60 sn cooldown)
  app.post('/api/resend-code', async (req, res) => {
    try {
      const ip = clientIp(req);
      const b = req.body || {};
      const userId = String(b.userId || '').trim();
      const user = db.getUserById(userId);
      if (!user) return res.status(404).json({ error: 'Kullanıcı bulunamadı' });
      if (user.emailVerified) return res.status(400).json({ error: 'Bu hesap zaten doğrulanmış' });
      const wait = db.resendWaitSeconds(userId);
      if (wait > 0) {
        res.setHeader('Retry-After', String(wait));
        return res.status(429).json({ error: `Lütfen ${wait} sn sonra tekrar deneyin.`, waitSeconds: wait });
      }
      const rl = rateLimit(`resend:${ip}:${userId}`, 5, 60 * 60 * 1000);
      if (!rl.allowed) {
        res.setHeader('Retry-After', String(rl.retryAfter));
        return res.status(429).json({ error: `Çok fazla kod talebi. ${rl.retryAfter} sn sonra tekrar deneyin.` });
      }
      if (!user.email) return res.status(400).json({ error: 'Kayıtlı e-posta bulunamadı' });
      const code = db.createVerificationCode(userId, user.email);
      const inst = getInstitutionByUserId(userId);
      const mail = await sendVerificationEmail({ to: user.email, code, institutionName: inst?.name });
      res.json({
        ok: true,
        mailSent: !!mail.ok && !mail.skipped,
        waitSeconds: 60,
        message: 'Yeni doğrulama kodu gönderildi.',
        devCode: process.env.NODE_ENV !== 'production' && mail.skipped ? code : undefined,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Full Menu Bundle (Fast customer loader)
  app.get('/api/menu', async (req, res) => {
    try {
      const u = (req.query.u as string) || 'admin-1';
      const [settings, categories, items, tables] = await Promise.all([
        db.getSettings(u),
        db.getCategories(u),
        db.getItems(u),
        db.getTables(u),
      ]);
      const st = licenseStatusByUserId(u);
      const license = {
        packageKey: st.packageKey,
        packageName: st.packageName,
        maxItems: st.maxItems,
        maxCategories: st.maxCategories,
        maxTables: st.maxTables,
        features: st.features,
        counts: { items: items.length, categories: categories.length, tables: tables.length },
        hasFullAccess: st.hasFullAccess,
        temp_full_access_until: st.temp_full_access_until,
        tempFullAccessActive: st.tempFullAccessActive,
        tempFullAccess: st.tempFullAccess,
        tempFullAccessReason: st.tempFullAccessReason,
        tempFullAccessRemainingMinutes: st.tempFullAccessRemainingMinutes,
      };
      res.json({ settings, categories, items, tables, license });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Authentication
  app.post('/api/admin/login', async (req, res) => {
    try {
      const { username, pin } = req.body || {};
      const ip = clientIp(req);
      const rl = rateLimit(`login:${ip}:${String(username || '').toLowerCase()}`, 10, 10 * 60 * 1000);
      if (!rl.allowed) {
        res.setHeader('Retry-After', String(rl.retryAfter));
        return res.status(429).json({ success: false, error: `Çok fazla giriş denemesi. ${rl.retryAfter} sn sonra tekrar deneyin.`, code: 'RATE_LIMIT' });
      }
      const b = req.body || {};
      if (!(await checkCaptcha(b, ip))) {
        return res.status(400).json({ success: false, error: 'Güvenlik doğrulaması hatalı veya süresi dolmuş.', code: 'CAPTCHA' });
      }
      const user = await db.authenticate(String(username || '').trim(), String(pin || ''));
      if (user) {
        // E-posta doğrulanmamış kurum yöneticileri panele giremez (süper admin hariç)
        if (user.emailVerified === false && String(user.role) !== 'superadmin') {
          return res.status(403).json({
            success: false,
            code: 'EMAIL_NOT_VERIFIED',
            userId: user.id,
            email: user.email,
            error: 'E-posta adresiniz doğrulanmamış. Lütfen doğrulama kodunu girin.',
          });
        }
        // 2FA etkinse gerçek oturum oluşturma; önce doğrulama kodu iste
        if (user.totpEnabled) {
          const twoFactorToken = crypto.randomBytes(24).toString('hex');
          pending2fa.set(twoFactorToken, { userId: user.id, expires: Date.now() + 5 * 60 * 1000, attempts: 0 });
          return res.json({
            success: false,
            requires2fa: true,
            twoFactorToken,
            error: 'İki adımlı doğrulama kodu gerekli.',
          });
        }
        const token = db.createSession(user.id);
        setSessionCookie(res, token);
        const license = licenseStatusByUserId(user.id);
        logAudit('auth.login.ok', `Giriş: ${String(username || '').slice(0, 60)}`, ip, user.id || null, null);
        const mustChangePassword = !!user.mustChangePassword;
        res.json({
          success: true,
          user: { ...user, mustChangePassword, impersonation: null },
          token,
          license,
          mustChangePassword,
          impersonation: null,
        });
      } else {
        logAudit('auth.login.fail', `Başarısız giriş: ${String(username || '').slice(0, 60)}`, ip);
        res.status(401).json({ success: false, error: 'Kullanıcı adı veya şifre hatalı' });
      }
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 2FA doğrulama adımı — şifre doğruysa kısa ömürlü token ile kod kontrolü
  app.post('/api/admin/2fa', async (req, res) => {
    try {
      const b = req.body || {};
      const ip = clientIp(req);
      const rl = rateLimit(`2fa:${ip}`, 12, 10 * 60 * 1000);
      if (!rl.allowed) {
        res.setHeader('Retry-After', String(rl.retryAfter));
        return res.status(429).json({ success: false, error: `Çok fazla deneme. ${rl.retryAfter} sn sonra tekrar deneyin.`, code: 'RATE_LIMIT' });
      }
      const key = String(b.twoFactorToken || '');
      const entry = pending2fa.get(key);
      if (!entry || entry.expires < Date.now()) {
        pending2fa.delete(key);
        return res.status(401).json({ success: false, code: 'TWOFA_EXPIRED', error: 'Doğrulama süresi doldu. Lütfen tekrar giriş yapın.' });
      }
      if (entry.attempts >= 5) {
        pending2fa.delete(key);
        return res.status(429).json({ success: false, code: 'TWOFA_LOCKED', error: 'Çok fazla hatalı kod. Lütfen tekrar giriş yapın.' });
      }
      const secret = db.getTotpSecret(entry.userId);
      if (!secret) {
        pending2fa.delete(key);
        return res.status(400).json({ success: false, error: 'İki adımlı doğrulama yapılandırması bulunamadı.' });
      }
      if (!verifyTotp(secret, b.code)) {
        entry.attempts += 1;
        return res.status(401).json({ success: false, error: 'Doğrulama kodu hatalı.' });
      }
      pending2fa.delete(key);
      const token = db.createSession(entry.userId);
      setSessionCookie(res, token);
      const user = db.getUserById(entry.userId);
      const license = licenseStatusByUserId(entry.userId);
      const mustChangePassword = !!user?.mustChangePassword;
      res.json({
        success: true,
        user: user ? { ...user, mustChangePassword, impersonation: null } : user,
        token,
        license,
        mustChangePassword,
        impersonation: null,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/logout', (req, res) => {
    try {
      const token = getToken(req);
      if (token) db.deleteSession(token);
      clearSessionCookie(res);
      res.json({ ok: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Zorunlu / normal şifre değiştirme (giriş yapmış kullanıcı)
  app.post('/api/change-password', (req, res) => {
    const user = requireAuth(req, res);
    if (!user) return;
    try {
      if (user.impersonation) {
        return res.status(403).json({ error: 'Impersonation oturumunda şifre değiştirilemez' });
      }
      const b = req.body || {};
      const newPassword = String(b.newPassword ?? '');
      const currentPassword = String(b.currentPassword ?? '');
      if (newPassword.length < 8) return res.status(400).json({ error: 'Yeni şifre en az 8 karakter olmalı' });
      if (newPassword.length > 200) return res.status(400).json({ error: 'Yeni şifre çok uzun' });
      if (currentPassword) {
        const stored = db.getPasswordHash(user.id);
        if (!stored || !verifyPassword(currentPassword, stored)) {
          return res.status(400).json({ error: 'Mevcut şifre hatalı' });
        }
      }
      const token = getToken(req);
      db.changePassword(user.id, newPassword, token);
      logAudit('auth.password.change', `Şifre değiştirildi: ${String(user.username || '').slice(0, 60)}`, clientIp(req), user.id || null, user.institution_id ?? null);
      res.json({ ok: true, mustChangePassword: false, message: 'Şifreniz güncellendi.' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ================= Hesap & Güvenlik =================
  app.get('/api/account/security', (req, res) => {
    const user = requireAuth(req, res);
    if (!user) return;
    try {
      const info = db.getSecurityInfo(user.id);
      res.json({ ok: true, ...info });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/account/username', (req, res) => {
    const user = requireAuth(req, res);
    if (!user) return;
    try {
      const b = req.body || {};
      const newUsername = String(b.username || '').trim();
      const check = isStrongUsername(newUsername);
      if (!check.ok) return res.status(400).json({ error: check.reason });
      const saved = db.updateUsername(user.id, newUsername);
      res.json({ ok: true, username: saved });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.post('/api/account/password', (req, res) => {
    const user = requireAuth(req, res);
    if (!user) return;
    try {
      const b = req.body || {};
      const currentPassword = String(b.currentPassword || '');
      const newPassword = String(b.newPassword || '');
      const stored = db.getPasswordHash(user.id);
      if (!stored) return res.status(404).json({ error: 'Kullanıcı bulunamadı' });
      // mevcut parola doğrula
      if (!verifyPassword(currentPassword, stored)) {
        return res.status(400).json({ error: 'Mevcut şifre hatalı' });
      }
      const check = isStrongPassword(newPassword);
      if (!check.ok) return res.status(400).json({ error: check.reason });
      if (currentPassword === newPassword) {
        return res.status(400).json({ error: 'Yeni şifre mevcut şifreden farklı olmalı' });
      }
      db.updatePassword(user.id, newPassword);
      // Parola değiştiği için tüm oturumlar düşürüldü; yeni oturum ver.
      const token = db.createSession(user.id);
      setSessionCookie(res, token);
      res.json({ ok: true, token, mustChangePassword: false, message: 'Şifreniz güncellendi. Güvenlik için diğer cihazlardaki oturumlar kapatıldı.' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/account/2fa/setup', (req, res) => {
    const user = requireAuth(req, res);
    if (!user) return;
    try {
      const info = db.getSecurityInfo(user.id);
      if (info?.totpEnabled) return res.status(400).json({ error: '2FA zaten etkin. Önce devre dışı bırakın.' });
      const secret = generateSecret();
      db.setTotpSecret(user.id, secret);
      const account = info?.email || info?.username || user.id;
      const uri = otpauthUrl(secret, account);
      QRCode.toDataURL(uri, { width: 260, margin: 1 })
        .then((qr) => res.json({ ok: true, secret, otpauth: uri, qr }))
        .catch((e) => res.status(500).json({ error: e.message }));
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/account/2fa/enable', (req, res) => {
    const user = requireAuth(req, res);
    if (!user) return;
    try {
      const code = String((req.body || {}).code || '');
      const secret = db.getPendingTotpSecret(user.id);
      if (!secret) return res.status(400).json({ error: 'Önce 2FA kurulumunu başlatın.' });
      if (!verifyTotp(secret, code)) return res.status(400).json({ error: 'Doğrulama kodu hatalı. Authenticator uygulamanızdaki güncel kodu girin.' });
      const ok = db.enableTotp(user.id);
      if (!ok) return res.status(400).json({ error: '2FA etkinleştirilemedi.' });
      res.json({ ok: true, message: 'İki adımlı doğrulama etkinleştirildi.' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/account/2fa/disable', (req, res) => {
    const user = requireAuth(req, res);
    if (!user) return;
    try {
      const b = req.body || {};
      const password = String(b.password || '');
      const secret = db.getTotpSecret(user.id);
      if (!secret) return res.status(400).json({ error: '2FA zaten kapalı.' });
      const stored = db.getPasswordHash(user.id);
      const passOk = stored && verifyPassword(password, stored);
      const codeOk = verifyTotp(secret, b.code);
      if (!passOk && !codeOk) {
        return res.status(400).json({ error: 'Şifre veya doğrulama kodu hatalı.' });
      }
      db.disableTotp(user.id);
      res.json({ ok: true, message: 'İki adımlı doğrulama kapatıldı.' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Users CRUD
  app.get('/api/users', async (req, res) => {
    if (!requireSuper(req, res)) return;
    try {
      const users = await db.getUsers();
      res.json(users);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/users', async (req, res) => {
    if (!requireSuper(req, res)) return;
    try {
      const saved = await db.saveUser(req.body);
      res.json(saved);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/users/:id', async (req, res) => {
    if (!requireSuper(req, res)) return;
    try {
      if (req.params.id === 'admin-1') return res.status(400).json({ error: 'Platform sahibi silinemez' });
      await db.deleteUser(req.params.id);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Restaurant Settings
  app.get('/api/settings', async (req, res) => {
    try {
      const u = (req.query.u as string) || 'admin-1';
      const settings = await db.getSettings(u);
      res.json(settings);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Ayarlar: süper admin tüm alanları, kurum yöneticisi yalnızca içerik alanlarını düzenleyebilir
  const CONTENT_FIELDS = [
    'name', 'slogan', 'sloganEn', 'sloganKu', 'quote', 'quoteEn', 'quoteKu',
    'storyTitle', 'storyTitleEn', 'storyTitleKu', 'storyYear',
    'storyText', 'storyTextEn', 'storyTextKu', 'storyImage',
    'logo', 'heroImage', 'galleryImage1', 'galleryImage2',
    'phone', 'phoneRaw', 'email', 'address', 'googleMapsUrl',
    'hoursWeekday', 'hoursWeekend', 'hoursNote', 'instagramUrl', 'websiteUrl',
    'adminPin',
  ];
  app.put('/api/settings', async (req, res) => {
    try {
      const sessionUser = requireAuth(req, res);
      if (!sessionUser) return;
      const q = String((req.query.u as string) || '');
      const inst = getInstitutionByUserId(sessionUser.id);
      const ownerId = inst?.user_id || sessionUser.id;

      if (isSuperRole(sessionUser)) {
        const target = q || sessionUser.id;
        // Geçici erişim alanları yalnızca süper admin uçlarından yönetilir; içerik güncellemesinden çıkar.
        const safeBody: any = { ...(req.body || {}) };
        for (const k of Object.keys(safeBody)) {
          if (k.toLowerCase().startsWith('temp_full_access')) delete safeBody[k];
        }
        const updated = await db.updateSettings(safeBody, target);
        return res.json(updated);
      }

      // Kurum kullanıcısı: yalnızca kendi kurumunun içerik alanlarını düzenleyebilir
      if (!inst) return res.status(403).json({ error: 'Kurum bulunamadı' });
      if (q && q !== ownerId && q !== sessionUser.id) {
        return res.status(403).json({ error: 'Bu kurumun ayarlarını düzenleme yetkiniz yok' });
      }
      const filtered: any = {};
      for (const key of CONTENT_FIELDS) {
        if (req.body && Object.prototype.hasOwnProperty.call(req.body, key)) filtered[key] = req.body[key];
      }
      if (Object.keys(filtered).length === 0) {
        return res.status(400).json({ error: 'Düzenlenebilir alan yok' });
      }
      const updated = await db.updateSettings(filtered, ownerId);
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Categories CRUD
  app.get('/api/categories', async (req, res) => {
    try {
      const u = (req.query.u as string) || 'admin-1';
      const cats = await db.getCategories(u);
      res.json(cats);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/categories', async (req, res) => {
    try {
      const u = contentUserId(req, res);
      if (!u) return;
      if (!req.body || !req.body.id || !req.body.name) return res.status(400).json({ error: 'Kategori adı ve kimliği gerekli' });
      const existing = (await db.getCategories(u)).some((c: any) => c.id === req.body.id);
      if (!existing && !enforceLimit(res, u, 'categories')) return;
      const saved = await db.saveCategory(req.body, u);
      res.json(saved);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/categories/:id', async (req, res) => {
    try {
      const u = contentUserId(req, res);
      if (!u) return;
      const saved = await db.saveCategory({ ...req.body, id: req.params.id }, u);
      res.json(saved);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/categories/:id', async (req, res) => {
    try {
      const u = contentUserId(req, res);
      if (!u) return;
      await db.deleteCategory(req.params.id, u);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Items CRUD
  app.get('/api/items', async (req, res) => {
    try {
      const u = (req.query.u as string) || 'admin-1';
      const items = await db.getItems(u);
      res.json(items);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/items', async (req, res) => {
    try {
      const u = contentUserId(req, res);
      if (!u) return;
      if (!req.body || !req.body.id || !req.body.categoryId || !req.body.name) {
        return res.status(400).json({ error: 'Ürün adı, kimliği ve kategorisi gerekli' });
      }
      const existing = (await db.getItems(u)).some((i: any) => i.id === req.body.id);
      if (!existing && !enforceLimit(res, u, 'items')) return;
      const saved = await db.saveItem(req.body, u);
      res.json(saved);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/items/:id', async (req, res) => {
    try {
      const u = contentUserId(req, res);
      if (!u) return;
      const saved = await db.saveItem({ ...req.body, id: req.params.id }, u);
      res.json(saved);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.patch('/api/items/:id/price', async (req, res) => {
    try {
      const u = contentUserId(req, res);
      if (!u) return;
      const { price } = req.body || {};
      if (!Number.isFinite(Number(price)) || Number(price) < 0) {
        return res.status(400).json({ error: 'Geçersiz fiyat' });
      }
      await db.updateItemPrice(req.params.id, Number(price), u);
      res.json({ success: true, price: Number(price) });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/items/:id', async (req, res) => {
    try {
      const u = contentUserId(req, res);
      if (!u) return;
      await db.deleteItem(req.params.id, u);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Tables
  app.get('/api/tables', async (req, res) => {
    try {
      const u = (req.query.u as string) || 'admin-1';
      const tables = await db.getTables(u);
      res.json(tables);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/tables', async (req, res) => {
    try {
      const u = contentUserId(req, res);
      if (!u) return;
      if (!req.body || !req.body.id || !req.body.name) return res.status(400).json({ error: 'Masa adı ve kimliği gerekli' });
      const existing = (await db.getTables(u)).some((t: any) => t.id === req.body.id);
      if (!existing && !enforceLimit(res, u, 'tables')) return;
      const table = await db.addTable(req.body, u);
      res.json(table);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/tables/:id', async (req, res) => {
    try {
      const u = contentUserId(req, res);
      if (!u) return;
      await db.deleteTable(req.params.id, u);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/tables/:id', async (req, res) => {
    try {
      const u = contentUserId(req, res);
      if (!u) return;
      if (!enforceFeature(res, u, 'salon', 'Salon & Masa Haritası')) return;
      const ok = await db.updateTable(req.params.id, req.body || {}, u);
      if (!ok) return res.status(404).json({ error: 'Masa bulunamadı' });
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.patch('/api/tables/:id/status', async (req, res) => {
    try {
      const u = contentUserId(req, res);
      if (!u) return;
      if (!enforceFeature(res, u, 'salon', 'Salon & Masa Haritası')) return;
      const ok = await db.setTableStatus(req.params.id, String((req.body || {}).status || 'empty'), u);
      if (!ok) return res.status(404).json({ error: 'Masa bulunamadı' });
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/tables/merge', async (req, res) => {
    try {
      const u = contentUserId(req, res);
      if (!u) return;
      if (!enforceFeature(res, u, 'salon', 'Salon & Masa Haritası')) return;
      const groupId = await db.mergeTables((req.body || {}).ids || [], u);
      res.json({ ok: true, groupId });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.post('/api/tables/:id/unmerge', async (req, res) => {
    try {
      const u = contentUserId(req, res);
      if (!u) return;
      if (!enforceFeature(res, u, 'salon', 'Salon & Masa Haritası')) return;
      const ok = await db.unmergeTable(req.params.id, u);
      res.json({ ok });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // QR Code generator helper
  app.get('/api/qr', async (req, res) => {
    try {
      const text = (req.query.text as string) || 'https://menu.polimersoft.com';
      const qrDataUrl = await QRCode.toDataURL(text, {
        width: 400,
        margin: 2,
        color: {
          dark: '#0c0c0e',
          light: '#fbfbfb',
        },
      });
      res.json({ qrDataUrl, text });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Waiter Calls
  app.post('/api/waiter-call', async (req, res) => {
    try {
      const ip = clientIp(req);
      const rl = rateLimit(`waiter:${ip}`, 12, 60 * 1000);
      if (!rl.allowed) return res.status(429).json({ error: 'Çok fazla çağrı. Lütfen biraz bekleyin.' });
      const u = (req.query.u as string) || 'admin-1';
      if (!enforceFeature(res, u, 'waiter', 'Garson & Hesap Çağrısı')) return;
      const { tableNumber, type } = req.body || {};
      const call = await db.createWaiterCall(
        String(tableNumber || 'Masa Belirsiz').slice(0, 40),
        type === 'bill' ? 'bill' : 'waiter',
        u
      );
      res.json(call);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/waiter-calls', async (req, res) => {
    try {
      const u = (req.query.u as string) || 'admin-1';
      const calls = await db.getWaiterCalls(u);
      res.json(calls);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.patch('/api/waiter-calls/:id/complete', async (req, res) => {
    try {
      const u = contentUserId(req, res);
      if (!u) return;
      await db.completeWaiterCall(req.params.id, u);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // İletişim formu (CAPTCHA + rate limit + SMTP)
  app.post('/api/contact', async (req, res) => {
    try {
      const ip = clientIp(req);
      const rl = rateLimit(`contact:${ip}`, 5, 10 * 60 * 1000);
      if (!rl.allowed) {
        res.setHeader('Retry-After', String(rl.retryAfter));
        return res.status(429).json({ error: `Çok fazla mesaj denemesi. ${rl.retryAfter} sn sonra tekrar deneyin.` });
      }
      const b = req.body || {};
      if (!(await checkCaptcha(b, ip))) {
        return res.status(400).json({ error: 'Güvenlik doğrulaması hatalı veya süresi dolmuş.', code: 'CAPTCHA' });
      }
      const message = String(b.message || '').trim();
      if (!message || message.length < 2) return res.status(400).json({ error: 'Lütfen mesajınızı yazın.' });
      if (message.length > 3000) return res.status(400).json({ error: 'Mesaj çok uzun.' });
      if (b.kvkk !== true) return res.status(400).json({ error: 'KVKK Aydınlatma Metni onayı gereklidir.' });
      const u = String((req.query.u as string) || 'admin-1');
      const settings = await db.getSettings(u);
      saveContactMessage({
        name: String(b.name || ''),
        message,
        restaurant: settings.name || '',
        marketing: b.marketing === true,
        ip: ip || null,
      });
      const to = 'info@polimersoft.com';
      if (!isValidEmail(to)) return res.status(400).json({ error: 'İşletmenin iletişim e-postası tanımlı değil.' });
      const mail = await sendContactEmail({
        to,
        name: String(b.name || '').slice(0, 120),
        message,
        tenantName: settings.name,
      });
      res.json({ ok: true, delivered: !mail.skipped });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Database Management Endpoints
  app.get('/api/db/status', async (req, res) => {
    if (!requireAuth(req, res)) return;
    try {
      const status = await db.getDbStatus();
      res.json(status);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/db/reconnect', async (req, res) => {
    if (!requireSuper(req, res)) return;
    try {
      const connected = await initDatabase();
      const status = await db.getDbStatus();
      res.json({ connected, status });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/db/migrate', async (req, res) => {
    if (!requireSuper(req, res)) return;
    try {
      const result = await db.triggerMigration();
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/db/schema-sql', (req, res) => {
    if (!requireSuper(req, res)) return;
    res.json({ sql: DDL_SCHEMA_SQL, config: getDbConfig() });
  });

  // ================= Süper Admin API =================
  app.get('/api/super-admin/institutions', (req, res) => {
    if (!requireSuper(req, res)) return;
    try {
      res.json({ institutions: db.listInstitutions(), packages: PACKAGES });
    } catch (err: any) { res.status(500).json({ error: err.message }); }
  });

  // ---- Süper admin destek araçları: şifre sıfırlama & kullanıcı olarak giriş ----
  function generateStrongPassword(length?: number): string {
    const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // I ve O yok
    const lower = 'abcdefghijkmnpqrstuvwxyz'; // l ve o yok
    const digits = '23456789'; // 0 yok
    const symbols = '!@#$%&*?-_=+';
    const all = upper + lower + digits + symbols;
    const pick = (set: string) => set[crypto.randomInt(0, set.length)];
    const len = length && length >= 8 ? length : crypto.randomInt(12, 15);
    const chars: string[] = [pick(upper), pick(lower), pick(digits), pick(symbols)];
    while (chars.length < len) chars.push(pick(all));
    for (let i = chars.length - 1; i > 0; i--) {
      const j = crypto.randomInt(0, i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars.join('');
  }

  app.post('/api/super-admin/users/:id/reset-password', async (req, res) => {
    const actor = requireSuper(req, res);
    if (!actor) return;
    try {
      const targetId = String(req.params.id || '').trim();
      const target = targetId ? db.getUserContact(targetId) : null;
      if (!target) return res.status(404).json({ error: 'Kullanıcı bulunamadı' });
      if (isSuperRole(target)) return res.status(403).json({ error: 'Süper admin hesabının şifresi bu araçla sıfırlanamaz' });
      const b = req.body || {};
      let password = typeof b.password === 'string' && b.password.length > 0 ? b.password : '';
      if (password) {
        if (password.length < 4) return res.status(400).json({ error: 'Şifre en az 4 karakter olmalı' });
        if (password.length > 200) return res.status(400).json({ error: 'Şifre çok uzun' });
      } else {
        password = generateStrongPassword();
      }
      const mustChange = b.mustChangePassword === undefined
        ? true
        : (b.mustChangePassword === true || b.mustChangePassword === 1 || b.mustChangePassword === '1' || b.mustChangePassword === 'true');
      const sendEmail = b.sendEmail === true || b.sendEmail === 'true' || b.sendEmail === 1 || b.sendEmail === '1';
      const note = b.note != null ? String(b.note).slice(0, 300) : '';

      db.resetUserPassword(target.id, password, mustChange);

      let emailSent = false;
      let emailSkipped = false;
      let emailError: string | null = null;
      const emailTo = target.resolvedEmail;
      if (sendEmail) {
        if (!emailTo || !isValidEmail(emailTo)) {
          emailError = 'Hedef kullanıcının geçerli e-posta adresi yok';
        } else {
          try {
            const r = await sendPasswordResetEmail({
              to: emailTo,
              password,
              username: target.username,
              institutionName: target.institutionName || undefined,
              mustChangePassword: mustChange,
              loginUrl: 'https://menu.polimersoft.com',
            });
            emailSent = !!r.ok && !r.skipped;
            emailSkipped = !!r.skipped;
            if (!r.ok) emailError = r.error || 'E-posta gönderilemedi';
          } catch (e: any) {
            emailError = e?.message || 'E-posta gönderilemedi';
          }
        }
      }

      logAdminAudit({
        actorId: actor.id || null,
        actorEmail: actor.email || actor.username || null,
        targetId: target.id,
        action: 'password.reset',
        details: {
          userId: target.id,
          username: target.username,
          mustChangePassword: mustChange,
          emailSent,
          email: emailTo || null,
          note: note || null,
        },
      });
      res.json({
        ok: true,
        password,
        userId: target.id,
        username: target.username,
        mustChangePassword: mustChange,
        emailSent,
        emailSkipped,
        emailError: emailError || undefined,
      });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.post('/api/super-admin/impersonate', (req, res) => {
    const actor = requireSuper(req, res);
    if (!actor) return;
    try {
      const b = req.body || {};
      const userId = String(b.userId || '').trim();
      if (!userId) return res.status(400).json({ error: 'userId gerekli' });
      const target = db.getUserContact(userId);
      if (!target) return res.status(404).json({ error: 'Kullanıcı bulunamadı' });
      if (isSuperRole(target)) return res.status(403).json({ error: 'Süper admin hesabına kullanıcı olarak giriş yapılamaz' });
      if (!target.active) return res.status(400).json({ error: 'Hedef kullanıcı pasif durumda' });
      const adminEmail = actor.email || actor.username || actor.id;
      const { token, expiresAt } = db.createImpersonationSession({
        targetUserId: target.id,
        adminId: actor.id,
        adminEmail,
        minutes: 60,
      });
      setSessionCookie(res, token);
      const impersonation = {
        adminId: actor.id,
        adminEmail,
        targetName: target.username,
        targetEmail: target.resolvedEmail || null,
        expiresAt,
      };
      logAdminAudit({
        actorId: actor.id || null,
        actorEmail: actor.email || actor.username || null,
        targetId: target.id,
        action: 'impersonation.start',
        details: {
          adminId: actor.id,
          adminEmail,
          targetUserId: target.id,
          targetUsername: target.username,
          targetEmail: target.resolvedEmail || null,
          institutionId: target.institutionId ?? null,
          expiresAt,
        },
      });
      res.json({
        ok: true,
        token,
        user: { id: target.id, username: target.username, role: target.role },
        impersonation,
      });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.post('/api/impersonation/stop', (req, res) => {
    try {
      const token = getToken(req);
      if (!token) return res.status(401).json({ error: 'Oturum gerekli' });
      const sess = db.getSession(token);
      if (!sess) return res.status(401).json({ error: 'Oturum bulunamadı' });
      if (!sess.impersonator_admin_id) {
        return res.status(400).json({ error: 'Bu oturum impersonation oturumu değil' });
      }
      const impMs = sess.impersonation_expires_at ? Date.parse(String(sess.impersonation_expires_at)) : NaN;
      if (!Number.isFinite(impMs) || impMs <= Date.now()) {
        db.deleteSession(token);
        return res.status(401).json({ error: 'Impersonation süresi doldu' });
      }
      const admin = db.getUserById(String(sess.impersonator_admin_id));
      if (!admin || !isSuperRole(admin) || admin.active === false) {
        db.deleteSession(token);
        return res.status(403).json({ error: 'Süper admin oturumu geçersiz' });
      }
      db.deleteSession(token);
      const newToken = db.createSession(admin.id);
      setSessionCookie(res, newToken);
      logAdminAudit({
        actorId: admin.id || null,
        actorEmail: admin.email || admin.username || null,
        targetId: sess.user_id,
        action: 'impersonation.stop',
        details: {
          adminId: admin.id,
          adminEmail: admin.email || admin.username || null,
          targetUserId: sess.user_id,
          expiresAt: sess.impersonation_expires_at || null,
        },
      });
      res.json({ ok: true, token: newToken, redirect: '/super-admin' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ---- Süper admin: Geçici tam erişim (VIP Demo) ----
  app.post('/api/super-admin/temp-access/grant', (req, res) => {
    const actor = requireSuper(req, res);
    if (!actor) return;
    try {
      const b = req.body || {};
      const result = db.grantTempFullAccess({
        institutionId: b.institutionId != null ? Number(b.institutionId) : null,
        userId: b.userId != null ? String(b.userId) : null,
        hours: b.hours != null ? Number(b.hours) : null,
        minutes: b.minutes != null ? Number(b.minutes) : null,
        note: b.note != null ? String(b.note) : null,
        actorId: actor.id || null,
        actorEmail: actor.email || actor.username || null,
      });
      res.json(result);
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  app.post('/api/super-admin/temp-access/revoke', (req, res) => {
    const actor = requireSuper(req, res);
    if (!actor) return;
    try {
      const b = req.body || {};
      const result = db.revokeTempFullAccess({
        institutionId: b.institutionId != null ? Number(b.institutionId) : null,
        userId: b.userId != null ? String(b.userId) : null,
        actorId: actor.id || null,
        actorEmail: actor.email || actor.username || null,
      });
      res.json(result);
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  app.post('/api/super-admin/extend', (req, res) => {
    if (!requireSuper(req, res)) return;
    try {
      const b = req.body || {};
      const result = db.extendLicense(
        Number(b.institutionId),
        String(b.package || 'monthly'),
        b.days != null ? Number(b.days) : undefined,
        b.maxItems,
        b.maxCategories,
        b.mode === 'upgrade' ? 'upgrade' : 'extend',
        !!b.carryOver
      );
      res.json({ ok: true, ...result });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  app.post('/api/super-admin/institution', (req, res) => {
    if (!requireSuper(req, res)) return;
    try {
      const result = db.createInstitution(req.body || {});
      res.json({ ok: true, ...result });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  app.post('/api/super-admin/toggle', (req, res) => {
    if (!requireSuper(req, res)) return;
    try {
      const b = req.body || {};
      db.toggleInstitution(Number(b.institutionId), !!b.active);
      res.json({ ok: true });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // Kurumu ve tüm bağlı verilerini sil
  app.delete('/api/super-admin/institution/:id', (req, res) => {
    if (!requireSuper(req, res)) return;
    try {
      const id = Number(req.params.id);
      if (!id) return res.status(400).json({ error: 'Geçersiz kurum' });
      db.deleteInstitution(id);
      res.json({ ok: true });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  app.get('/api/super-admin/license-requests', (req, res) => {
    if (!requireSuper(req, res)) return;
    try {
      res.json({ requests: db.listAllLicenseRequests() });
    } catch (err: any) { res.status(500).json({ error: err.message }); }
  });

  app.delete('/api/super-admin/license-requests/:id', (req, res) => {
    if (!requireSuper(req, res)) return;
    try {
      const ok = db.deleteLicenseRequest(Number(req.params.id));
      res.json({ ok });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  app.post('/api/super-admin/license-requests/delete-resolved', (req, res) => {
    if (!requireSuper(req, res)) return;
    try {
      const deleted = db.deleteResolvedLicenseRequests();
      res.json({ ok: true, deleted });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  app.post('/api/super-admin/license-requests/:id/resolve', (req, res) => {
    if (!requireSuper(req, res)) return;
    try {
      const ok = db.resolveLicenseRequest(Number(req.params.id));
      res.json({ ok });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // Süper admin: WhatsApp / site ayarları
  const LEGAL_KEYS = ['kvkk_text', 'cookie_policy_text', 'privacy_policy_text', 'terms_text'];
  app.get('/api/super-admin/site-settings', (req, res) => {
    if (!requireSuper(req, res)) return;
    try {
      res.json({
        whatsapp_number: db.getSiteSetting('whatsapp_number') || '',
        whatsapp_message: db.getSiteSetting('whatsapp_message') || '',
        whatsapp_enabled: db.getSiteSetting('whatsapp_enabled') === '1',
        kvkk_text: db.getSiteSetting('kvkk_text') || '',
        cookie_policy_text: db.getSiteSetting('cookie_policy_text') || '',
        privacy_policy_text: db.getSiteSetting('privacy_policy_text') || '',
        terms_text: db.getSiteSetting('terms_text') || '',
        maintenance_mode: db.getSiteSetting('maintenance_mode') === '1',
        maintenance_message: db.getSiteSetting('maintenance_message') || '',
        resolved: db.getWhatsappConfig(),
        ...db.getSmtpSettings(),
      });
    } catch (err: any) { res.status(500).json({ error: err.message }); }
  });

  app.post('/api/super-admin/site-settings', (req, res) => {
    if (!requireSuper(req, res)) return;
    try {
      const b = req.body || {};
      if (b.whatsapp_number !== undefined) {
        const number = String(b.whatsapp_number).replace(/[^\d]/g, '').slice(0, 20);
        db.setSiteSetting('whatsapp_number', number);
      }
      if (b.whatsapp_message !== undefined) {
        db.setSiteSetting('whatsapp_message', String(b.whatsapp_message).slice(0, 500));
      }
      if (b.whatsapp_enabled !== undefined) {
        db.setSiteSetting('whatsapp_enabled', b.whatsapp_enabled ? '1' : '0');
      }
      if (b.maintenance_mode !== undefined) {
        db.setSiteSetting('maintenance_mode', b.maintenance_mode === true || b.maintenance_mode === '1' || b.maintenance_mode === 'true' ? '1' : '0');
      }
      if (b.maintenance_message !== undefined) {
        db.setSiteSetting('maintenance_message', String(b.maintenance_message).slice(0, 500));
      }
      for (const key of LEGAL_KEYS) {
        if (b[key] !== undefined) {
          db.setSiteSetting(key, String(b[key]).slice(0, 100000));
        }
      }
      // SMTP e-posta ayarları
      if (b.smtp_host !== undefined) db.setSiteSetting('smtp_host', String(b.smtp_host).trim().slice(0, 255));
      if (b.smtp_port !== undefined) {
        const port = Number(b.smtp_port);
        db.setSiteSetting('smtp_port', String(Number.isFinite(port) && port > 0 && port < 65536 ? port : 587));
      }
      if (b.smtp_secure !== undefined) db.setSiteSetting('smtp_secure', b.smtp_secure ? '1' : '0');
      if (b.smtp_user !== undefined) db.setSiteSetting('smtp_user', String(b.smtp_user).trim().slice(0, 255));
      if (b.smtp_from !== undefined) db.setSiteSetting('smtp_from', String(b.smtp_from).trim().slice(0, 255));
      // Parola yalnızca yeni değer girildiğinde güncellenir; boş gönderim mevcut parolayı korur.
      if (b.smtp_pass !== undefined && String(b.smtp_pass) !== '') {
        db.setSiteSetting('smtp_pass', String(b.smtp_pass).slice(0, 500));
      }
      if (b.smtp_clear_pass) db.setSiteSetting('smtp_pass', '');
      res.json({ ok: true, resolved: db.getWhatsappConfig(), ...db.getSmtpSettings() });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // SMTP test e-postası gönder (süper admin)
  app.post('/api/super-admin/smtp-test', async (req, res) => {
    if (!requireSuper(req, res)) return;
    try {
      const to = String((req.body && req.body.to) || '').trim();
      if (!isValidEmail(to)) return res.status(400).json({ error: 'Geçerli bir alıcı e-postası girin' });
      const { sendMail } = await import('./src/server/mailer');
      const r = await sendMail({
        to,
        subject: `${BRAND_NAME} • SMTP Test`,
        html: `<p>Bu bir test e-postasıdır. SMTP ayarlarınız çalışıyor.</p><p>— ${BRAND_NAME}</p>`,
        text: `Bu bir test e-postasıdır. SMTP ayarlarınız çalışıyor. — ${BRAND_NAME}`,
      });
      if (!r.ok) return res.status(400).json({ error: 'SMTP gönderimi başarısız: ' + (r.error || '') });
      res.json({ ok: true, skipped: !!r.skipped, message: r.skipped ? 'SMTP tanımlı değil (konsola loglandı).' : 'Test e-postası gönderildi.' });
    } catch (err: any) { res.status(500).json({ error: err.message }); }
  });

  // Herkese açık yasal metin içerikleri (süper admin boş bıraktıysa istemci varsayılanı gösterir)
  app.get('/api/legal', (_req, res) => {
    try {
      res.json({
        texts: {
          kvkk_text: db.getSiteSetting('kvkk_text') || '',
          cookie_policy_text: db.getSiteSetting('cookie_policy_text') || '',
          privacy_policy_text: db.getSiteSetting('privacy_policy_text') || '',
          terms_text: db.getSiteSetting('terms_text') || '',
        },
      });
    } catch (err: any) { res.status(500).json({ error: err.message }); }
  });

  app.get('/api/super-admin/users', (req, res) => {
    if (!requireSuper(req, res)) return;
    try {
      const iid = Number(req.query.institutionId) || undefined;
      res.json({ users: db.listTenantUsers(iid) });
    } catch (err: any) { res.status(500).json({ error: err.message }); }
  });

  app.post('/api/super-admin/users', (req, res) => {
    if (!requireSuper(req, res)) return;
    try {
      const result = db.createTenantUser(req.body || {});
      res.json({ ok: true, ...result });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  app.put('/api/super-admin/users/:id', (req, res) => {
    if (!requireSuper(req, res)) return;
    try {
      db.updateTenantUser(String(req.params.id), req.body || {});
      res.json({ ok: true });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  app.delete('/api/super-admin/users/:id', (req, res) => {
    if (!requireSuper(req, res)) return;
    try {
      db.deleteTenantUser(String(req.params.id));
      res.json({ ok: true });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // Süper admin / kayıt statik sayfaları
  app.get('/super-admin', (_req, res) => {
    res.sendFile(path.join(process.cwd(), 'superadmin.html'));
  });
  app.get('/kayit', (_req, res) => {
    res.sendFile(path.join(process.cwd(), 'kayit.html'));
  });

  // --- VITE MIDDLEWARE / STATIC ASSETS ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      // API ve eksik statik dosyalar için HTML döndürme (önbellekteki eski
      // index.html'in var olmayan JS/CSS istemesi boş sayfaya yol açmasın)
      if (req.path.startsWith('/api/')) {
        return res.status(404).json({ error: 'API route not found' });
      }
      if (req.path.startsWith('/assets/') || req.path.startsWith('/static/') || /\.[a-z0-9]+$/i.test(req.path)) {
        return res.status(404).send('Not found');
      }
      // index.html önbelleğe alınmasın ki yeni sürümler anında görünsün
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[QR Menu Server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
