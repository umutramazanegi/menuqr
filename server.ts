import express from 'express';
import path from 'path';
import cors from 'cors';
import { createServer as createViteServer } from 'vite';
import QRCode from 'qrcode';
import { db, initDatabase, DDL_SCHEMA_SQL, getDbConfig, PACKAGES, licenseStatusByUserId, getInstitutionByUserId } from './src/server/db';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(cors());
  app.use(express.json({ limit: '10mb' }));

  // SQLite veritabanını başlat / şemayı doğrula
  initDatabase().catch((e) => {
    console.warn('[SQLite Initial Connect]', e.message);
  });

  // Süper admin oturum doğrulama
  function requireSuper(req: express.Request, res: express.Response): any | null {
    const auth = req.headers['authorization'];
    if (typeof auth !== 'string' || !auth.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Oturum gerekli' });
      return null;
    }
    const u = db.getSessionUser(auth.slice(7).trim());
    if (!u) { res.status(401).json({ error: 'Oturum geçersiz' }); return null; }
    const role = String(u.role || '').trim();
    if (role !== 'superadmin' && role !== 'super_admin') {
      res.status(403).json({ error: 'Yetkisiz' });
      return null;
    }
    return u;
  }

  // Lisans kapısı: süresi dolmuş / askıya alınmış kurumlarda yazma işlemlerini engeller
  app.use((req, res, next) => {
    const mutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method);
    if (!mutating) return next();
    if (
      req.path.startsWith('/api/super-admin') ||
      req.path === '/api/register' ||
      req.path === '/api/admin/login' ||
      req.path === '/api/logout' ||
      req.path === '/api/db/reconnect' ||
      req.path === '/api/db/migrate'
    ) return next();
    const u = ((req.query.u as string) || 'admin-1');
    const st = licenseStatusByUserId(u);
    if (st.hasInstitution && (st.expired || st.suspended)) {
      return res.status(403).json({
        error: st.suspended ? 'Kurum hesabı askıya alınmış' : 'Lisans süreniz doldu',
        code: 'LICENSE_EXPIRED',
        license: st,
      });
    }
    next();
  });

  // --- API ROUTES ---

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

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

  // Yeni kurum kaydı (7 gün ücretsiz deneme)
  app.post('/api/register', (req, res) => {
    try {
      const b = req.body || {};
      if (String(b.pin || '').length < 4) {
        return res.status(400).json({ error: 'Şifre (PIN) en az 4 karakter olmalı' });
      }
      const result = db.register({
        institutionName: String(b.institutionName || ''),
        name: String(b.name || ''),
        email: String(b.email || ''),
        username: String(b.username || ''),
        pin: String(b.pin || ''),
      });
      const user = db.authenticate(String(b.username || '').trim(), String(b.pin || ''));
      const token = db.createSession(result.userId);
      const license = licenseStatusByUserId(result.userId);
      res.json({ ok: true, ...result, token, user, license });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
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
      res.json({ settings, categories, items, tables });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Authentication
  app.post('/api/admin/login', async (req, res) => {
    try {
      const { username, pin } = req.body;
      const user = await db.authenticate(username, pin);
      if (user) {
        const token = db.createSession(user.id);
        const license = licenseStatusByUserId(user.id);
        res.json({ success: true, user, token, license });
      } else {
        res.status(401).json({ success: false, error: 'Invalid credentials' });
      }
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/logout', (req, res) => {
    try {
      const auth = req.headers['authorization'];
      if (typeof auth === 'string' && auth.startsWith('Bearer ')) db.deleteSession(auth.slice(7).trim());
      res.json({ ok: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Users CRUD
  app.get('/api/users', async (req, res) => {
    try {
      const users = await db.getUsers();
      res.json(users);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/users', async (req, res) => {
    try {
      const saved = await db.saveUser(req.body);
      res.json(saved);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/users/:id', async (req, res) => {
    try {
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
    'phone', 'phoneRaw', 'email', 'address', 'googleMapsUrl',
    'hoursWeekday', 'hoursWeekend', 'hoursNote', 'instagramUrl', 'websiteUrl',
    'adminPin',
  ];
  app.put('/api/settings', async (req, res) => {
    try {
      const auth = req.headers['authorization'];
      const sessionUser = typeof auth === 'string' && auth.startsWith('Bearer ')
        ? db.getSessionUser(auth.slice(7).trim())
        : null;
      if (!sessionUser) {
        return res.status(401).json({ error: 'Oturum gerekli' });
      }
      const role = String(sessionUser.role || '').trim();
      const u = (req.query.u as string) || 'admin-1';

      if (role === 'superadmin' || role === 'super_admin') {
        const updated = await db.updateSettings(req.body, u);
        return res.json(updated);
      }

      // Kurum kullanıcısı: yalnızca kendi kurumunun içerik alanlarını düzenleyebilir
      const targetInst = getInstitutionByUserId(u);
      if (!targetInst || Number(sessionUser.institution_id) !== Number(targetInst.id)) {
        return res.status(403).json({ error: 'Bu kurumun ayarlarını düzenleme yetkiniz yok' });
      }
      const filtered: any = {};
      for (const key of CONTENT_FIELDS) {
        if (req.body && Object.prototype.hasOwnProperty.call(req.body, key)) filtered[key] = req.body[key];
      }
      if (Object.keys(filtered).length === 0) {
        return res.status(400).json({ error: 'Düzenlenebilir alan yok' });
      }
      const updated = await db.updateSettings(filtered, u);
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
      const u = (req.query.u as string) || 'admin-1';
      const saved = await db.saveCategory(req.body, u);
      res.json(saved);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/categories/:id', async (req, res) => {
    try {
      const u = (req.query.u as string) || 'admin-1';
      const saved = await db.saveCategory({ ...req.body, id: req.params.id }, u);
      res.json(saved);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/categories/:id', async (req, res) => {
    try {
      const u = (req.query.u as string) || 'admin-1';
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
      const u = (req.query.u as string) || 'admin-1';
      const saved = await db.saveItem(req.body, u);
      res.json(saved);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/items/:id', async (req, res) => {
    try {
      const u = (req.query.u as string) || 'admin-1';
      const saved = await db.saveItem({ ...req.body, id: req.params.id }, u);
      res.json(saved);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.patch('/api/items/:id/price', async (req, res) => {
    try {
      const u = (req.query.u as string) || 'admin-1';
      const { price } = req.body;
      await db.updateItemPrice(req.params.id, Number(price), u);
      res.json({ success: true, price: Number(price) });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/items/:id', async (req, res) => {
    try {
      const u = (req.query.u as string) || 'admin-1';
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
      const u = (req.query.u as string) || 'admin-1';
      const table = await db.addTable(req.body, u);
      res.json(table);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/tables/:id', async (req, res) => {
    try {
      const u = (req.query.u as string) || 'admin-1';
      await db.deleteTable(req.params.id, u);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // QR Code generator helper
  app.get('/api/qr', async (req, res) => {
    try {
      const text = (req.query.text as string) || 'https://sidem.belmond.com.tr';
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
      const u = (req.query.u as string) || 'admin-1';
      const { tableNumber, type } = req.body;
      const call = await db.createWaiterCall(tableNumber || 'Masa Belirsiz', type || 'waiter', u);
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
      const u = (req.query.u as string) || 'admin-1';
      await db.completeWaiterCall(req.params.id, u);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Database Management Endpoints
  app.get('/api/db/status', async (req, res) => {
    try {
      const status = await db.getDbStatus();
      res.json(status);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/db/reconnect', async (req, res) => {
    try {
      const connected = await initDatabase();
      const status = await db.getDbStatus();
      res.json({ connected, status });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/db/migrate', async (req, res) => {
    try {
      const result = await db.triggerMigration();
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/db/schema-sql', (req, res) => {
    res.json({ sql: DDL_SCHEMA_SQL, config: getDbConfig() });
  });

  // ================= Süper Admin API =================
  app.get('/api/super-admin/institutions', (req, res) => {
    if (!requireSuper(req, res)) return;
    try {
      res.json({ institutions: db.listInstitutions(), packages: PACKAGES });
    } catch (err: any) { res.status(500).json({ error: err.message }); }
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
        b.maxCategories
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
        resolved: db.getWhatsappConfig(),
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
      for (const key of LEGAL_KEYS) {
        if (b[key] !== undefined) {
          db.setSiteSetting(key, String(b[key]).slice(0, 100000));
        }
      }
      res.json({ ok: true, resolved: db.getWhatsappConfig() });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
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
