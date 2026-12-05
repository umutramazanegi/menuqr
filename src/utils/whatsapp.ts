import type { SiteLang } from '../i18n/site';

// =======================================================
// WhatsApp mesaj üreticileri
// - Her mesaj, hangi projeden geldiğini ve hangi paketin
//   talep edildiğini net biçimde içerir (çok projeli yönetim için).
// =======================================================

export const PROJECT_NAME = 'Polimersoft QR Menü';
export const FALLBACK_WA_NUMBER = '905000000000';

interface LeadLabels {
  header: string;
  intro: string;
  project: string;
  site: string;
  plan: string;
  page: string;
  langLabel: string;
  date: string;
  ref: string;
}

const LABELS: Record<SiteLang, LeadLabels> = {
  TR: {
    header: 'YENİ LİSANS TALEBİ',
    intro: 'Merhaba, Polimersoft QR Menü için lisans talebinde bulunmak istiyorum.',
    project: 'Proje',
    site: 'Site',
    plan: 'Paket',
    page: 'Sayfa',
    langLabel: 'Dil',
    date: 'Tarih',
    ref: 'Referans',
  },
  EN: {
    header: 'NEW LICENSE REQUEST',
    intro: 'Hello, I would like to request a license for Polimersoft QR Menu.',
    project: 'Project',
    site: 'Site',
    plan: 'Plan',
    page: 'Page',
    langLabel: 'Language',
    date: 'Date',
    ref: 'Reference',
  },
  DE: {
    header: 'NEUE LIZENZANFRAGE',
    intro: 'Hallo, ich möchte eine Lizenz für Polimersoft QR Menü anfragen.',
    project: 'Projekt',
    site: 'Website',
    plan: 'Paket',
    page: 'Seite',
    langLabel: 'Sprache',
    date: 'Datum',
    ref: 'Referenz',
  },
  RU: {
    header: 'НОВЫЙ ЗАПРОС ЛИЦЕНЗИИ',
    intro: 'Здравствуйте, я хочу запросить лицензию на Polimersoft QR Menu.',
    project: 'Проект',
    site: 'Сайт',
    plan: 'Пакет',
    page: 'Страница',
    langLabel: 'Язык',
    date: 'Дата',
    ref: 'Ссылка',
  },
  AR: {
    header: 'طلب ترخيص جديد',
    intro: 'مرحباً، أرغب في طلب ترخيص لـ Polimersoft QR Menu.',
    project: 'المشروع',
    site: 'الموقع',
    plan: 'الباقة',
    page: 'الصفحة',
    langLabel: 'اللغة',
    date: 'التاريخ',
    ref: 'المرجع',
  },
};

export function newLeadRef(): string {
  const rnd = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `PS-${rnd}`;
}

function nowLabel(): string {
  try {
    return new Date().toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' });
  } catch {
    return new Date().toISOString();
  }
}

function safeOrigin(url?: string): string {
  try {
    const u = new URL(url || (typeof window !== 'undefined' ? window.location.href : ''));
    return u.origin;
  } catch {
    return typeof window !== 'undefined' ? window.location.origin : '';
  }
}

function tenantQuery(url?: string): string {
  try {
    const u = new URL(url || (typeof window !== 'undefined' ? window.location.href : ''));
    return u.searchParams.get('u') || '';
  } catch {
    return '';
  }
}

export interface PlanLeadInput {
  lang: SiteLang;
  planKey: string;
  planName: string;
  planPeriod: string;
  url?: string;
  ref?: string;
}

