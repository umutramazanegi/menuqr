import crypto from 'crypto';

// =======================================================
// TOTP (RFC 6238) — harici bağımlılık yok
// Google Authenticator / Authy / Microsoft Authenticator uyumlu
// 6 hane, 30 sn, SHA1
// =======================================================

const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const PERIOD = 30;
const DIGITS = 6;
const WINDOW = 1; // ±30 sn tolerans

export function base32Encode(buf: Buffer): string {
  let bits = 0;
  let value = 0;
  let out = '';
  for (let i = 0; i < buf.length; i++) {
    value = (value << 8) | buf[i];
    bits += 8;
    while (bits >= 5) {
      out += B32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += B32[(value << (5 - bits)) & 31];
  return out;
}

export function base32Decode(str: string): Buffer {
  const clean = String(str || '').toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (let i = 0; i < clean.length; i++) {
    const idx = B32.indexOf(clean[i]);
    if (idx < 0) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

export function generateSecret(bytes = 20): string {
  return base32Encode(crypto.randomBytes(bytes));
}

function hotp(secret: string, counter: number): string {
  const key = base32Decode(secret);
  const buf = Buffer.alloc(8);
  // 64-bit big-endian counter
  const hi = Math.floor(counter / 0x100000000);
  const lo = counter >>> 0;
  buf.writeUInt32BE(hi >>> 0, 0);
  buf.writeUInt32BE(lo >>> 0, 4);
  const hmac = crypto.createHmac('sha1', key).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(code % 10 ** DIGITS).padStart(DIGITS, '0');
}

export function generateTotp(secret: string, forTime = Date.now()): string {
  const counter = Math.floor(forTime / 1000 / PERIOD);
  return hotp(secret, counter);
}

export function verifyTotp(secret: string, token: string): boolean {
  if (!secret) return false;
  const t = String(token || '').replace(/\s+/g, '');
  if (!/^\d{6}$/.test(t)) return false;
  const counter = Math.floor(Date.now() / 1000 / PERIOD);
  for (let w = -WINDOW; w <= WINDOW; w++) {
    if (hotp(secret, counter + w) === t) return true;
  }
  return false;
}

export function otpauthUrl(secret: string, account: string, issuer = 'Polimersoft'): string {
  const label = encodeURIComponent(`${issuer}:${account}`);
  const params = new URLSearchParams({
    secret,
    issuer,
    algorithm: 'SHA1',
    digits: String(DIGITS),
    period: String(PERIOD),
  });
  return `otpauth://totp/${label}?${params.toString()}`;
}

// Parola gücü: en az 8 karakter, en az bir harf ve bir rakam içermeli
export function isStrongPassword(pw: string): { ok: boolean; reason?: string } {
  const v = String(pw || '');
  if (v.length < 8) return { ok: false, reason: 'Şifre en az 8 karakter olmalı' };
  if (!/[A-Za-z]/.test(v)) return { ok: false, reason: 'Şifre en az bir harf içermeli' };
  if (!/\d/.test(v)) return { ok: false, reason: 'Şifre en az bir rakam içermeli' };
  return { ok: true };
}

export function isStrongUsername(u: string): { ok: boolean; reason?: string } {
  const v = String(u || '').trim();
  if (v.length < 4) return { ok: false, reason: 'Kullanıcı adı en az 4 karakter olmalı' };
  if (v.length > 48) return { ok: false, reason: 'Kullanıcı adı çok uzun' };
  if (!/^[A-Za-z0-9._-]+$/.test(v)) return { ok: false, reason: 'Kullanıcı adı yalnızca harf, rakam, nokta, tire ve alt çizgi içerebilir' };
  return { ok: true };
}
