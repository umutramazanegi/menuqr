import crypto from 'crypto';

// =======================================================
// Güvenlik yardımcıları (bağımlılıksız)
// - scrypt tabanlı parola özeti
// - sunucu tarafı doğrulanan SVG matematik CAPTCHA
// - IP bazlı rate limiting
// - HTML kaçışlama
// =======================================================

const SCRYPT_PREFIX = 'scrypt';

export function hashPassword(plain: string): string {
  const value = String(plain ?? '');
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(value, salt, 64).toString('hex');
  return `${SCRYPT_PREFIX}$${salt}$${derived}`;
}

export function isHashed(value: string): boolean {
  return typeof value === 'string' && value.startsWith(`${SCRYPT_PREFIX}$`);
}

export function verifyPassword(plain: string, stored: string): boolean {
  const value = String(plain ?? '');
  const hash = String(stored ?? '');
  if (!hash) return false;
  if (!isHashed(hash)) {
    // Eski düz metin kayıtlar (giriş başarılıysa çağıran taraf yükseltir)
    const a = Buffer.from(value);
    const b = Buffer.from(hash);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }
  const parts = hash.split('$');
  if (parts.length !== 3) return false;
  const [, salt, expected] = parts;
  try {
    const derived = crypto.scryptSync(value, salt, 64);
    const expectedBuf = Buffer.from(expected, 'hex');
    if (derived.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(derived, expectedBuf);
  } catch {
    return false;
  }
}

// ---------------- CAPTCHA ----------------

interface CaptchaEntry {
  answer: string;
  expires: number;
  used: boolean;
}

const captchaStore = new Map<string, CaptchaEntry>();
const CAPTCHA_TTL_MS = 5 * 60 * 1000;
const CAPTCHA_MAX_ENTRIES = 5000;

function cleanupCaptchas() {
  const now = Date.now();
  for (const [id, entry] of captchaStore) {
    if (entry.expires < now) captchaStore.delete(id);
  }
  if (captchaStore.size > CAPTCHA_MAX_ENTRIES) {
    let overflow = captchaStore.size - CAPTCHA_MAX_ENTRIES;
    for (const id of captchaStore.keys()) {
      captchaStore.delete(id);
      if (--overflow <= 0) break;
    }
  }
}

function rand(min: number, max: number): number {
  return crypto.randomInt(min, max + 1);
}

export interface CaptchaChallenge {
  id: string;
  svg: string;
  question: string;
}

export function createCaptcha(): CaptchaChallenge {
  cleanupCaptchas();

  const a = rand(2, 9);
  const b = rand(1, 9);
  const isPlus = crypto.randomInt(0, 2) === 0;
  let question: string;
  let answer: number;
  if (isPlus) {
    question = `${a} + ${b}`;
    answer = a + b;
  } else {
    const hi = Math.max(a, b);
    const lo = Math.min(a, b);
    question = `${hi} - ${lo}`;
    answer = hi - lo;
  }

  const id = crypto.randomBytes(18).toString('hex');
  captchaStore.set(id, { answer: String(answer), expires: Date.now() + CAPTCHA_TTL_MS, used: false });

  return { id, svg: renderCaptchaSvg(question), question };
}

function renderCaptchaSvg(text: string): string {
  const width = 150;
  const height = 48;
  const bg = '#0e0d13';
  const fg = '#e5a962';
  let noise = '';
  for (let i = 0; i < 6; i++) {
    const x1 = rand(0, width);
    const y1 = rand(0, height);
    const x2 = rand(0, width);
    const y2 = rand(0, height);
    const color = ['#3a3346', '#2b2938', '#4a3d28'][rand(0, 2)];
    noise += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="1" />`;
  }
  for (let i = 0; i < 18; i++) {
    const cx = rand(0, width);
    const cy = rand(0, height);
    const r = rand(1, 2);
    noise += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#2b2938" />`;
  }
  // Karakterleri hafifçe döndürerek yaz
  const chars = text.split('');
  const step = width / (chars.length + 1);
  let glyphs = '';
  chars.forEach((ch, idx) => {
    const x = Math.round(step * (idx + 1));
    const y = 32 + rand(-3, 3);
    const rot = rand(-14, 14);
    glyphs += `<text x="${x}" y="${y}" fill="${fg}" font-family="monospace" font-size="24" font-weight="700" text-anchor="middle" transform="rotate(${rot} ${x} ${y})">${escapeHtml(ch)}</text>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Güvenlik doğrulama"><rect width="${width}" height="${height}" rx="10" fill="${bg}"/>${noise}${glyphs}</svg>`;
}

export function verifyCaptcha(id: string | undefined, answer: string | undefined): boolean {
  const key = String(id || '').trim();
  if (!key) return false;
  const entry = captchaStore.get(key);
  if (!entry) return false;
  // Tek kullanımlık: doğrulanınca tüket
  captchaStore.delete(key);
  if (entry.used || entry.expires < Date.now()) return false;
  return String(answer ?? '').trim() === entry.answer;
}

// ---------------- Cloudflare Turnstile (env ile otomatik aktif) ----------------

export function turnstileConfigured(): boolean {
  return !!(process.env.TURNSTILE_SECRET_KEY && (process.env.TURNSTILE_SITE_KEY || process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY));
}

export function turnstileSiteKey(): string | undefined {
  return process.env.TURNSTILE_SITE_KEY || process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || undefined;
}

export async function verifyTurnstile(token: string | undefined, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret || !token) return false;
  try {
    const form = new URLSearchParams();
    form.set('secret', secret);
    form.set('response', token);
    if (ip && ip !== 'unknown') form.set('remoteip', ip);
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

/** Turnstile yapılandırılmışsa onu, değilse yerleşik SVG matematik CAPTCHA'yı doğrular. */
export async function checkCaptcha(body: Record<string, unknown> | undefined, ip: string): Promise<boolean> {
  const b = body || {};
  if (turnstileConfigured()) {
    const token = typeof b.turnstileToken === 'string' ? b.turnstileToken : undefined;
    if (token && (await verifyTurnstile(token, ip))) return true;
  }
  return verifyCaptcha(
    typeof b.captchaId === 'string' ? b.captchaId : undefined,
    typeof b.captchaAnswer === 'string' ? b.captchaAnswer : undefined,
  );
}

// ---------------- Rate limiting ----------------

interface RateEntry {
  count: number;
  reset: number;
}

const rateStore = new Map<string, RateEntry>();

export interface RateResult {
  allowed: boolean;
  retryAfter: number;
}

export function rateLimit(key: string, max: number, windowMs: number): RateResult {
  const now = Date.now();
  let entry = rateStore.get(key);
  if (!entry || entry.reset < now) {
    entry = { count: 0, reset: now + windowMs };
    rateStore.set(key, entry);
  }
  entry.count += 1;
  if (entry.count > max) {
    return { allowed: false, retryAfter: Math.max(1, Math.ceil((entry.reset - now) / 1000)) };
  }
  // Ara ara temizlik
  if (rateStore.size > 20000) {
    for (const [k, v] of rateStore) {
      if (v.reset < now) rateStore.delete(k);
    }
  }
  return { allowed: true, retryAfter: 0 };
}

// ---------------- Diğer ----------------

export function escapeHtml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
}

// Excel/CSV formül enjeksiyonunu temizle
export function sanitizeCsvField(value: string): string {
  const v = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(v)) return `'${v}`;
  return v;
}

// 6 haneli kriptografik doğrulama kodu
export function generateOtp(): string {
  return String(crypto.randomInt(0, 1000000)).padStart(6, '0');
}

export function sha256(value: string): string {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}