// Paket seçiminden gelen WhatsApp mesajı: satın alma talebi + proje + site + paket + referans
const PURCHASE_INTRO: Record<SiteLang, (plan: string) => string> = {
  TR: (plan) => `Merhaba, Polimersoft QR Menü sistemi için ${plan} paketi hakkında bilgi almak ve lisans satın almak istiyorum.`,
  EN: (plan) => `Hello, I would like to get information about the ${plan} plan for the Polimersoft QR Menu system and purchase a license.`,
  DE: (plan) => `Hallo, ich möchte Informationen zum Paket „${plan}“ des Polimersoft QR-Menüsystems erhalten und eine Lizenz kaufen.`,
  RU: (plan) => `Здравствуйте, я хочу получить информацию о пакете «${plan}» системы Polimersoft QR Menu и приобрести лицензию.`,
  AR: (plan) => `مرحباً، أرغب في الحصول على معلومات حول باقة «${plan}» لنظام Polimersoft QR Menu وشراء ترخيص.`,
};

export function buildPlanLeadMessage(input: PlanLeadInput): string {
  const L = LABELS[input.lang] || LABELS.TR;
  const origin = safeOrigin(input.url);
  const pageUrl = input.url || (typeof window !== 'undefined' ? window.location.href : origin);
  const tenant = tenantQuery(input.url);
  const ref = input.ref || newLeadRef();

  const lines = [
    `*${L.header}*`,
    '',
    (PURCHASE_INTRO[input.lang] || PURCHASE_INTRO.TR)(input.planName),
    '',
    `• ${L.project}: ${PROJECT_NAME}`,
    `• ${L.site}: ${origin}`,
    `• ${L.plan}: ${input.planName} (${input.planKey} · ${input.planPeriod})`,
    `• ${L.page}: ${pageUrl}`,
    `• ${L.langLabel}: ${input.lang}`,
    `• ${L.date}: ${nowLabel()}`,
    `• ${L.ref}: ${ref}`,
  ];
  if (tenant) lines.push(`• Kurum/Müşteri: ${tenant}`);

  return lines.join('\n');
}

export interface SupportMessageInput {
  lang: SiteLang;
  url?: string;
}

// Ücretsiz destek butonundan gelen mesaj: proje + site kimliği
export function buildSupportMessage(input: SupportMessageInput): string {
  const origin = safeOrigin(input.url);
  const pageUrl = input.url || (typeof window !== 'undefined' ? window.location.href : origin);
  const tenant = tenantQuery(input.url);

  const intro: Record<SiteLang, string> = {
    TR: 'Merhaba, Polimersoft hakkında bilgi almak istiyorum.',
    EN: 'Hello, I would like information about Polimersoft.',
    DE: 'Hallo, ich möchte Informationen über Polimersoft.',
    RU: 'Здравствуйте, я хочу получить информацию о Polimersoft.',
    AR: 'مرحباً، أرغب في الحصول على معلومات حول Polimersoft.',
  };
  const labels: Record<SiteLang, { project: string; site: string; page: string; tenant: string }> = {
    TR: { project: 'Proje', site: 'Site', page: 'Sayfa', tenant: 'Kurum/Müşteri' },
    EN: { project: 'Project', site: 'Site', page: 'Page', tenant: 'Business/Customer' },
    DE: { project: 'Projekt', site: 'Website', page: 'Seite', tenant: 'Betrieb/Kunde' },
    RU: { project: 'Проект', site: 'Сайт', page: 'Страница', tenant: 'Организация/Клиент' },
    AR: { project: 'المشروع', site: 'الموقع', page: 'الصفحة', tenant: 'المؤسسة/العميل' },
  };
  const lb = labels[input.lang] || labels.TR;

  const lines = [
    intro[input.lang] || intro.TR,
    '',
    `• ${lb.project}: ${PROJECT_NAME}`,
    `• ${lb.site}: ${origin}`,
    `• ${lb.page}: ${pageUrl}`,
  ];
  if (tenant) lines.push(`• ${lb.tenant}: ${tenant}`);

  return lines.join('\n');
}

export function waUrl(number: string, message: string): string {
  const dial = String(number || '').replace(/\D/g, '') || FALLBACK_WA_NUMBER;
  return `https://wa.me/${dial}?text=${encodeURIComponent(message)}`;
}
