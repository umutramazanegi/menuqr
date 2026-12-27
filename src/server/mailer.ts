import nodemailer from 'nodemailer';
import { db } from './db';
import { escapeHtml } from './security';

// =======================================================
// SMTP e-posta gönderimi
// - Ayarlar süper admin panelinden (site_settings) yönetilir
// - SMTP tanımlı değilse güvenli şekilde konsola düşer (geliştirme)
// =======================================================

export const BRAND_NAME = 'Polimersoft';
export const EMAIL_FOOTER_NOTE =
  'E-postayı gelen kutunuzda göremiyorsanız spam / gereksiz klasörünü kontrol etmeyi unutmayın. Gönderen adresini (info@polimersoft.com) güvenli listeye ekleyebilirsiniz.';

export interface SendMailInput {
  to: string;
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
  // true ise SMTP tanımsızken içerik (ör. geçici şifre) loglanmaz
  sensitive?: boolean;
}

let cachedFingerprint = '';
let cachedTransport: nodemailer.Transporter | null = null;

function buildTransport() {
  const dbCfg = db.getSmtpConfig();
  const cfg = dbCfg.host
    ? dbCfg
    : {
        host: process.env.SMTP_HOST || '',
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_PORT === '465',
        user: process.env.SMTP_USER || '',
        pass: process.env.SMTP_PASS || '',
        from: process.env.SMTP_FROM || '',
      };
  if (!cfg.host) return { cfg, transport: null as nodemailer.Transporter | null };

  const fingerprint = `${cfg.host}:${cfg.port}:${cfg.secure ? 1 : 0}:${cfg.user}:${cfg.pass}`;
  if (cachedTransport && fingerprint === cachedFingerprint) return { cfg, transport: cachedTransport };

  const transport = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: cfg.user ? { user: cfg.user, pass: cfg.pass } : undefined,
    tls: { rejectUnauthorized: false },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
  });

  cachedFingerprint = fingerprint;
  cachedTransport = transport;
  return { cfg, transport };
}

export async function sendMail(input: SendMailInput): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const { cfg, transport } = buildTransport();
  const from = cfg.from || (cfg.user ? `"${BRAND_NAME}" <${cfg.user}>` : `"${BRAND_NAME}" <no-reply@polimersoft.com>`);

  if (!transport) {
    // SMTP yapılandırılmamış: doğrulama kodunu güvenli biçimde logla
    console.warn(
      `[MAIL:SMTP-YOK] Kime: ${input.to} | Konu: ${input.subject} | (SMTP ayarları süper admin panelinden tanımlanmalı)`
    );
    if (input.sensitive) {
      console.warn('[MAIL:SMTP-YOK] Hassas içerik loglanmadı (geçici şifre).');
    } else {
      const plain = input.text || input.html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      console.warn(`[MAIL:SMTP-YOK] İçerik: ${plain.slice(0, 400)}`);
    }
    return { ok: true, skipped: true };
  }

  try {
    await transport.sendMail({
      from,
      to: input.to,
      subject: input.subject,
      html: input.html,
      text: input.text,
      replyTo: input.replyTo,
    });
    return { ok: true };
  } catch (err: any) {
    console.error('[MAIL] Gönderim hatası:', err?.message || err);
    return { ok: false, error: err?.message || 'E-posta gönderilemedi' };
  }
}

