import Database from 'better-sqlite3';
import { initialCategories, initialItems, initialSettings } from '../data/initialData';
import { Category, MenuItem, RestaurantSettings, TableItem, WaiterCall, DbStatus } from '../types';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { hashPassword, verifyPassword, isHashed, generateOtp, sha256 } from './security';

// =======================================================
// SQLite tabanlı veri katmanı
// - Tek dosya: DB_PATH (varsayılan ./data/menuqr.db)
// - Dokploy'da /app/data kalıcı volume olarak bağlanmalı
// - mssql / sa bağımlılığı yok
// =======================================================

export function getDbConfig() {
  const dbPath = process.env.DB_PATH || path.join(process.cwd(), 'data', 'menuqr.db');
  return {
    driver: 'sqlite',
    path: dbPath,
    file: path.basename(dbPath),
    readonly: false,
  };
}

const DB_PATH = getDbConfig().path;

// data klasörünü garanti et
try {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
} catch (_) {}

const conn = new Database(DB_PATH);
conn.pragma('journal_mode = WAL');
conn.pragma('foreign_keys = ON');

let lastDbError: string | null = null;
let isReady = false;

// SQLite şeması (panelde gösterilen DDL)
export const DDL_SCHEMA_SQL = `
-- =======================================================
-- QR Menü SQLite Veritabanı Şeması
-- =======================================================

CREATE TABLE IF NOT EXISTS RestaurantSettings (
  userId TEXT DEFAULT 'admin-1',
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  slogan TEXT, sloganEn TEXT, sloganKu TEXT,
  quote TEXT, quoteEn TEXT, quoteKu TEXT,
  logo TEXT, heroImage TEXT, storyImage TEXT,
  storyTitle TEXT, storyTitleEn TEXT, storyTitleKu TEXT,
  storyYear TEXT, storyText TEXT, storyTextEn TEXT, storyTextKu TEXT,
  phone TEXT, phoneRaw TEXT, email TEXT, address TEXT,
  googleMapsUrl TEXT, hoursWeekday TEXT, hoursWeekend TEXT, hoursNote TEXT,
  instagramUrl TEXT, websiteUrl TEXT,
  adminPin TEXT DEFAULT '',
  themeColor TEXT DEFAULT '#e5a962',
  galleryImage1 TEXT, galleryImage2 TEXT, region TEXT,
  updatedAt TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS Users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL,
  pin TEXT NOT NULL,
  role TEXT DEFAULT 'user',
  google_id TEXT,
  must_change_password INTEGER NOT NULL DEFAULT 0,
  createdAt TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS Categories (
  userId TEXT DEFAULT 'admin-1',
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  nameEn TEXT, nameKu TEXT,
  subtitle TEXT, subtitleEn TEXT, subtitleKu TEXT,
  image TEXT,
  "order" INTEGER DEFAULT 0,
  isActive INTEGER DEFAULT 1,
  createdAt TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS MenuItems (
  userId TEXT DEFAULT 'admin-1',
  id TEXT PRIMARY KEY,
  categoryId TEXT NOT NULL,
  name TEXT NOT NULL,
  nameEn TEXT, nameKu TEXT,
  description TEXT, descriptionEn TEXT, descriptionKu TEXT,
  price REAL NOT NULL,
  currency TEXT DEFAULT 'TL',
  image TEXT, badge TEXT,
  isAvailable INTEGER DEFAULT 1,
  "order" INTEGER DEFAULT 0,
  createdAt TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS Tables (
  userId TEXT DEFAULT 'admin-1',
  id TEXT PRIMARY KEY,
  number INTEGER NOT NULL,
  name TEXT NOT NULL,
  section TEXT DEFAULT 'Salon',
  status TEXT DEFAULT 'empty',
  group_id TEXT
);

CREATE TABLE IF NOT EXISTS WaiterCalls (
  userId TEXT DEFAULT 'admin-1',
  id TEXT PRIMARY KEY,
  tableNumber TEXT NOT NULL,
  type TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  status TEXT DEFAULT 'pending'
);

CREATE TABLE IF NOT EXISTS Institutions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  user_id TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  temp_full_access_until TEXT,
  temp_full_access_granted_by TEXT,
  temp_full_access_reason TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS AdminAuditLogs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_id TEXT,
  actor_email TEXT,
  target_id TEXT,
  action TEXT NOT NULL,
  details TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_admin_audit_created ON AdminAuditLogs(created_at);
CREATE INDEX IF NOT EXISTS idx_admin_audit_target ON AdminAuditLogs(target_id);

CREATE TABLE IF NOT EXISTS Licenses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  institution_id INTEGER NOT NULL,
  package TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  max_items INTEGER,
  max_categories INTEGER,
  max_tables INTEGER,
  note TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS Sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  expires_at TEXT NOT NULL,
  impersonator_admin_id TEXT,
  impersonator_email TEXT,
  impersonation_expires_at TEXT
);

CREATE TABLE IF NOT EXISTS LicenseRequests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  institution_id INTEGER NOT NULL,
  user_id TEXT,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT DEFAULT (datetime('now')),
  resolved_at TEXT
);

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT, email TEXT, message TEXT, restaurant TEXT,
  consent_marketing INTEGER NOT NULL DEFAULT 0,
  consent_at TEXT, consent_source TEXT, consent_ip TEXT,
  unsubscribe_token TEXT, unsubscribed_at TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tenant_id INTEGER,
  actor TEXT,
  action TEXT NOT NULL,
  detail TEXT,
  ip TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at);

CREATE TABLE IF NOT EXISTS EmailCodes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  email TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  attempts INTEGER DEFAULT 0,
  consumed INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_emailcodes_user ON EmailCodes (user_id, consumed);
`;

const SETTINGS_COLUMNS = [
  'name', 'slogan', 'sloganEn', 'sloganKu',
  'quote', 'quoteEn', 'quoteKu',
  'logo', 'heroImage', 'storyImage',
  'storyTitle', 'storyTitleEn', 'storyTitleKu',
  'storyYear', 'storyText', 'storyTextEn', 'storyTextKu',
  'phone', 'phoneRaw', 'email', 'address',
  'googleMapsUrl', 'hoursWeekday', 'hoursWeekend', 'hoursNote',
  'instagramUrl', 'websiteUrl',
  'adminPin', 'themeColor',
  'galleryImage1', 'galleryImage2', 'region',
] as const;

function rowToSettings(row: any): RestaurantSettings {
  const out: any = {};
  for (const col of SETTINGS_COLUMNS) out[col] = row[col] ?? '';
  out.id = row.id != null ? String(row.id) : undefined;
  return out as RestaurantSettings;
}

// Yeni kurum / kayıtlar için boş ayar şablonu (menü/içerik yok)
function blankSettings(name: string): RestaurantSettings {
  return {
    name: name || '',
    slogan: '', sloganEn: '', sloganKu: '',
    quote: '', quoteEn: '', quoteKu: '',
    logo: '', heroImage: '', storyImage: '',
    storyTitle: '', storyTitleEn: '', storyTitleKu: '',
    storyYear: '', storyText: '', storyTextEn: '', storyTextKu: '',
    phone: '', phoneRaw: '', email: '', address: '',
    googleMapsUrl: '', hoursWeekday: '', hoursWeekend: '', hoursNote: '',
    instagramUrl: '', websiteUrl: '',
    galleryImage1: '', galleryImage2: '', region: '',
    adminPin: '', themeColor: '#e5a962',
  };
}

// Bir kullanıcı için boş RestaurantSettings satırı oluştur (varsa dokunma)
function ensureBlankSettings(userId: string, name: string) {
  const existing = conn.prepare('SELECT id FROM RestaurantSettings WHERE userId = ? LIMIT 1').get(userId);
  if (existing) return;
  const s = blankSettings(name);
  const cols = ['userId', ...SETTINGS_COLUMNS];
  const placeholders = cols.map((c) => '@' + c).join(', ');
  const values: any = { userId };
  for (const col of SETTINGS_COLUMNS) values[col] = (s as any)[col] ?? '';
  conn.prepare(`INSERT INTO RestaurantSettings (${cols.join(', ')}) VALUES (${placeholders})`).run(values);
}

function rowToCategory(r: any): Category {
  return {
    id: r.id,
    name: r.name,
    nameEn: r.nameEn ?? undefined,
    nameKu: r.nameKu ?? undefined,
    subtitle: r.subtitle ?? '',
    subtitleEn: r.subtitleEn ?? undefined,
    subtitleKu: r.subtitleKu ?? undefined,
    image: r.image ?? '',
    order: Number(r.order) || 0,
    isActive: Boolean(r.isActive),
  };
}

function rowToItem(r: any): MenuItem {
  return {
    id: r.id,
    categoryId: r.categoryId,
    name: r.name,
    nameEn: r.nameEn ?? undefined,
    nameKu: r.nameKu ?? undefined,
    description: r.description ?? undefined,
    descriptionEn: r.descriptionEn ?? undefined,
    descriptionKu: r.descriptionKu ?? undefined,
    price: Number(r.price) || 0,
    currency: r.currency ?? 'TL',
    image: r.image ?? '',
    badge: r.badge ?? null,
    isAvailable: Boolean(r.isAvailable),
    order: Number(r.order) || 0,
  };
}

// =======================================================
// Lisans paketleri
// Limitler yalnızca projede gerçekten olan içerikler üzerinden:
// ürün / kategori / masa. (KDS, stok, reçete, Excel, rapor yok.)
// =======================================================
export type PackageKey = 'trial' | 'monthly' | 'quarterly' | 'semi_annual' | 'annual';
export interface PackageDef {
  name: string;
  days: number;
  maxItems: number | null;
  maxCategories: number | null;
  maxTables: number | null;
}
export const PACKAGES: Record<PackageKey, PackageDef> = {
  trial: { name: 'Deneme', days: 7, maxItems: 10, maxCategories: 5, maxTables: 5 },
  monthly: { name: 'Aylık', days: 30, maxItems: 60, maxCategories: 15, maxTables: 20 },
  quarterly: { name: '3 Aylık', days: 90, maxItems: 150, maxCategories: 30, maxTables: 50 },
  semi_annual: { name: '6 Aylık', days: 180, maxItems: 400, maxCategories: 60, maxTables: 120 },
  annual: { name: 'Yıllık', days: 365, maxItems: null, maxCategories: null, maxTables: null },
};

// Paket bazlı özellik kilitleri — SADECE projede var olan modüller.
export interface PackageFeatures {
  multilang: boolean;       // Çok dilli müşteri QR menüsü (TR/EN/KU)
  branding: boolean;        // Tema & marka / logo özelleştirme
  salon: boolean;           // Salon & masa haritası (durum, birleştirme, taşıma)
  waiter: boolean;          // Garson & hesap çağrısı
  prioritySupport: boolean; // Öncelikli WhatsApp destek
  vipSupport: boolean;      // 7/24 VIP destek
}
const PACKAGE_RANK: Record<PackageKey, number> = { trial: 0, monthly: 1, quarterly: 2, semi_annual: 3, annual: 4 };

export function packageFeatures(pkgKey?: string | null): PackageFeatures {
  const rank = PACKAGE_RANK[(pkgKey as PackageKey)] ?? 0;
  return {
    multilang: rank >= PACKAGE_RANK.quarterly,
    branding: rank >= PACKAGE_RANK.monthly,
    salon: rank >= PACKAGE_RANK.monthly,
    waiter: rank >= PACKAGE_RANK.semi_annual,
    prioritySupport: rank >= PACKAGE_RANK.quarterly,
    vipSupport: rank >= PACKAGE_RANK.annual,
  };
}

export function packageLimits(pkgKey?: string | null) {
  const p = PACKAGES[(pkgKey as PackageKey)] || PACKAGES.trial;
  return { maxItems: p.maxItems, maxCategories: p.maxCategories, maxTables: p.maxTables };
}

// Geçici tam erişim (VIP Demo) tüm özellikleri açar.
export const ALL_FEATURES: PackageFeatures = {
  multilang: true,
  branding: true,
  salon: true,
  waiter: true,
  prioritySupport: true,
  vipSupport: true,
};

export interface TempAccessState {
  active: boolean;
  until: string | null;
  grantedBy: string | null;
  reason: string | null;
  remainingMs: number;
  remainingMinutes: number;
}