function layout(inner: string, title = 'E-posta Doğrulama'): string {
  return `<!doctype html>
<html lang="tr">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0b0b0f;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0b0b0f;padding:28px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#14131b;border:1px solid #2b2938;border-radius:18px;overflow:hidden;font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;">
        <tr><td style="padding:26px 28px 0;">
          <div style="display:inline-block;padding:6px 12px;border-radius:999px;background:#e5a9621a;border:1px solid #e5a96259;color:#e5a962;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;">${BRAND_NAME}</div>
          <h1 style="margin:16px 0 0;font-size:21px;color:#f5e6d3;">${escapeHtml(title)}</h1>
        </td></tr>
        <tr><td style="padding:14px 28px 4px;color:#a8a098;font-size:14px;line-height:1.6;">
          ${inner}
        </td></tr>
        <tr><td style="padding:22px 28px 28px;">
          <hr style="border:none;border-top:1px solid #2b2938;margin:0 0 16px;">
          <p style="margin:0;color:#6f6862;font-size:11px;line-height:1.6;">
            Bu e-posta ${BRAND_NAME} QR Menü sistemi tarafından otomatik gönderilmiştir. Bu işlemi siz başlatmadıysanız dikkate almayınız.
          </p>
          <p style="margin:8px 0 0;color:#8c847d;font-size:11px;line-height:1.6;">
            ${EMAIL_FOOTER_NOTE}
          </p>
          <p style="margin:8px 0 0;color:#6f6862;font-size:11px;">© ${new Date().getFullYear()} ${BRAND_NAME}. Tüm hakları saklıdır.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

export async function sendVerificationEmail(opts: { to: string; code: string; institutionName?: string }) {
  const name = opts.institutionName ? `Sayın ${escapeHtml(opts.institutionName)},` : 'Merhaba,';
  const inner = `
    <p style="margin:0 0 14px;">${name}</p>
    <p style="margin:0 0 18px;">${BRAND_NAME} QR Menü hesabınızı etkinleştirmek için aşağıdaki 6 haneli doğrulama kodunu kullanın. Kod <strong style="color:#f5e6d3;">10 dakika</strong> geçerlidir.</p>
    <div style="text-align:center;margin:0 0 18px;">
      <div style="display:inline-block;letter-spacing:10px;font-size:32px;font-weight:800;color:#e5a962;background:#0e0d13;border:1px solid #2b2938;border-radius:14px;padding:14px 22px 14px 32px;">${escapeHtml(opts.code)}</div>
    </div>
    <p style="margin:0 0 8px;">Doğrulama tamamlandığında <strong style="color:#f5e6d3;">7 günlük ücretsiz deneme</strong> lisansınız otomatik olarak başlar.</p>
    <p style="margin:0;">Kodu kimseyle paylaşmayın. 5 hatalı denemeden sonra kod iptal edilir.</p>
  `;
  return sendMail({
    to: opts.to,
    subject: `${BRAND_NAME} • E-posta Doğrulama Kodunuz`,
    html: layout(inner),
    text: `${BRAND_NAME} doğrulama kodunuz: ${opts.code} (10 dakika geçerlidir)\n\n${EMAIL_FOOTER_NOTE}`,
  });
}

export async function sendPasswordResetEmail(opts: {
  to: string;
  password: string;
  username?: string;
  institutionName?: string;
  mustChangePassword?: boolean;
  loginUrl?: string;
}) {
  const loginUrl = opts.loginUrl || 'https://menu.polimersoft.com';
  const greet = opts.institutionName ? `Sayın ${escapeHtml(opts.institutionName)},` : 'Merhaba,';
  const mustNote = opts.mustChangePassword === false
    ? ''
    : `<p style="margin:0 0 14px;">Güvenlik nedeniyle <strong style="color:#f5e6d3;">ilk girişte şifrenizi değiştirmeniz</strong> gerekiyor.</p>`;
  const inner = `
    <p style="margin:0 0 14px;">${greet}</p>
    <p style="margin:0 0 18px;">${BRAND_NAME} QR Menü hesabınızın şifresi sıfırlandı. Geçici giriş bilgileriniz aşağıdadır:</p>
    <div style="background:#0e0d13;border:1px solid #2b2938;border-radius:12px;padding:14px 16px;margin:0 0 16px;color:#d5cec6;font-size:13px;line-height:1.7;">
      ${opts.username ? `<div><strong style="color:#f5e6d3;">Kullanıcı adı:</strong> ${escapeHtml(opts.username)}</div>` : ''}
      <div><strong style="color:#f5e6d3;">Geçici şifre:</strong> <span style="font-family:ui-monospace,Consolas,monospace;color:#e5a962;font-weight:800;letter-spacing:.5px;">${escapeHtml(opts.password)}</span></div>
    </div>
    ${mustNote}
    <p style="margin:0 0 8px;">Giriş adresi: <a href="${escapeHtml(loginUrl)}" style="color:#e5a962;">${escapeHtml(loginUrl)}</a></p>
    <p style="margin:0;">Bu şifreyi kimseyle paylaşmayın. Bu işlemi siz başlatmadıysanız lütfen bizimle iletişime geçin.</p>
  `;
  return sendMail({
    to: opts.to,
    subject: `${BRAND_NAME} • Şifreniz Sıfırlandı`,
    html: layout(inner, 'Şifre Sıfırlama'),
    text:
      `${greet}\n${BRAND_NAME} QR Menü hesabınızın şifresi sıfırlandı.\n` +
      (opts.username ? `Kullanıcı adı: ${opts.username}\n` : '') +
      `Geçici şifreniz: ${opts.password}\n` +
      (opts.mustChangePassword === false ? '' : 'İlk girişte şifrenizi değiştirmeniz gerekiyor.\n') +
      `Giriş: ${loginUrl}\n\n${EMAIL_FOOTER_NOTE}`,
    sensitive: true,
  });
}

export async function sendContactEmail(opts: { to: string; name: string; message: string; tenantName?: string }) {
  const inner = `
    <p style="margin:0 0 14px;">${escapeHtml(opts.tenantName || 'İşletmeniz')} için yeni bir iletişim mesajı alındı.</p>
    <div style="background:#0e0d13;border:1px solid #2b2938;border-radius:12px;padding:14px 16px;margin:0 0 14px;color:#d5cec6;font-size:13px;line-height:1.6;">
      <div><strong style="color:#f5e6d3;">Ad:</strong> ${escapeHtml(opts.name || '-')}</div>
      <div style="margin-top:8px;white-space:pre-wrap;"><strong style="color:#f5e6d3;">Mesaj:</strong><br>${escapeHtml(opts.message)}</div>
    </div>
    <p style="margin:0;color:#8c847d;font-size:12px;">Bu mesaj web sitesindeki iletişim formundan gönderilmiştir.</p>
  `;
  return sendMail({
    to: opts.to,
    subject: `${BRAND_NAME} • Yeni İletişim Mesajı`,
    html: layout(inner),
    text: `Ad: ${opts.name || '-'}\nMesaj: ${opts.message}\n\n${EMAIL_FOOTER_NOTE}`,
  });
}