export function evaluateTempAccess(inst: any, now: number = Date.now()): TempAccessState {
  const raw = inst?.temp_full_access_until;
  if (!raw) {
    return { active: false, until: null, grantedBy: null, reason: null, remainingMs: 0, remainingMinutes: 0 };
  }
  const ms = Date.parse(String(raw));
  if (!Number.isFinite(ms) || ms <= now) {
    return { active: false, until: null, grantedBy: null, reason: null, remainingMs: 0, remainingMinutes: 0 };
  }
  return {
    active: true,
    until: new Date(ms).toISOString(),
    grantedBy: inst?.temp_full_access_granted_by || null,
    reason: inst?.temp_full_access_reason || null,
    remainingMs: ms - now,
    remainingMinutes: Math.ceil((ms - now) / 60000),
  };
}


function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}
function addDaysStr(base: string, days: number): string {
  const d = new Date(base + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}
function daysBetweenStr(a: string, b: string): number {
  const da = new Date(a + 'T00:00:00').getTime();
  const db2 = new Date(b + 'T00:00:00').getTime();
  return Math.round((db2 - da) / 86400000);
}

export function getInstitutionByUserId(userId: string) {
  return conn.prepare('SELECT * FROM Institutions WHERE user_id = ? LIMIT 1').get(userId) as any | undefined;
}
export function getLatestLicense(institutionId: number) {
  return conn
    .prepare('SELECT * FROM Licenses WHERE institution_id = ? ORDER BY id DESC LIMIT 1')
    .get(institutionId) as any | undefined;
}
export function getActiveLicense(institutionId: number, onDate = todayStr()) {
  // Aynı kuruma ait birden fazla kayıt olsa bile yalnızca tek bir 'active'
  // ve tarih aralığı bugünü kapsayan lisans döner.
  return conn
    .prepare(
      "SELECT * FROM Licenses WHERE institution_id = ? AND status = 'active' AND start_date <= ? AND end_date >= ? ORDER BY end_date DESC, id DESC LIMIT 1"
    )
    .get(institutionId, onDate, onDate) as any | undefined;
}
export function effectiveLicense(institutionId: number) {
  return getActiveLicense(institutionId) || getLatestLicense(institutionId);
}

// Bir kiracının lisans durumu. Kurum kaydı olmayan eski kiracılar kilitlenmez.
export function licenseStatusByUserId(userId: string) {
  const inst = getInstitutionByUserId(userId);
  if (!inst) {
    return {
      hasInstitution: false, institution: null, license: null, active: null,
      expired: false, suspended: false, daysLeft: null as number | null,
      level: 'none' as 'ok' | 'warn' | 'expired' | 'none',
      maxItems: null as number | null, maxCategories: null as number | null, maxTables: null as number | null,
      packageName: null as string | null, packageKey: null as string | null,
      features: packageFeatures(null),
      hasFullAccess: false,
      temp_full_access_until: null as string | null,
      tempFullAccessActive: false,
      tempFullAccess: null as TempAccessState | null,
      tempFullAccessReason: null as string | null,
      tempFullAccessGrantedBy: null as string | null,
      tempFullAccessRemainingMinutes: null as number | null,
    };
  }
  // Önce gerçekten aktif (status='active' + tarih aralığı) lisansı kullan;
  // yoksa en son kaydı (süresi dolmuş olabilir) durum hesabı için değerlendir.
  const activeLic = getActiveLicense(inst.id);
  const lic = activeLic || getLatestLicense(inst.id);
  const suspended = !inst.active;
  // Geçici tam erişim (VIP Demo): süre dolduysa otomatik olarak orijinal plana dönülür.
  const temp = evaluateTempAccess(inst);
  const tempFields = {
    hasFullAccess: temp.active,
    temp_full_access_until: temp.active ? temp.until : null,
    tempFullAccessActive: temp.active,
    tempFullAccess: temp.active ? temp : null,
    tempFullAccessReason: temp.active ? temp.reason : null,
    tempFullAccessGrantedBy: temp.active ? temp.grantedBy : null,
    tempFullAccessRemainingMinutes: temp.active ? temp.remainingMinutes : null,
  };
  if (!lic) {
    const expiredNoLic = temp.active ? false : true;
    return {
      hasInstitution: true, institution: inst, license: null, active: null,
      expired: expiredNoLic, suspended, daysLeft: 0,
      level: (temp.active ? 'ok' : 'expired') as 'ok' | 'warn' | 'expired',
      maxItems: null, maxCategories: null, maxTables: null,
      packageName: null, packageKey: null,
      features: temp.active ? ALL_FEATURES : packageFeatures(null),
      ...tempFields,
    };
  }
  const daysLeft = daysBetweenStr(todayStr(), lic.end_date);
  const expired = temp.active ? false : daysLeft < 0;
  const level: 'ok' | 'warn' | 'expired' = temp.active ? 'ok' : expired ? 'expired' : daysLeft <= 5 ? 'warn' : 'ok';
  const limits = packageLimits(lic.package);
  return {
    hasInstitution: true,
    institution: inst,
    license: lic,
    active: lic,
    expired,
    suspended,
    daysLeft,
    level,
    maxItems: temp.active ? null : lic.max_items != null ? lic.max_items : limits.maxItems,
    maxCategories: temp.active ? null : lic.max_categories != null ? lic.max_categories : limits.maxCategories,
    maxTables: temp.active ? null : (lic as any).max_tables != null ? (lic as any).max_tables : limits.maxTables,
    packageName: PACKAGES[lic.package as PackageKey]?.name || lic.package,
    packageKey: lic.package as string,
    features: temp.active ? ALL_FEATURES : packageFeatures(lic.package),
    ...tempFields,
  };
}

function ensureInstitutionSchema() {
  const userCols = (conn.prepare('PRAGMA table_info(Users)').all() as any[]).map((c) => c.name);
  if (!userCols.includes('email')) conn.exec('ALTER TABLE Users ADD COLUMN email TEXT');
  if (!userCols.includes('institution_id')) conn.exec('ALTER TABLE Users ADD COLUMN institution_id INTEGER');
  if (!userCols.includes('active')) conn.exec('ALTER TABLE Users ADD COLUMN active INTEGER DEFAULT 1');
  if (!userCols.includes('google_id')) conn.exec('ALTER TABLE Users ADD COLUMN google_id TEXT');
  // Mevcut hesaplar doğrulanmış sayılır (DEFAULT 1); yeni kayıtlar açıkça 0 yazar.
  if (!userCols.includes('email_verified')) conn.exec('ALTER TABLE Users ADD COLUMN email_verified INTEGER DEFAULT 1');
  if (!userCols.includes('email_verified_at')) conn.exec('ALTER TABLE Users ADD COLUMN email_verified_at TEXT');
  if (!userCols.includes('totp_secret')) conn.exec('ALTER TABLE Users ADD COLUMN totp_secret TEXT');
  if (!userCols.includes('totp_enabled')) conn.exec('ALTER TABLE Users ADD COLUMN totp_enabled INTEGER DEFAULT 0');
  if (!userCols.includes('must_change_password')) conn.exec('ALTER TABLE Users ADD COLUMN must_change_password INTEGER NOT NULL DEFAULT 0');

  // Sessions: impersonation (süper admin olarak müşteri paneli görüntüleme) kolonları
  const sessionCols = (conn.prepare('PRAGMA table_info(Sessions)').all() as any[]).map((c) => c.name);
  if (!sessionCols.includes('impersonator_admin_id')) conn.exec('ALTER TABLE Sessions ADD COLUMN impersonator_admin_id TEXT');
  if (!sessionCols.includes('impersonator_email')) conn.exec('ALTER TABLE Sessions ADD COLUMN impersonator_email TEXT');
  if (!sessionCols.includes('impersonation_expires_at')) conn.exec('ALTER TABLE Sessions ADD COLUMN impersonation_expires_at TEXT');
  for (const [col, ddl] of [
    ['consent_marketing', 'INTEGER NOT NULL DEFAULT 0'],
    ['consent_at', 'TEXT'],
    ['consent_source', 'TEXT'],
    ['consent_ip', 'TEXT'],
    ['unsubscribe_token', 'TEXT'],
    ['unsubscribed_at', 'TEXT'],
  ] as const) {
    if (!userCols.includes(col)) conn.exec(`ALTER TABLE Users ADD COLUMN ${col} ${ddl}`);
  }

  // Varsayılan platform kurumu (mevcut tek-kiracılı veriyi korur)
  let inst = conn.prepare('SELECT * FROM Institutions WHERE user_id = ?').get('admin-1') as any;
  if (!inst) {
    const info = conn
      .prepare("INSERT INTO Institutions (name, code, email, user_id, active) VALUES (?, ?, ?, ?, 1)")
      .run('Polimersoft', 'PO-0001', 'admin@polimersoft.com', 'admin-1');
    const instId = Number(info.lastInsertRowid);
    const p = PACKAGES.annual;
    conn
      .prepare(
        'INSERT INTO Licenses (institution_id, package, start_date, end_date, max_items, max_categories, max_tables) VALUES (?, ?, ?, ?, ?, ?, ?)'
      )
      .run(instId, 'annual', todayStr(), addDaysStr(todayStr(), p.days), p.maxItems, p.maxCategories, p.maxTables);
    conn.prepare("UPDATE Users SET institution_id = ?, email = COALESCE(email, 'admin@polimersoft.com') WHERE id = 'admin-1'").run(instId);
    inst = conn.prepare('SELECT * FROM Institutions WHERE id = ?').get(instId);
  }

  // Mevcut platform sahibi süper admin
  conn.prepare("UPDATE Users SET role = 'superadmin' WHERE id = 'admin-1'").run();
  // Sahipsiz kullanıcıları varsayılan kuruma bağla
  conn.prepare("UPDATE Users SET institution_id = ? WHERE institution_id IS NULL").run(inst.id);

  // Platform sahibinin ayar adı eski demo adıysa kurum adına çek
  try {
    conn
      .prepare(
        "UPDATE RestaurantSettings SET name = ? WHERE userId = 'admin-1' AND (name IS NULL OR name = '' OR name = 'Polimersoft')"
      )
      .run(inst.name);
  } catch { /* yoksay */ }

  // Tables: salon/bölüm, doluluk durumu ve masa birleştirme kolonları
  const tableCols = (conn.prepare('PRAGMA table_info(Tables)').all() as any[]).map((c) => c.name);
  if (!tableCols.includes('section')) conn.exec("ALTER TABLE Tables ADD COLUMN section TEXT DEFAULT 'Salon'");
  if (!tableCols.includes('status')) conn.exec("ALTER TABLE Tables ADD COLUMN status TEXT DEFAULT 'empty'");
  if (!tableCols.includes('group_id')) conn.exec('ALTER TABLE Tables ADD COLUMN group_id TEXT');

  // Institutions: geçici tam erişim (VIP Demo) override kolonları
  const instCols = (conn.prepare('PRAGMA table_info(Institutions)').all() as any[]).map((c) => c.name);
  for (const [col, ddl] of [
    ['temp_full_access_until', 'TEXT'],
    ['temp_full_access_granted_by', 'TEXT'],
    ['temp_full_access_reason', 'TEXT'],
  ] as const) {
    if (!instCols.includes(col)) conn.exec(`ALTER TABLE Institutions ADD COLUMN ${col} ${ddl}`);
  }

  // Süper admin denetim kayıtları (geçici erişim açma/kapatma dâhil)
  conn.exec(`
    CREATE TABLE IF NOT EXISTS AdminAuditLogs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      actor_id TEXT,
      actor_email TEXT,
      target_id TEXT,
      action TEXT NOT NULL,
      details TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_admin_audit_created ON AdminAuditLogs(created_at);
    CREATE INDEX IF NOT EXISTS idx_admin_audit_target ON AdminAuditLogs(target_id);
  `);

  // Licenses: status kolonu + tek aktif lisans normalizasyonu
  const licCols = (conn.prepare('PRAGMA table_info(Licenses)').all() as any[]).map((c) => c.name);
  if (!licCols.includes('status')) conn.exec("ALTER TABLE Licenses ADD COLUMN status TEXT NOT NULL DEFAULT 'active'");
  if (!licCols.includes('max_tables')) conn.exec('ALTER TABLE Licenses ADD COLUMN max_tables INTEGER');
  // Eski kayıtlarda max_tables boşsa paket tanımından doldur
  try {
    const missing = conn.prepare('SELECT id, package FROM Licenses WHERE max_tables IS NULL').all() as any[];
    for (const r of missing) {
      const lim = packageLimits(r.package);
      conn.prepare('UPDATE Licenses SET max_tables = ? WHERE id = ?').run(lim.maxTables, r.id);
    }
  } catch { /* yoksay */ }
  // Bilinen paketlerin limitlerini güncel (gerçekçi) tanımla senkronize et.
  // 'custom' paketlere dokunulmaz.
  try {
    for (const key of Object.keys(PACKAGES) as PackageKey[]) {
      const p = PACKAGES[key];
      conn.prepare('UPDATE Licenses SET max_items = ?, max_categories = ?, max_tables = ? WHERE package = ?')
        .run(p.maxItems, p.maxCategories, p.maxTables, key);
    }
  } catch { /* yoksay */ }
  // status/max_tables kolonları eklendikten SONRA index oluştur (sıralama kritik).
  try {
    conn.exec('CREATE INDEX IF NOT EXISTS idx_licenses_active ON Licenses (institution_id, status, start_date, end_date)');
  } catch { /* yoksay */ }
  normalizeLicenses();
}

// Aynı kurumda aynı anda yalnızca tek 'active' lisans kalmasını garanti eder.
// Süresi geçmiş aktifleri 'expired', çakışan diğer aktifleri 'superseded' yapar.
function normalizeLicenses() {
  const today = todayStr();
  try {
    const insts = conn.prepare('SELECT DISTINCT institution_id FROM Licenses').all() as any[];
    const tx = conn.transaction(() => {
      for (const row of insts) {
        const id = row.institution_id;
        conn.prepare("UPDATE Licenses SET status = 'expired' WHERE institution_id = ? AND status = 'active' AND end_date < ?").run(id, today);
        const actives = conn.prepare(
          "SELECT id FROM Licenses WHERE institution_id = ? AND status = 'active' AND start_date <= ? AND end_date >= ? ORDER BY end_date DESC, id DESC"
        ).all(id, today, today) as any[];
        for (let i = 1; i < actives.length; i++) {
          conn.prepare("UPDATE Licenses SET status = 'superseded' WHERE id = ?").run(actives[i].id);
        }
      }
    });
    tx();
  } catch (_) { /* yoksay */ }
}

function seedDatabase() {
  const settingsCount = (conn.prepare('SELECT COUNT(*) as c FROM RestaurantSettings').get() as any).c;
  if (settingsCount === 0) {
    const s: any = { ...initialSettings };
    const cols = ['userId', ...SETTINGS_COLUMNS];
    const placeholders = cols.map((c) => '@' + c).join(', ');
    const values: any = { userId: 'admin-1', adminPin: '' };
    for (const col of SETTINGS_COLUMNS) values[col] = s[col] ?? '';
    values.adminPin = '';
    conn.prepare(`INSERT INTO RestaurantSettings (${cols.join(', ')}) VALUES (${placeholders})`).run(values);
  }

  const usersCount = (conn.prepare('SELECT COUNT(*) as c FROM Users').get() as any).c;
  if (usersCount === 0) {
    let initialPin = String(process.env.ADMIN_PIN || '').trim();
    if (!initialPin) {
      initialPin = String(crypto.randomInt(10000000, 99999999));
      console.warn(`[SQLite] ADMIN_PIN tanımlı değil, rastgele ilk yönetici PIN'i üretildi: ${initialPin}`);
    }
    conn.prepare('INSERT INTO Users (id, username, pin, role) VALUES (?, ?, ?, ?)').run(
      'admin-1',
      'admin',
      hashPassword(initialPin),
      'superadmin'
    );
  }

  const catCount = (conn.prepare('SELECT COUNT(*) as c FROM Categories').get() as any).c;
  if (catCount === 0) {
    const stmt = conn.prepare(`
      INSERT OR IGNORE INTO Categories
      (userId, id, name, nameEn, nameKu, subtitle, subtitleEn, subtitleKu, image, "order", isActive)
      VALUES (@userId, @id, @name, @nameEn, @nameKu, @subtitle, @subtitleEn, @subtitleKu, @image, @order, @isActive)
    `);
    const tx = conn.transaction((list: Category[]) => {
      for (const c of list) {
        stmt.run({
          userId: 'admin-1',
          id: c.id,
          name: c.name,
          nameEn: c.nameEn ?? '',
          nameKu: c.nameKu ?? '',
          subtitle: c.subtitle ?? '',
          subtitleEn: c.subtitleEn ?? '',
          subtitleKu: c.subtitleKu ?? '',
          image: c.image ?? '',
          order: c.order ?? 0,
          isActive: c.isActive ? 1 : 0,
        });
      }
    });
    tx(initialCategories);
  }

  const itemCount = (conn.prepare('SELECT COUNT(*) as c FROM MenuItems').get() as any).c;
  if (itemCount === 0) {
    const stmt = conn.prepare(`
      INSERT OR IGNORE INTO MenuItems
      (userId, id, categoryId, name, nameEn, nameKu, description, descriptionEn, descriptionKu, price, currency, image, badge, isAvailable, "order")
      VALUES (@userId, @id, @categoryId, @name, @nameEn, @nameKu, @description, @descriptionEn, @descriptionKu, @price, @currency, @image, @badge, @isAvailable, @order)
    `);
    const tx = conn.transaction((list: MenuItem[]) => {
      for (const i of list) {
        stmt.run({
          userId: 'admin-1',
          id: i.id,
          categoryId: i.categoryId,
          name: i.name,
          nameEn: i.nameEn ?? '',
          nameKu: i.nameKu ?? '',
          description: i.description ?? '',
          descriptionEn: i.descriptionEn ?? '',
          descriptionKu: i.descriptionKu ?? '',
          price: i.price ?? 0,
          currency: i.currency ?? 'TL',
          image: i.image ?? '',
          badge: i.badge ?? null,
          isAvailable: i.isAvailable ? 1 : 0,
          order: i.order ?? 0,
        });
      }
    });
    tx(initialItems);
  }

  const tableCount = (conn.prepare('SELECT COUNT(*) as c FROM Tables').get() as any).c;
  if (tableCount === 0) {
    const names = ['Masa 1', 'Masa 2', 'Masa 3', 'Masa 4', 'Masa 5', 'Masa 6', 'Masa 7', 'Masa 8', 'Teras 1', 'Bahçe 1'];
    const stmt = conn.prepare('INSERT OR IGNORE INTO Tables (userId, id, number, name) VALUES (?, ?, ?, ?)');
    const tx = conn.transaction(() => {
      names.forEach((name, idx) => stmt.run('admin-1', String(idx + 1), idx + 1, name));
    });
    tx();
  }
}

export function saveContactMessage(data: { name?: string; message: string; restaurant?: string; marketing?: boolean; ip?: string | null }) {
  conn
    .prepare(
      'INSERT INTO contact_messages (name, message, restaurant, consent_marketing, consent_at, consent_source, consent_ip, unsubscribe_token) VALUES (?,?,?,?,?,?,?,?)'
    )
    .run(
      String(data.name || '').slice(0, 120),
      String(data.message || '').slice(0, 4000),
      String(data.restaurant || '').slice(0, 160),
      data.marketing ? 1 : 0,
      new Date().toISOString(),
      'website_contact_form',
      data.ip || null,
      crypto.randomBytes(16).toString('hex')
    );
}

export function logAudit(action: string, detail: string, ip?: string | null, actor?: string | null, tenantId?: number | null): void {
  try {
    conn
      .prepare('INSERT INTO audit_logs (tenant_id, actor, action, detail, ip, created_at) VALUES (?,?,?,?,?,?)')
      .run(tenantId ?? null, actor || null, action, String(detail || '').slice(0, 800), ip || null, new Date().toISOString());
  } catch {
    /* log yazımı işlemi engellemez */
  }
}

export function logAdminAudit(entry: {
  actorId?: string | null;
  actorEmail?: string | null;
  targetId?: string | number | null;
  action: string;
  details?: any;
}): void {
  try {
    const details = typeof entry.details === 'string' ? entry.details : JSON.stringify(entry.details ?? {});
    conn
      .prepare('INSERT INTO AdminAuditLogs (actor_id, actor_email, target_id, action, details, created_at) VALUES (?,?,?,?,?,?)')
      .run(
        entry.actorId ? String(entry.actorId) : null,
        entry.actorEmail ? String(entry.actorEmail) : null,
        entry.targetId != null ? String(entry.targetId) : null,
        entry.action,
        String(details).slice(0, 4000),
        new Date().toISOString()
      );
  } catch {
    /* denetim kaydı işlemi engellemez */
  }
}

export function unsubscribeByToken(token: string): boolean {
  if (!/^[a-f0-9]{32}$/.test(token)) return false;
  const now = new Date().toISOString();
  const u = conn.prepare('UPDATE Users SET consent_marketing = 0, unsubscribed_at = ? WHERE unsubscribe_token = ?').run(now, token);
  const c = conn.prepare('UPDATE contact_messages SET consent_marketing = 0, unsubscribed_at = ? WHERE unsubscribe_token = ?').run(now, token);
  return u.changes > 0 || c.changes > 0;
}

export async function initDatabase(): Promise<boolean> {
  try {
    conn.exec(DDL_SCHEMA_SQL);
    seedDatabase();
    ensureInstitutionSchema();
    // Eski sürümlerden kalan düz metin PIN'leri ve ayarlardaki açık adminPin'i temizle
    try {
      const plainUsers = conn.prepare('SELECT id, pin FROM Users').all() as any[];
      for (const u of plainUsers) {
        if (u.pin && !isHashed(String(u.pin))) {
          conn.prepare('UPDATE Users SET pin = ? WHERE id = ?').run(hashPassword(String(u.pin)), u.id);
        }
      }
      conn.prepare("UPDATE RestaurantSettings SET adminPin = '' WHERE adminPin IS NOT NULL AND adminPin != ''").run();
    } catch { /* yoksay */ }
    isReady = true;
    lastDbError = null;
    console.log(`[SQLite] Hazır: ${DB_PATH}`);
    return true;
  } catch (err: any) {
    isReady = false;
    lastDbError = err.message || String(err);
    console.error('[SQLite] Başlatma hatası:', lastDbError);
    return false;
  }
}

export const db = {
  async getDbStatus(): Promise<DbStatus> {
    const cfg = getDbConfig();
    const start = Date.now();
    try {
      const tables = (conn
        .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
        .all() as any[]).map((r) => r.name);
      const totalCategories = (conn.prepare('SELECT COUNT(*) as c FROM Categories').get() as any).c;
      const totalItems = (conn.prepare('SELECT COUNT(*) as c FROM MenuItems').get() as any).c;
      return {
        connected: true,
        type: 'sqlite',
        server: cfg.path,
        database: cfg.file,
        user: 'local',
        latencyMs: Date.now() - start,
        tablesFound: tables,
        totalCategories,
        totalItems,
      };
    } catch (err: any) {
      lastDbError = err.message;
      return {
        connected: false,
        type: 'sqlite',
        server: cfg.path,
        database: cfg.file,
        user: 'local',
        error: lastDbError,
      };
    }
  },

  async getSettings(userId: string = 'admin-1'): Promise<RestaurantSettings> {
    const row = conn
      .prepare('SELECT * FROM RestaurantSettings WHERE userId = ? ORDER BY id DESC LIMIT 1')
      .get(userId);
    if (row) return rowToSettings(row);
    // Kayıt yoksa: SİDEM varsayılanı DEĞİL, kurum adıyla boş ayarlar döndür
    const inst = getInstitutionByUserId(userId);
    return blankSettings(inst?.name || '');
  },

  async updateSettings(settings: Partial<RestaurantSettings>, userId: string = 'admin-1'): Promise<RestaurantSettings> {
    const current = await db.getSettings(userId);
    const merged: any = { ...current, ...settings };
    const existing = conn
      .prepare('SELECT id FROM RestaurantSettings WHERE userId = ? ORDER BY id DESC LIMIT 1')
      .get(userId) as any;

    if (existing) {
      const setClause = SETTINGS_COLUMNS.map((c) => `${c} = @${c}`).join(', ');
      const values: any = { id: existing.id };
      for (const col of SETTINGS_COLUMNS) values[col] = merged[col] ?? '';
      conn.prepare(`UPDATE RestaurantSettings SET ${setClause}, updatedAt = datetime('now') WHERE id = @id`).run(values);
    } else {
      const cols = ['userId', ...SETTINGS_COLUMNS];
      const placeholders = cols.map((c) => '@' + c).join(', ');
      const values: any = { userId };
      for (const col of SETTINGS_COLUMNS) values[col] = merged[col] ?? '';
      conn.prepare(`INSERT INTO RestaurantSettings (${cols.join(', ')}) VALUES (${placeholders})`).run(values);
    }
    return merged as RestaurantSettings;
  },

  // Paket limit kontrolü için içerik sayımı
  countContent(userId: string = 'admin-1') {
    const items = (conn.prepare('SELECT COUNT(*) c FROM MenuItems WHERE userId = ?').get(userId) as any).c;
    const categories = (conn.prepare('SELECT COUNT(*) c FROM Categories WHERE userId = ?').get(userId) as any).c;
    const tables = (conn.prepare('SELECT COUNT(*) c FROM Tables WHERE userId = ?').get(userId) as any).c;
    return { items, categories, tables };
  },

  async getCategories(userId: string = 'admin-1'): Promise<Category[]> {    const rows = conn
      .prepare('SELECT * FROM Categories WHERE userId = ? ORDER BY "order" ASC')
      .all(userId) as any[];
    return rows.map(rowToCategory);
  },

  async saveCategory(cat: Category, userId: string = 'admin-1'): Promise<Category> {
    conn.prepare(`
      INSERT INTO Categories
      (userId, id, name, nameEn, nameKu, subtitle, subtitleEn, subtitleKu, image, "order", isActive)
      VALUES (@userId, @id, @name, @nameEn, @nameKu, @subtitle, @subtitleEn, @subtitleKu, @image, @order, @isActive)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name, nameEn = excluded.nameEn, nameKu = excluded.nameKu,
        subtitle = excluded.subtitle, subtitleEn = excluded.subtitleEn, subtitleKu = excluded.subtitleKu,
        image = excluded.image, "order" = excluded."order", isActive = excluded.isActive
    `).run({
      userId,
      id: cat.id,
      name: cat.name,
      nameEn: cat.nameEn ?? '',
      nameKu: cat.nameKu ?? '',
      subtitle: cat.subtitle ?? '',
      subtitleEn: cat.subtitleEn ?? '',
      subtitleKu: cat.subtitleKu ?? '',
      image: cat.image ?? '',
      order: cat.order ?? 0,
      isActive: cat.isActive ? 1 : 0,
    });
    return cat;
  },

  async deleteCategory(id: string, userId: string = 'admin-1'): Promise<boolean> {
    const tx = conn.transaction(() => {
      conn.prepare('DELETE FROM Categories WHERE id = ? AND userId = ?').run(id, userId);
      conn.prepare('DELETE FROM MenuItems WHERE categoryId = ? AND userId = ?').run(id, userId);
    });
    tx();
    return true;
  },

  async getItems(userId: string = 'admin-1'): Promise<MenuItem[]> {
    const rows = conn
      .prepare('SELECT * FROM MenuItems WHERE userId = ? ORDER BY "order" ASC')
      .all(userId) as any[];
    return rows.map(rowToItem);
  },

  async saveItem(item: MenuItem, userId: string = 'admin-1'): Promise<MenuItem> {
    conn.prepare(`
      INSERT INTO MenuItems
      (userId, id, categoryId, name, nameEn, nameKu, description, descriptionEn, descriptionKu, price, currency, image, badge, isAvailable, "order")
      VALUES (@userId, @id, @categoryId, @name, @nameEn, @nameKu, @description, @descriptionEn, @descriptionKu, @price, @currency, @image, @badge, @isAvailable, @order)
      ON CONFLICT(id) DO UPDATE SET
        categoryId = excluded.categoryId, name = excluded.name, nameEn = excluded.nameEn,
        nameKu = excluded.nameKu, description = excluded.description, descriptionEn = excluded.descriptionEn,
        descriptionKu = excluded.descriptionKu, price = excluded.price, currency = excluded.currency,
        image = excluded.image, badge = excluded.badge, isAvailable = excluded.isAvailable, "order" = excluded."order"
    `).run({
      userId,
      id: item.id,
      categoryId: item.categoryId,
      name: item.name,
      nameEn: item.nameEn ?? '',
      nameKu: item.nameKu ?? '',
      description: item.description ?? '',
      descriptionEn: item.descriptionEn ?? '',
      descriptionKu: item.descriptionKu ?? '',
      price: item.price ?? 0,
      currency: item.currency ?? 'TL',
      image: item.image ?? '',
      badge: item.badge ?? null,
      isAvailable: item.isAvailable ? 1 : 0,
      order: item.order ?? 0,
    });
    return item;
  },

  async updateItemPrice(id: string, price: number, userId: string = 'admin-1'): Promise<boolean> {
    conn.prepare('UPDATE MenuItems SET price = ? WHERE id = ? AND userId = ?').run(Number(price), id, userId);
    return true;
  },

  async deleteItem(id: string, userId: string = 'admin-1'): Promise<boolean> {
    conn.prepare('DELETE FROM MenuItems WHERE id = ? AND userId = ?').run(id, userId);
    return true;
  },

  async getTables(userId: string = 'admin-1'): Promise<TableItem[]> {
    const rows = conn
      .prepare('SELECT id, number, name, section, status, group_id FROM Tables WHERE userId = ? ORDER BY number ASC')
      .all(userId) as any[];
    return rows.map((r) => ({
      id: r.id,
      number: Number(r.number),
      name: r.name,
      section: r.section || 'Salon',
      status: (r.status === 'occupied' || r.status === 'bill') ? r.status : 'empty',
      groupId: r.group_id || null,
    }));
  },

  async addTable(table: TableItem, userId: string = 'admin-1'): Promise<TableItem> {
    const section = String(table.section || 'Salon').slice(0, 60);
    const status = ['empty', 'occupied', 'bill'].includes(String(table.status)) ? String(table.status) : 'empty';
    conn.prepare(`
      INSERT INTO Tables (userId, id, number, name, section, status, group_id)
      VALUES (@userId, @id, @number, @name, @section, @status, @group_id)
      ON CONFLICT(id) DO UPDATE SET number = excluded.number, name = excluded.name,
        section = excluded.section, status = excluded.status, group_id = excluded.group_id
    `).run({
      userId,
      id: table.id,
      number: table.number,
      name: table.name,
      section,
      status,
      group_id: table.groupId || null,
    });
    return { ...table, section, status: status as any, groupId: table.groupId || null };
  },

  async updateTable(id: string, patch: Partial<TableItem>, userId: string = 'admin-1'): Promise<boolean> {
    const current = conn.prepare('SELECT * FROM Tables WHERE id = ? AND userId = ?').get(id, userId) as any;
    if (!current) return false;
    const name = patch.name !== undefined ? String(patch.name).slice(0, 80) : current.name;
    const number = patch.number !== undefined ? Number(patch.number) || current.number : current.number;
    const section = patch.section !== undefined ? String(patch.section).slice(0, 60) : (current.section || 'Salon');
    const status = patch.status !== undefined && ['empty', 'occupied', 'bill'].includes(String(patch.status))
      ? String(patch.status)
      : (current.status || 'empty');
    const groupId = patch.groupId !== undefined ? (patch.groupId || null) : (current.group_id || null);
    conn.prepare('UPDATE Tables SET name = ?, number = ?, section = ?, status = ?, group_id = ? WHERE id = ? AND userId = ?')
      .run(name, number, section, status, groupId, id, userId);
    return true;
  },

  async setTableStatus(id: string, status: string, userId: string = 'admin-1'): Promise<boolean> {
    const st = ['empty', 'occupied', 'bill'].includes(String(status)) ? String(status) : 'empty';
    const info = conn.prepare('UPDATE Tables SET status = ? WHERE id = ? AND userId = ?').run(st, id, userId);
    return info.changes > 0;
  },

  async mergeTables(ids: string[], userId: string = 'admin-1'): Promise<string | null> {
    const clean = Array.from(new Set((ids || []).map(String).filter(Boolean)));
    if (clean.length < 2) throw new Error('Birleştirmek için en az 2 masa seçin');
    const placeholders = clean.map(() => '?').join(',');
    const rows = conn.prepare(`SELECT id FROM Tables WHERE userId = ? AND id IN (${placeholders})`).all(userId, ...clean) as any[];
    if (rows.length !== clean.length) throw new Error('Bazı masalar bulunamadı');
    const groupId = 'g_' + crypto.randomBytes(4).toString('hex');
    conn.prepare(`UPDATE Tables SET group_id = ? WHERE userId = ? AND id IN (${placeholders})`).run(groupId, userId, ...clean);
    return groupId;
  },

  async unmergeTable(id: string, userId: string = 'admin-1'): Promise<boolean> {
    const row = conn.prepare('SELECT group_id FROM Tables WHERE id = ? AND userId = ?').get(id, userId) as any;
    if (!row || !row.group_id) return false;
    conn.prepare('UPDATE Tables SET group_id = NULL WHERE userId = ? AND group_id = ?').run(userId, row.group_id);
    return true;
  },

  async deleteTable(id: string, userId: string = 'admin-1'): Promise<boolean> {
    conn.prepare('DELETE FROM Tables WHERE id = ? AND userId = ?').run(id, userId);
    return true;
  },

  async createWaiterCall(tableNumber: string, type: 'waiter' | 'bill', userId: string = 'admin-1'): Promise<WaiterCall> {
    const call: WaiterCall = {
      id: `call-${Date.now()}`,
      tableNumber,
      type,
      timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
      status: 'pending',
    };
    conn.prepare(`
      INSERT INTO WaiterCalls (userId, id, tableNumber, type, timestamp, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(userId, call.id, call.tableNumber, call.type, call.timestamp, call.status);
    return call;
  },

  async getWaiterCalls(userId: string = 'admin-1'): Promise<WaiterCall[]> {
    const rows = conn
      .prepare('SELECT * FROM WaiterCalls WHERE userId = ? ORDER BY rowid DESC')
      .all(userId) as any[];
    return rows.map((r) => ({
      id: r.id,
      tableNumber: r.tableNumber,
      type: r.type,
      timestamp: r.timestamp,
      status: r.status,
    }));
  },

  async completeWaiterCall(id: string, userId: string = 'admin-1'): Promise<boolean> {
    const info = conn
      .prepare("UPDATE WaiterCalls SET status = 'completed' WHERE id = ? AND userId = ?")
      .run(id, userId);
    return info.changes > 0;
  },

  async authenticate(username: string, pin: string) {
    const uname = String(username ?? '').trim();
    if (!uname) return null;
    const u = conn
      .prepare('SELECT * FROM Users WHERE username = ? AND COALESCE(active,1) = 1 LIMIT 1')
      .get(uname) as any;
    if (!u) return null;
    if (!verifyPassword(String(pin ?? ''), String(u.pin ?? ''))) return null;
    // Eski düz metin parolayı otomatik yükselt
    if (!isHashed(String(u.pin ?? ''))) {
      try { conn.prepare('UPDATE Users SET pin = ? WHERE id = ?').run(hashPassword(String(pin)), u.id); } catch { /* yoksay */ }
    }
    return {
      id: u.id,
      username: u.username,
      role: u.role,
      email: u.email ?? null,
      emailVerified: Number(u.email_verified ?? 1) === 1,
      institutionId: u.institution_id ?? null,
      totpEnabled: Number(u.totp_enabled ?? 0) === 1,
      mustChangePassword: Number(u.must_change_password ?? 0) === 1,
    };
  },

  // ---- Hesap & güvenlik ----
  getSecurityInfo(userId: string) {
    const u = conn.prepare('SELECT id, username, role, email, totp_enabled, must_change_password FROM Users WHERE id = ?').get(userId) as any;
    if (!u) return null;
    return {
      id: u.id,
      username: u.username,
      role: u.role,
      email: u.email ?? null,
      totpEnabled: Number(u.totp_enabled ?? 0) === 1,
      mustChangePassword: Number(u.must_change_password ?? 0) === 1,
    };
  },
  getTotpSecret(userId: string): string | null {
    const u = conn.prepare('SELECT totp_secret, totp_enabled FROM Users WHERE id = ?').get(userId) as any;
    if (!u || Number(u.totp_enabled ?? 0) !== 1) return null;
    return u.totp_secret || null;
  },
  getPendingTotpSecret(userId: string): string | null {
    const u = conn.prepare('SELECT totp_secret, totp_enabled FROM Users WHERE id = ?').get(userId) as any;
    if (!u) return null;
    return u.totp_secret || null;
  },
  setTotpSecret(userId: string, secret: string) {
    conn.prepare('UPDATE Users SET totp_secret = ?, totp_enabled = 0 WHERE id = ?').run(secret, userId);
  },
  enableTotp(userId: string) {
    const info = conn.prepare('UPDATE Users SET totp_enabled = 1 WHERE id = ? AND totp_secret IS NOT NULL').run(userId);
    return info.changes > 0;
  },
  disableTotp(userId: string) {
    conn.prepare('UPDATE Users SET totp_enabled = 0, totp_secret = NULL WHERE id = ?').run(userId);
  },
  getPasswordHash(userId: string): string | null {
    const u = conn.prepare('SELECT pin FROM Users WHERE id = ?').get(userId) as any;
    return u ? String(u.pin ?? '') : null;
  },
  updatePassword(userId: string, newPin: string) {
    conn.prepare('UPDATE Users SET pin = ?, must_change_password = 0 WHERE id = ?').run(hashPassword(String(newPin)), userId);
    // Parola değişince tüm oturumları (mevcut hariç) değil, tümünü düşür güvenlik için
    conn.prepare('DELETE FROM Sessions WHERE user_id = ?').run(userId);
  },
  // Zorunlu şifre değiştirme / ilk giriş akışı: mevcut oturum token'ı korunur, diğerleri düşürülür.
  changePassword(userId: string, newPassword: string, keepToken?: string | null) {
    const tx = conn.transaction(() => {
      const info = conn
        .prepare('UPDATE Users SET pin = ?, must_change_password = 0 WHERE id = ?')
        .run(hashPassword(String(newPassword)), userId);
      if (info.changes === 0) throw new Error('Kullanıcı bulunamadı');
      if (keepToken) conn.prepare('DELETE FROM Sessions WHERE user_id = ? AND token != ?').run(userId, keepToken);
      else conn.prepare('DELETE FROM Sessions WHERE user_id = ?').run(userId);
    });
    tx();
    return true;
  },
  // Süper admin şifre sıfırlama: yeni hash yazar, zorunlu değiştirme bayrağını ayarlar, tüm oturumları düşürür.
  resetUserPassword(userId: string, newPassword: string, mustChangePassword: boolean) {
    const tx = conn.transaction(() => {
      const info = conn
        .prepare('UPDATE Users SET pin = ?, must_change_password = ? WHERE id = ?')
        .run(hashPassword(String(newPassword)), mustChangePassword ? 1 : 0, userId);
      if (info.changes === 0) throw new Error('Kullanıcı bulunamadı');
      conn.prepare('DELETE FROM Sessions WHERE user_id = ?').run(userId);
    });
    tx();
    return true;
  },
  updateUsername(userId: string, newUsername: string) {
    const uname = String(newUsername).trim();
    const exists = conn.prepare('SELECT 1 FROM Users WHERE LOWER(username) = LOWER(?) AND id != ?').get(uname, userId);
    if (exists) throw new Error('Bu kullanıcı adı zaten kullanımda');
    conn.prepare('UPDATE Users SET username = ? WHERE id = ?').run(uname, userId);
    return uname;
  },

  getUserById(id: string) {
    const u = conn.prepare('SELECT * FROM Users WHERE id = ?').get(id) as any;
    if (!u) return null;
    return {
      id: u.id,
      username: u.username,
      role: u.role,
      email: u.email ?? null,
      emailVerified: Number(u.email_verified ?? 1) === 1,
      institutionId: u.institution_id ?? null,
      active: Number(u.active ?? 1) === 1,
      totpEnabled: Number(u.totp_enabled ?? 0) === 1,
      mustChangePassword: Number(u.must_change_password ?? 0) === 1,
    };
  },

  getLicenseStatus(userId: string) {
    return licenseStatusByUserId(userId);
  },

  getPrimarySuperAdmin() {
    return conn
      .prepare("SELECT id, username, role FROM Users WHERE role IN ('superadmin','super_admin') ORDER BY CASE WHEN id = 'admin-1' THEN 0 ELSE 1 END, id LIMIT 1")
      .get() as { id: string; username: string; role: string } | undefined;
  },

  // ---- Oturum (süper admin API'leri için) ----
  createSession(userId: string): string {
    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 7 * 86400000).toISOString();
    conn.prepare('INSERT INTO Sessions (token, user_id, expires_at) VALUES (?, ?, ?)').run(token, userId, expires);
    return token;
  },
  // Impersonation oturumu: hedef kullanıcı adına 60 dk geçerli, aktör süper admin bilgisiyle.
  createImpersonationSession(opts: { targetUserId: string; adminId: string; adminEmail: string; minutes?: number }) {
    const token = crypto.randomBytes(32).toString('hex');
    const minutes = Math.max(1, Math.min(24 * 60, Number(opts.minutes) || 60));
    const expiresAt = new Date(Date.now() + minutes * 60000).toISOString();
    conn
      .prepare(
        'INSERT INTO Sessions (token, user_id, expires_at, impersonator_admin_id, impersonator_email, impersonation_expires_at) VALUES (?, ?, ?, ?, ?, ?)'
      )
      .run(token, opts.targetUserId, expiresAt, opts.adminId, opts.adminEmail, expiresAt);
    return { token, expiresAt };
  },
  getSession(token: string): any | null {
    const s = conn.prepare('SELECT * FROM Sessions WHERE token = ?').get(token) as any;
    return s || null;
  },
  getSessionUser(token: string): any | null {
    const s = conn.prepare('SELECT * FROM Sessions WHERE token = ?').get(token) as any;
    if (!s) return null;
    const expMs = s.expires_at ? Date.parse(String(s.expires_at)) : NaN;
    if (!Number.isFinite(expMs) || expMs <= Date.now()) {
      try { conn.prepare('DELETE FROM Sessions WHERE token = ?').run(token); } catch { /* yoksay */ }
      return null;
    }
    const hasImp = !!s.impersonator_admin_id && !!s.impersonation_expires_at;
    let impAdmin: any = null;
    if (hasImp) {
      // Impersonation süresi geçmişse oturumu geçersiz say ve sil
      const impMs = Date.parse(String(s.impersonation_expires_at));
      if (!Number.isFinite(impMs) || impMs <= Date.now()) {
        try { conn.prepare('DELETE FROM Sessions WHERE token = ?').run(token); } catch { /* yoksay */ }
        return null;
      }
      impAdmin = conn.prepare('SELECT id, username, role, email, active FROM Users WHERE id = ?').get(s.impersonator_admin_id) as any;
      const role = String(impAdmin?.role || '').trim();
      if (!impAdmin || Number(impAdmin.active ?? 1) !== 1 || (role !== 'superadmin' && role !== 'super_admin')) {
        try { conn.prepare('DELETE FROM Sessions WHERE token = ?').run(token); } catch { /* yoksay */ }
        return null;
      }
    }
    const u = conn.prepare('SELECT * FROM Users WHERE id = ? AND COALESCE(active,1) = 1').get(s.user_id) as any;
    if (!u) return null;
    let impersonation: any = null;
    if (hasImp) {
      const byUser = conn.prepare('SELECT email FROM Institutions WHERE user_id = ? LIMIT 1').get(u.id) as any;
      const inst = byUser || (u.institution_id != null ? (conn.prepare('SELECT email FROM Institutions WHERE id = ?').get(u.institution_id) as any) : null);
      impersonation = {
        adminId: String(s.impersonator_admin_id),
        adminEmail: s.impersonator_email || impAdmin?.email || impAdmin?.username || null,
        targetName: u.username,
        targetEmail: u.email || inst?.email || null,
        expiresAt: s.impersonation_expires_at,
      };
    }
    return {
      ...u,
      // Impersonation sırasında hedefin zorunlu şifre değiştirme ekranı süper admini engellemez.
      mustChangePassword: hasImp ? false : Number(u.must_change_password ?? 0) === 1,
      impersonation,
    };
  },
  deleteSession(token: string) {
    conn.prepare('DELETE FROM Sessions WHERE token = ?').run(token);
  },
  // Süper admin araçları için hedef kullanıcı + kurum iletişim bilgisi
  getUserContact(userId: string) {
    const u = conn.prepare('SELECT * FROM Users WHERE id = ?').get(String(userId)) as any;
    if (!u) return null;
    let inst = conn.prepare('SELECT * FROM Institutions WHERE user_id = ? LIMIT 1').get(u.id) as any;
    if (!inst && u.institution_id != null) {
      inst = conn.prepare('SELECT * FROM Institutions WHERE id = ?').get(u.institution_id) as any;
    }
    return {
      id: u.id,
      username: u.username,
      role: u.role,
      email: u.email ?? null,
      active: Number(u.active ?? 1) === 1,
      mustChangePassword: Number(u.must_change_password ?? 0) === 1,
      institutionId: u.institution_id ?? inst?.id ?? null,
      institutionName: inst?.name ?? null,
      phone: inst?.phone ?? null,
      resolvedEmail: u.email || inst?.email || null,
    };
  },

  // ---- Yeni kurum kaydı (e-posta doğrulanınca 7 gün trial) ----
  register(data: { institutionName: string; name: string; email: string; username: string; pin: string; marketing?: boolean; consentIp?: string | null }) {
    const email = String(data.email || '').trim().toLowerCase();
    const username = String(data.username || '').trim();
    if (!data.institutionName || !data.name || !email || !username || !data.pin) {
      throw new Error('Eksik alan');
    }
    if (conn.prepare('SELECT 1 FROM Users WHERE LOWER(email) = ?').get(email)) {
      throw new Error('Bu e-posta zaten kullanımda');
    }
    if (conn.prepare('SELECT 1 FROM Users WHERE username = ?').get(username)) {
      throw new Error('Bu kullanıcı adı zaten kullanımda');
    }
    const code = 'QR-' + crypto.randomBytes(3).toString('hex').toUpperCase();
    const uid = 'u_' + crypto.randomBytes(6).toString('hex');
    const instId = (() => {
      const tx = conn.transaction(() => {
        const info = conn
          .prepare('INSERT INTO Institutions (name, code, email, user_id, active) VALUES (?, ?, ?, ?, 1)')
          .run(String(data.institutionName).trim(), code, email, uid);
        const id = Number(info.lastInsertRowid);
        // Lisans, e-posta doğrulaması tamamlanınca activateTrial ile oluşturulur.
        conn
          .prepare('INSERT INTO Users (id, username, pin, role, email, institution_id, active, email_verified, consent_marketing, consent_at, consent_source, consent_ip, unsubscribe_token) VALUES (?, ?, ?, ?, ?, ?, 1, 0, ?, ?, ?, ?, ?)')
          .run(
            uid, username, hashPassword(String(data.pin)), 'admin', email, id,
            data.marketing ? 1 : 0, new Date().toISOString(), 'website_register',
            data.consentIp || null, crypto.randomBytes(16).toString('hex')
          );
        ensureBlankSettings(uid, String(data.institutionName).trim());
        return id;
      });
      return tx();
    })();
    return { userId: uid, institutionId: instId, code, email };
  },

  // ---- Google OAuth ----
  getPublicUser(userId: string) {
    return this.getUserById(userId);
  },

  findUserByGoogleId(googleId: string) {
    return conn
      .prepare("SELECT * FROM Users WHERE google_id = ? AND google_id IS NOT NULL AND google_id != '' LIMIT 1")
      .get(String(googleId || '').trim()) as any | undefined;
  },

  findUserByEmail(email: string) {
    return conn
      .prepare('SELECT * FROM Users WHERE LOWER(TRIM(email)) = ? LIMIT 1')
      .get(String(email || '').trim().toLowerCase()) as any | undefined;
  },

  linkGoogleAccount(userId: string, googleId: string) {
    conn
      .prepare(
        "UPDATE Users SET google_id = CASE WHEN google_id IS NULL OR google_id = '' THEN ? ELSE google_id END, email_verified = 1, email_verified_at = COALESCE(email_verified_at, datetime('now')) WHERE id = ?"
      )
      .run(String(googleId || '').trim(), userId);
  },

  // Google ile ilk kayıt: kurum + aktif trial lisans + doğrulanmış admin kullanıcı + boş ayarlar
  registerGoogle(data: { name: string; email: string; googleId: string; institutionName?: string; consentIp?: string | null }) {
    const email = String(data.email || '').trim().toLowerCase();
    const googleId = String(data.googleId || '').trim();
    if (!email || !googleId) throw new Error('Eksik alan');
    if (conn.prepare('SELECT 1 FROM Users WHERE LOWER(TRIM(email)) = ?').get(email)) {
      throw new Error('Bu e-posta zaten kullanımda');
    }
    if (conn.prepare("SELECT 1 FROM Users WHERE google_id = ? AND google_id IS NOT NULL AND google_id != ''").get(googleId)) {
      throw new Error('Bu Google hesabı zaten bağlı');
    }
    const fullName = String(data.name || '').trim() || email.split('@')[0];
    const instName = String(data.institutionName || '').trim() || fullName;

    const baseRaw = email.split('@')[0].toLowerCase().replace(/[^a-z0-9._-]/g, '');
    const base = baseRaw.length >= 2 ? baseRaw : 'user';
    let username = base;
    for (let i = 0; i < 20 && conn.prepare('SELECT 1 FROM Users WHERE username = ?').get(username); i++) {
      username = base + '_' + crypto.randomBytes(2).toString('hex');
    }
    if (conn.prepare('SELECT 1 FROM Users WHERE username = ?').get(username)) {
      username = base + '_' + crypto.randomBytes(6).toString('hex');
    }

    // Google kullanıcıları için tahmin edilemeyecek, hiçbir parolayla eşleşmeyen placeholder
    const pin = hashPassword('!google:' + crypto.randomBytes(32).toString('hex'));
    const p = PACKAGES.trial;
    const code = 'QR-' + crypto.randomBytes(3).toString('hex').toUpperCase();
    const uid = 'u_' + crypto.randomBytes(6).toString('hex');
    const instId = (() => {
      const tx = conn.transaction(() => {
        const info = conn
          .prepare('INSERT INTO Institutions (name, code, email, user_id, active) VALUES (?, ?, ?, ?, 1)')
          .run(instName, code, email, uid);
        const id = Number(info.lastInsertRowid);
        conn
          .prepare(
            'INSERT INTO Licenses (institution_id, package, start_date, end_date, max_items, max_categories, max_tables) VALUES (?, ?, ?, ?, ?, ?, ?)'
          )
          .run(id, 'trial', todayStr(), addDaysStr(todayStr(), p.days), p.maxItems, p.maxCategories, p.maxTables);
        conn
          .prepare(
            'INSERT INTO Users (id, username, pin, role, email, institution_id, active, google_id, email_verified, email_verified_at, consent_marketing, consent_at, consent_source, consent_ip, unsubscribe_token) VALUES (?, ?, ?, ?, ?, ?, 1, ?, 1, datetime(\'now\'), 0, ?, ?, ?, ?)'
          )
          .run(
            uid, username, pin, 'admin', email, id, googleId,
            new Date().toISOString(), 'google_oauth', data.consentIp || null, crypto.randomBytes(16).toString('hex')
          );
        ensureBlankSettings(uid, instName);
        return id;
      });
      return tx();
    })();
    return { userId: uid, institutionId: instId, code, email };
  },

  // ---- E-posta doğrulama kodları ----
  createVerificationCode(userId: string, email: string): string {
    const code = generateOtp();
    const expires = new Date(Date.now() + 10 * 60 * 1000).toISOString();
    const tx = conn.transaction(() => {
      conn.prepare('UPDATE EmailCodes SET consumed = 1 WHERE user_id = ? AND consumed = 0').run(userId);
      conn
        .prepare('INSERT INTO EmailCodes (user_id, email, code_hash, expires_at, attempts, consumed) VALUES (?, ?, ?, ?, 0, 0)')
        .run(userId, String(email || '').toLowerCase(), sha256(`${userId}:${code}`), expires);
    });
    tx();
    return code;
  },

  // Tekrar gönderme bekleme süresi (saniye). 0 = gönderilebilir.
  resendWaitSeconds(userId: string): number {
    const row = conn
      .prepare('SELECT created_at FROM EmailCodes WHERE user_id = ? ORDER BY id DESC LIMIT 1')
      .get(userId) as any;
    if (!row) return 0;
    const created = new Date(String(row.created_at).replace(' ', 'T') + 'Z').getTime();
    const elapsed = Math.floor((Date.now() - created) / 1000);
    return elapsed < 60 ? 60 - elapsed : 0;
  },

  verifyEmailCode(userId: string, code: string): { ok: boolean; error?: string; user?: any; license?: any } {
    const user = conn.prepare('SELECT * FROM Users WHERE id = ?').get(userId) as any;
    if (!user) return { ok: false, error: 'Kullanıcı bulunamadı' };
    if (Number(user.email_verified ?? 1) === 1) {
      return { ok: true, user: db.getUserById(userId), license: licenseStatusByUserId(userId) };
    }
    const row = conn
      .prepare('SELECT * FROM EmailCodes WHERE user_id = ? AND consumed = 0 ORDER BY id DESC LIMIT 1')
      .get(userId) as any;
    if (!row) return { ok: false, error: 'Aktif doğrulama kodu bulunamadı. Lütfen yeni kod isteyin.' };
    if (new Date(row.expires_at).getTime() < Date.now()) {
      return { ok: false, error: 'Doğrulama kodunun süresi doldu. Lütfen yeni kod isteyin.' };
    }
    if (Number(row.attempts) >= 5) {
      return { ok: false, error: 'Çok fazla hatalı deneme. Lütfen yeni kod isteyin.' };
    }
    if (sha256(`${userId}:${String(code || '').trim()}`) !== String(row.code_hash)) {
      conn.prepare('UPDATE EmailCodes SET attempts = attempts + 1 WHERE id = ?').run(row.id);
      const left = Math.max(0, 5 - (Number(row.attempts) + 1));
      return { ok: false, error: `Kod hatalı. Kalan deneme: ${left}` };
    }
    const tx = conn.transaction(() => {
      conn.prepare('UPDATE EmailCodes SET consumed = 1 WHERE id = ?').run(row.id);
      conn.prepare("UPDATE Users SET email_verified = 1, email_verified_at = datetime('now') WHERE id = ?").run(userId);
    });
    tx();
    this.activateTrial(userId);
    return { ok: true, user: db.getUserById(userId), license: licenseStatusByUserId(userId) };
  },

  // E-posta doğrulandıktan sonra 7 günlük deneme lisansını oluştur (varsa dokunma)
  activateTrial(userId: string) {
    const inst = getInstitutionByUserId(userId);
    if (!inst) return null;
    const existing = getLatestLicense(inst.id);
    if (existing) return existing;
    const p = PACKAGES.trial;
    conn
      .prepare('INSERT INTO Licenses (institution_id, package, start_date, end_date, max_items, max_categories, max_tables) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(inst.id, 'trial', todayStr(), addDaysStr(todayStr(), p.days), p.maxItems, p.maxCategories, p.maxTables);
    return getLatestLicense(inst.id);
  },

  // ---- Süper admin: kurumlar ----
  listInstitutions() {
    const rows = conn.prepare('SELECT * FROM Institutions ORDER BY id DESC').all() as any[];
    return rows.map((i) => {
      const st = licenseStatusByUserId(i.user_id);
      const itemCount = (conn.prepare('SELECT COUNT(*) c FROM MenuItems WHERE userId = ?').get(i.user_id) as any).c;
      const catCount = (conn.prepare('SELECT COUNT(*) c FROM Categories WHERE userId = ?').get(i.user_id) as any).c;
      const owner = i.user_id
        ? (conn.prepare('SELECT id, username, email, role, active FROM Users WHERE id = ?').get(i.user_id) as any)
        : null;
      return {
        id: i.id,
        name: i.name,
        code: i.code,
        email: i.email,
        phone: i.phone,
        userId: i.user_id,
        userUsername: owner?.username ?? null,
        userEmail: owner?.email ?? null,
        userRole: owner?.role ?? null,
        userActive: owner ? Number(owner.active ?? 1) === 1 : false,
        active: !!i.active,
        createdAt: i.created_at,
        package: st.license?.package ?? null,
        packageName: st.packageName,
        endDate: st.license?.end_date ?? null,
        daysLeft: st.daysLeft,
        level: st.level,
        maxItems: st.maxItems,
        maxCategories: st.maxCategories,
        itemCount,
        categoryCount: catCount,
        hasFullAccess: !!st.hasFullAccess,
        tempFullAccessActive: !!st.tempFullAccessActive,
        tempFullAccessUntil: st.temp_full_access_until,
        tempFullAccessGrantedBy: st.tempFullAccessGrantedBy,
        tempFullAccessReason: st.tempFullAccessReason,
        tempFullAccessRemainingMinutes: st.tempFullAccessRemainingMinutes,
      };
    });
  },

  // ---- Süper admin: geçici tam erişim (VIP Demo) ----
  resolveInstitutionForTempAccess(institutionId?: number | null, userId?: string | null) {
    if (institutionId && Number.isFinite(Number(institutionId))) {
      const byId = conn.prepare('SELECT * FROM Institutions WHERE id = ?').get(Number(institutionId)) as any;
      if (byId) return byId;
    }
    if (userId) {
      const byUser = conn
        .prepare('SELECT * FROM Institutions WHERE user_id = ? OR id = (SELECT institution_id FROM Users WHERE id = ?) LIMIT 1')
        .get(String(userId), String(userId)) as any;
      if (byUser) return byUser;
    }
    return null;
  },

  grantTempFullAccess(data: {
    institutionId?: number | null;
    userId?: string | null;
    hours?: number | null;
    minutes?: number | null;
    note?: string | null;
    actorId?: string | null;
    actorEmail?: string | null;
  }) {
    const inst = this.resolveInstitutionForTempAccess(data.institutionId, data.userId);
    if (!inst) throw new Error('Kurum bulunamadı');
    let minutes = 0;
    if (data.minutes != null && Number.isFinite(Number(data.minutes)) && Number(data.minutes) > 0) {
      minutes = Number(data.minutes);
    } else if (data.hours != null && Number.isFinite(Number(data.hours)) && Number(data.hours) > 0) {
      minutes = Number(data.hours) * 60;
    }
    if (!(minutes > 0)) throw new Error('Geçerli bir süre girin (saat veya dakika)');
    if (minutes > 30 * 24 * 60) throw new Error('Geçici erişim en fazla 30 gün olabilir');
    minutes = Math.round(minutes);
    const now = Date.now();
    const until = new Date(now + minutes * 60000).toISOString();
    const reason = data.note ? String(data.note).trim().slice(0, 500) : null;
    const grantedBy = data.actorEmail || data.actorId || null;
    conn
      .prepare('UPDATE Institutions SET temp_full_access_until = ?, temp_full_access_granted_by = ?, temp_full_access_reason = ? WHERE id = ?')
      .run(until, grantedBy, reason, inst.id);
    logAdminAudit({
      actorId: data.actorId ?? null,
      actorEmail: data.actorEmail ?? null,
      targetId: inst.id,
      action: 'temp_full_access.grant',
      details: {
        institutionId: inst.id,
        institutionName: inst.name,
        institutionCode: inst.code,
        userId: inst.user_id,
        previousUntil: inst.temp_full_access_until ?? null,
        durationMinutes: minutes,
        until,
        note: reason,
      },
    });
    return { ok: true, institutionId: Number(inst.id), until, durationMinutes: minutes };
  },

  revokeTempFullAccess(data: {
    institutionId?: number | null;
    userId?: string | null;
    actorId?: string | null;
    actorEmail?: string | null;
  }) {
    const inst = this.resolveInstitutionForTempAccess(data.institutionId, data.userId);
    if (!inst) throw new Error('Kurum bulunamadı');
    const previousUntil = inst.temp_full_access_until ?? null;
    conn
      .prepare('UPDATE Institutions SET temp_full_access_until = NULL, temp_full_access_granted_by = NULL, temp_full_access_reason = NULL WHERE id = ?')
      .run(inst.id);
    logAdminAudit({
      actorId: data.actorId ?? null,
      actorEmail: data.actorEmail ?? null,
      targetId: inst.id,
      action: 'temp_full_access.revoke',
      details: {
        institutionId: inst.id,
        institutionName: inst.name,
        institutionCode: inst.code,
        userId: inst.user_id,
        previousUntil,
        previousReason: inst.temp_full_access_reason ?? null,
        note: 'Erken kapatıldı',
      },
    });
    return { ok: true, institutionId: Number(inst.id) };
  },

  extendLicense(
    institutionId: number,
    pkgKey: string,
    days?: number,
    maxItems?: number | null,
    maxCategories?: number | null,
    mode: 'extend' | 'upgrade' = 'extend',
    carryOver: boolean = false
  ) {
    const inst = conn.prepare('SELECT id FROM Institutions WHERE id = ?').get(institutionId);
    if (!inst) throw new Error('Kurum yok');

    let d: number; let mi: number | null; let mc: number | null; let mt: number | null; let name: string;
    if (pkgKey === 'custom') {
      d = Math.max(1, Number(days) || 30);
      mi = maxItems != null && String(maxItems) !== '' ? Number(maxItems) : null;
      mc = maxCategories != null && String(maxCategories) !== '' ? Number(maxCategories) : null;
      mt = null;
      name = 'custom';
    } else {
      const p = PACKAGES[pkgKey as PackageKey];
      if (!p) throw new Error('Geçersiz paket');
      d = days && days > 0 ? days : p.days;
      mi = p.maxItems; mc = p.maxCategories; mt = p.maxTables; name = pkgKey;
    }

    const today = todayStr();
    const current = getActiveLicense(institutionId, today);

    // Tüm işlem tek bir transaction içinde: aynı anda iki aktif lisans oluşamaz.
    const result = conn.transaction(() => {
      if (current) {
        const currentEnd = String(current.end_date);

        // Senaryo B — Mevcut lisans hâlâ aktif
        if (mode === 'extend') {
          // Aynı paketi uzat: mevcut bitişin ÜZERİNE ekle, limitler aynı kalır.
          const newEnd = addDaysStr(currentEnd, d);
          conn
            .prepare("UPDATE Licenses SET end_date = ?, note = 'extended', status = 'active' WHERE id = ?")
            .run(newEnd, current.id);
          return {
            mode: 'extend',
            startDate: current.start_date,
            endDate: newEnd,
            package: current.package,
            maxItems: current.max_items,
            maxCategories: current.max_categories,
            status: 'active',
            carriedDays: 0,
          };
        }

        // Paket yükselt: eski aktif lisansı anında devre dışı bırak.
        const remaining = Math.max(0, daysBetweenStr(today, currentEnd));
        conn
          .prepare("UPDATE Licenses SET status = 'superseded', note = ? WHERE id = ?")
          .run('superseded by upgrade', current.id);
        // Güvenlik: aynı kurumdaki başka aktif kayıt varsa onları da kapat.
        conn
          .prepare("UPDATE Licenses SET status = 'superseded' WHERE institution_id = ? AND id != ? AND status = 'active'")
          .run(institutionId, current.id);
        const totalDays = d + (carryOver ? remaining : 0);
        const end = addDaysStr(today, totalDays);
        conn
          .prepare(
            'INSERT INTO Licenses (institution_id, package, start_date, end_date, max_items, max_categories, max_tables, note, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
          )
          .run(institutionId, name, today, end, mi, mc, mt, carryOver && remaining > 0 ? `upgrade +${remaining}g devir` : 'upgrade', 'active');
        return {
          mode: 'upgrade',
          startDate: today,
          endDate: end,
          package: name,
          maxItems: mi,
          maxCategories: mc,
          maxTables: mt,
          status: 'active',
          carriedDays: carryOver ? remaining : 0,
        };
      }

      // Senaryo A — Süre dolmuş ya da hiç lisans yok: bugünden yeni lisans.
      conn
        .prepare("UPDATE Licenses SET status = 'expired' WHERE institution_id = ? AND status = 'active'")
        .run(institutionId);
      const end = addDaysStr(today, d);
      conn
        .prepare(
          'INSERT INTO Licenses (institution_id, package, start_date, end_date, max_items, max_categories, max_tables, note, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        )
        .run(institutionId, name, today, end, mi, mc, mt, 'new period', 'active');
      return {
        mode: 'new',
        startDate: today,
        endDate: end,
        package: name,
        maxItems: mi,
        maxCategories: mc,
        maxTables: mt,
        status: 'active',
        carriedDays: 0,
      };
    })();

    return result;
  },

  createInstitution(data: { name: string; email: string; phone?: string; adminName: string; adminUsername: string; adminPin: string; package?: string }) {
    const name = String(data.name || '').trim();
    const email = String(data.email || '').trim().toLowerCase();
    const username = String(data.adminUsername || '').trim();
    if (!name || !email || !username || !data.adminPin) throw new Error('Eksik alan');
    if (conn.prepare('SELECT 1 FROM Users WHERE LOWER(email) = ?').get(email)) throw new Error('Bu e-posta zaten kullanımda');
    if (conn.prepare('SELECT 1 FROM Users WHERE username = ?').get(username)) throw new Error('Bu kullanıcı adı zaten kullanımda');
    const pkgKey = (data.package && PACKAGES[data.package as PackageKey]) ? (data.package as PackageKey) : 'trial';
    const p = PACKAGES[pkgKey];
    const code = 'QR-' + crypto.randomBytes(3).toString('hex').toUpperCase();
    const uid = 'u_' + crypto.randomBytes(6).toString('hex');
    const instId = conn.transaction(() => {
      const info = conn
        .prepare('INSERT INTO Institutions (name, code, email, phone, user_id, active) VALUES (?, ?, ?, ?, ?, 1)')
        .run(name, code, email, data.phone ? String(data.phone) : null, uid);
      const id = Number(info.lastInsertRowid);
      conn
        .prepare(
          'INSERT INTO Licenses (institution_id, package, start_date, end_date, max_items, max_categories, max_tables) VALUES (?, ?, ?, ?, ?, ?, ?)'
        )
        .run(id, pkgKey, todayStr(), addDaysStr(todayStr(), p.days), p.maxItems, p.maxCategories, p.maxTables);
      conn
        .prepare('INSERT INTO Users (id, username, pin, role, email, institution_id, active, email_verified) VALUES (?, ?, ?, ?, ?, ?, 1, 1)')
        .run(uid, username, hashPassword(String(data.adminPin)), 'admin', email, id);
      ensureBlankSettings(uid, name);
      return id;
    })();
    return { institutionId: instId, code };
  },

  toggleInstitution(institutionId: number, active: boolean) {
    const info = conn.prepare('UPDATE Institutions SET active = ? WHERE id = ?').run(active ? 1 : 0, institutionId);
    return info.changes > 0;
  },

  // Kurumu ve tüm bağlı verilerini kalıcı olarak sil
  deleteInstitution(institutionId: number) {
    const inst = conn.prepare('SELECT * FROM Institutions WHERE id = ?').get(institutionId) as any;
    if (!inst) throw new Error('Kurum bulunamadı');
    if (inst.user_id === 'admin-1') throw new Error('Platform kurumu silinemez');

    const tx = conn.transaction(() => {
      const users = conn.prepare('SELECT id FROM Users WHERE institution_id = ?').all(institutionId) as any[];
      for (const u of users) {
        if (u.id === 'admin-1') continue;
        conn.prepare('DELETE FROM Sessions WHERE user_id = ?').run(u.id);
      }
      const contentTables = ['MenuItems', 'Categories', 'Tables', 'WaiterCalls', 'RestaurantSettings'];
      for (const t of contentTables) {
        try { conn.prepare(`DELETE FROM ${t} WHERE userId = ?`).run(inst.user_id); } catch { /* yoksay */ }
      }
      conn.prepare("DELETE FROM Users WHERE institution_id = ? AND id != 'admin-1'").run(institutionId);
      conn.prepare('DELETE FROM Licenses WHERE institution_id = ?').run(institutionId);
      conn.prepare('DELETE FROM LicenseRequests WHERE institution_id = ?').run(institutionId);
      conn.prepare('DELETE FROM Institutions WHERE id = ?').run(institutionId);
    });
    tx();
    return true;
  },

  // ---- Site ayarları (WhatsApp vb.) ----
  getSiteSetting(key: string): string | null {
    const row = conn.prepare('SELECT value FROM site_settings WHERE key = ?').get(key) as any;
    return row ? row.value : null;
  },
  setSiteSetting(key: string, value: string) {
    conn
      .prepare('INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
      .run(key, value);
  },
  getSmtpConfig() {
    const get = (k: string) => {
      const row = conn.prepare('SELECT value FROM site_settings WHERE key = ?').get(k) as any;
      return row ? String(row.value || '') : '';
    };
    const host = get('smtp_host').trim();
    const port = Number(get('smtp_port')) || 587;
    const secureRaw = get('smtp_secure');
    // Açıkça belirtilmemişse 465 portunda SSL varsay
    const secure = secureRaw === '' ? port === 465 : secureRaw === '1' || secureRaw === 'true';
    return {
      host,
      port,
      secure,
      user: get('smtp_user').trim(),
      pass: get('smtp_pass'),
      from: get('smtp_from').trim(),
    };
  },
  getSmtpSettings() {
    const cfg = this.getSmtpConfig();
    return {
      smtp_host: cfg.host,
      smtp_port: cfg.port,
      smtp_secure: cfg.secure,
      smtp_user: cfg.user,
      smtp_from: cfg.from,
      // Parola asla geri döndürülmez; yalnızca tanımlı olup olmadığı bildirilir.
      smtp_pass_set: !!cfg.pass,
    };
  },
  getWhatsappConfig() {    const get = (k: string) => {
      const row = conn.prepare('SELECT value FROM site_settings WHERE key = ?').get(k) as any;
      return row ? String(row.value || '') : '';
    };
    const rawNumber = get('whatsapp_number').replace(/[^\d]/g, '');
    const message = get('whatsapp_message');
    const enabled = get('whatsapp_enabled') === '1' && rawNumber.length >= 10;
    return { number: rawNumber, message, enabled };
  },

  // ---- Lisans uzatma talepleri ----
  createLicenseRequest(institutionId: number, userId: string, message?: string) {
    const info = conn
      .prepare('INSERT INTO LicenseRequests (institution_id, user_id, message, status) VALUES (?, ?, ?, ?)')
      .run(institutionId, userId, message ? String(message).slice(0, 1000) : null, 'pending');
    return { id: Number(info.lastInsertRowid) };
  },
  listLicenseRequestsByUser(userId: string) {
    const inst = getInstitutionByUserId(userId);
    if (!inst) return [];
    return conn
      .prepare('SELECT id, message, status, created_at, resolved_at FROM LicenseRequests WHERE institution_id = ? ORDER BY id DESC')
      .all(inst.id);
  },
  listAllLicenseRequests() {
    const rows = conn
      .prepare(
        `SELECT r.id, r.institution_id, r.user_id, r.message, r.status, r.created_at, r.resolved_at,
                i.name AS institutionName, i.code AS institutionCode, i.email AS institutionEmail
         FROM LicenseRequests r LEFT JOIN Institutions i ON i.id = r.institution_id
         ORDER BY CASE WHEN r.status = 'pending' THEN 0 ELSE 1 END, r.id DESC`
      )
      .all();
    return rows;
  },
  resolveLicenseRequest(id: number) {
    const info = conn
      .prepare("UPDATE LicenseRequests SET status = 'resolved', resolved_at = datetime('now') WHERE id = ? AND status = 'pending'")
      .run(id);
    return info.changes > 0;
  },
  deleteLicenseRequest(id: number) {
    const info = conn.prepare('DELETE FROM LicenseRequests WHERE id = ?').run(id);
    return info.changes > 0;
  },
  deleteResolvedLicenseRequests() {
    const info = conn.prepare("DELETE FROM LicenseRequests WHERE status = 'resolved'").run();
    return info.changes;
  },

  // ---- Süper admin: kullanıcılar ----
  listTenantUsers(institutionId?: number) {
    const rows = (institutionId
      ? conn.prepare('SELECT * FROM Users WHERE institution_id = ? ORDER BY id').all(institutionId)
      : conn.prepare('SELECT * FROM Users ORDER BY institution_id, id').all()) as any[];
    const instMap: Record<number, string> = {};
    for (const i of conn.prepare('SELECT id, name, code FROM Institutions').all() as any[]) {
      instMap[i.id] = `${i.name} (${i.code})`;
    }
    return rows.map((u) => ({
      id: u.id,
      username: u.username,
      role: u.role,
      email: u.email ?? null,
      institutionId: u.institution_id ?? null,
      institutionName: instMap[u.institution_id] ?? null,
      active: !!u.active,
      mustChangePassword: Number(u.must_change_password ?? 0) === 1,
    }));
  },

  createTenantUser(data: { institutionId: number; username: string; pin: string; role?: string; email?: string }) {
    const inst = conn.prepare('SELECT * FROM Institutions WHERE id = ?').get(Number(data.institutionId)) as any;
    if (!inst) throw new Error('Kurum bulunamadı');
    const username = String(data.username || '').trim();
    if (!username || !data.pin) throw new Error('Kullanıcı adı ve şifre zorunlu');
    if (conn.prepare('SELECT 1 FROM Users WHERE username = ?').get(username)) throw new Error('Bu kullanıcı adı zaten kullanımda');
    const role = ['superadmin', 'admin', 'user'].includes(String(data.role)) ? String(data.role) : 'user';
    if (role === 'superadmin') throw new Error('Buradan süper admin oluşturulamaz');
    const uid = 'u_' + crypto.randomBytes(6).toString('hex');
    conn
      .prepare('INSERT INTO Users (id, username, pin, role, email, institution_id, active, email_verified) VALUES (?, ?, ?, ?, ?, ?, 1, 1)')
      .run(uid, username, hashPassword(String(data.pin)), role, data.email ? String(data.email).trim().toLowerCase() : null, inst.id);
    return { id: uid };
  },

  updateTenantUser(id: string, data: { username?: string; pin?: string; role?: string; email?: string; active?: boolean }) {
    const u = conn.prepare('SELECT * FROM Users WHERE id = ?').get(id) as any;
    if (!u) throw new Error('Kullanıcı bulunamadı');
    if (u.role === 'superadmin') throw new Error('Süper admin buradan düzenlenemez');
    const username = data.username !== undefined ? String(data.username).trim() : u.username;
    if (username !== u.username && conn.prepare('SELECT 1 FROM Users WHERE username = ?').get(username)) {
      throw new Error('Bu kullanıcı adı zaten kullanımda');
    }
    const role = data.role !== undefined ? String(data.role) : u.role;
    if (role === 'superadmin') throw new Error('Süper admin rolü verilemez');
    const pin = data.pin !== undefined && String(data.pin) !== '' ? hashPassword(String(data.pin)) : u.pin;
    const email = data.email !== undefined ? String(data.email).trim().toLowerCase() : u.email;
    const active = data.active !== undefined ? (data.active ? 1 : 0) : (u.active ?? 1);
    conn.prepare('UPDATE Users SET username = ?, pin = ?, role = ?, email = ?, active = ? WHERE id = ?').run(
      username, pin, role, email, active, id
    );
    if (active === 0) conn.prepare('DELETE FROM Sessions WHERE user_id = ?').run(id);
    return true;
  },

  deleteTenantUser(id: string) {
    const u = conn.prepare('SELECT * FROM Users WHERE id = ?').get(id) as any;
    if (!u) throw new Error('Kullanıcı bulunamadı');
    if (u.role === 'superadmin') throw new Error('Süper admin silinemez');
    conn.prepare('DELETE FROM Sessions WHERE user_id = ?').run(id);
    conn.prepare('DELETE FROM Users WHERE id = ?').run(id);
    return true;
  },

  async getUsers() {
    return conn.prepare('SELECT id, username, role, email, institution_id, createdAt FROM Users').all();
  },

  async saveUser(user: any) {
    conn.prepare(`
      INSERT INTO Users (id, username, pin, role) VALUES (@id, @username, @pin, @role)
      ON CONFLICT(id) DO UPDATE SET username = excluded.username, pin = excluded.pin, role = excluded.role
    `).run({
      id: user.id,
      username: user.username,
      pin: hashPassword(String(user.pin ?? '')),
      role: user.role ?? 'user',
    });
    return user;
  },

  async deleteUser(id: string) {
    conn.prepare('DELETE FROM Users WHERE id = ?').run(id);
    return true;
  },

  getHubStats(excludeEmailsRaw?: unknown) {
    const rawExclude = Array.isArray(excludeEmailsRaw)
      ? excludeEmailsRaw.map((v) => String(v ?? '')).join(',')
      : String(excludeEmailsRaw ?? '');
    const exactEmails = new Set<string>();
    const emailDomains = new Set<string>();
    const excludeParts = rawExclude
      .slice(0, 8000)
      .split(',')
      .map((p) => p.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 500);
    for (const part of excludeParts) {
      if (part.startsWith('*@')) {
        const dom = part.slice(2).replace(/^\.+/, '').replace(/\.+$/, '');
        if (dom && !dom.includes('@')) emailDomains.add(dom);
      } else if (part.startsWith('@')) {
        const dom = part.slice(1).replace(/^\.+/, '').replace(/\.+$/, '');
        if (dom && !dom.includes('@')) emailDomains.add(dom);
      } else if (part.includes('@')) {
        exactEmails.add(part);
      } else {
        const dom = part.replace(/^\.+/, '').replace(/\.+$/, '');
        if (dom) emailDomains.add(dom);
      }
    }
    const hasExcludeRules = exactEmails.size > 0 || emailDomains.size > 0;
    const isExcludedEmail = (value: any): boolean => {
      if (!hasExcludeRules) return false;
      const email = String(value ?? '').trim().toLowerCase();
      if (!email) return false;
      if (exactEmails.has(email)) return true;
      const at = email.lastIndexOf('@');
      const domain = at >= 0 ? email.slice(at + 1) : email;
      return emailDomains.has(domain);
    };

    const now = new Date();
    const dayKeys: string[] = [];
    for (let k = 6; k >= 0; k--) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - k));
      dayKeys.push(d.toISOString().slice(0, 10));
    }
    const parseDate = (v: any): Date | null => {
      if (v === null || v === undefined) return null;
      let s = String(v).trim();
      if (!s) return null;
      if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}(\.\d+)?$/.test(s)) s = s.replace(' ', 'T') + 'Z';
      else if (/^\d{4}-\d{2}-\d{2}$/.test(s)) s = s + 'T00:00:00Z';
      const d = new Date(s);
      return Number.isNaN(d.getTime()) ? null : d;
    };
    const toIso = (v: any): string => {
      const d = parseDate(v);
      return d ? d.toISOString() : '';
    };
    const tableExists = (name: string): boolean => !!conn
      .prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND LOWER(name) = LOWER(?) LIMIT 1")
      .get(name);

    const institutionRows = conn
      .prepare(
        `SELECT i.*, u.role AS owner_role, u.email AS owner_email
         FROM Institutions i LEFT JOIN Users u ON u.id = i.user_id`
      )
      .all() as any[];
    const baseInstitutions = institutionRows.filter(
      (i) => i.user_id !== 'admin-1' && !['superadmin', 'super_admin'].includes(String(i.owner_role || '').trim())
    );
    const institutions = hasExcludeRules
      ? baseInstitutions.filter((i) => !isExcludedEmail(i.email) && !isExcludedEmail(i.owner_email))
      : baseInstitutions;
    const excludedUsers = hasExcludeRules ? baseInstitutions.length - institutions.length : 0;

    const trendMap: Record<string, number> = {};
    for (const key of dayKeys) trendMap[key] = 0;

    let activeLicenses = 0;
    let trialUsers = 0;
    const enriched = institutions.map((i) => {
      let st: any = null;
      try {
        st = i.user_id ? licenseStatusByUserId(String(i.user_id)) : null;
      } catch {
        st = null;
      }
      const suspended = Number(i.active ?? 1) !== 1 || !!st?.suspended;
      const hasLic = !!st?.license;
      const tempActive = !!st?.tempFullAccessActive;
      const expired = tempActive ? false : hasLic ? !!st?.expired : true;
      const pkg = String(st?.packageKey || st?.license?.package || '');
      if (!suspended && (tempActive || (hasLic && !expired))) activeLicenses++;
      if (pkg === 'trial') trialUsers++;
      const status = suspended ? 'askıda' : tempActive ? 'aktif' : (!hasLic || expired) ? 'süresi dolmuş' : pkg === 'trial' ? 'deneme' : 'aktif';
      const created = parseDate(i.created_at);
      if (created) {
        const key = created.toISOString().slice(0, 10);
        if (key in trendMap) trendMap[key]++;
      }
      return {
        id: Number(i.id) || 0,
        name: String(i.name || ''),
        email: String(i.email || i.owner_email || ''),
        status,
        date: toIso(i.created_at),
        _ms: created ? created.getTime() : 0,
      };
    });

    const recentUsers = [...enriched]
      .sort((a, b) => b._ms - a._ms || b.id - a.id)
      .slice(0, 5)
      .map((u) => ({ name: u.name, email: u.email, status: u.status, date: u.date }));

    const dailyTrend = dayKeys.map((date) => ({ date, count: trendMap[date] }));
    const newUsers7d = dailyTrend.reduce((sum, d) => sum + d.count, 0);

    let pendingRequests = 0;
    let recentRequests: any[] = [];
    if (tableExists('LicenseRequests')) {
      try {
        const reqRows = conn
          .prepare(
            `SELECT r.*, i.name AS institutionName, i.email AS institutionEmail
             FROM LicenseRequests r LEFT JOIN Institutions i ON i.id = r.institution_id`
          )
          .all() as any[];
        pendingRequests = reqRows.filter((r) => String(r.status || '').toLowerCase() === 'pending').length;
        recentRequests = reqRows
          .filter((r) => !hasExcludeRules || !isExcludedEmail(r.institutionEmail))
          .map((r) => ({ r, ms: parseDate(r.created_at)?.getTime() ?? 0, rid: Number(r.id) || 0 }))
          .sort((a, b) => b.ms - a.ms || b.rid - a.rid)
          .slice(0, 5)
          .map(({ r }) => ({
            id: r.id,
            name: String(r.institutionName || ''),
            email: String(r.institutionEmail || ''),
            type: 'Lisans Talebi',
            date: toIso(r.created_at),
            detail: String(r.message || '').slice(0, 180),
          }));
      } catch {
        pendingRequests = 0;
        recentRequests = [];
      }
    }

    let unreadMessages = 0;
    let recentMessages: any[] = [];
    if (tableExists('contact_messages')) {
      try {
        const cols = (conn.prepare('PRAGMA table_info(contact_messages)').all() as any[]).map((c) => String(c.name));
        const readCol = cols.find((c) => ['read', 'is_read', 'seen'].includes(c.toLowerCase())) || null;
        const subjectCol = cols.find((c) => c.toLowerCase() === 'subject') || null;
        const msgRows = conn.prepare('SELECT * FROM contact_messages').all() as any[];
        const isRead = (r: any): boolean => readCol
          ? (Number(r[readCol]) === 1 || r[readCol] === true || r[readCol] === '1')
          : false;
        unreadMessages = msgRows.filter((r) => !isRead(r)).length;
        recentMessages = msgRows
          .filter((r) => !hasExcludeRules || !isExcludedEmail(r.email))
          .map((r) => ({ r, ms: parseDate(r.created_at)?.getTime() ?? 0, mid: Number(r.id) || 0 }))
          .sort((a, b) => b.ms - a.ms || b.mid - a.mid)
          .slice(0, 5)
          .map(({ r }) => ({
            id: r.id,
            name: String(r.name || ''),
            email: String(r.email || ''),
            subject: String((subjectCol ? r[subjectCol] : r.restaurant) || ''),
            message: String(r.message || '').slice(0, 180),
            read: isRead(r),
            date: toIso(r.created_at),
          }));
      } catch {
        unreadMessages = 0;
        recentMessages = [];
      }
    }

    return {
      totalUsers: institutions.length,
      excludedUsers,
      activeLicenses,
      trialUsers,
      newUsers7d,
      pendingRequests,
      unreadMessages,
      recentUsers,
      recentRequests,
      recentMessages,
      dailyTrend,
    };
  },

  async triggerMigration(): Promise<{ success: boolean; message: string }> {
    const ok = await initDatabase();
    return {
      success: ok,
      message: ok
        ? 'SQLite veritabanı tabloları hazır ve veriler eşitlendi!'
        : `SQLite başlatılamadı: ${lastDbError || 'Bilinmeyen hata'}`,
    };
  },
};
