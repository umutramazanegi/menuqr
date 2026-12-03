import Database from 'better-sqlite3';
import { initialCategories, initialItems, initialSettings } from '../data/initialData';
import { Category, MenuItem, RestaurantSettings, TableItem, WaiterCall, DbStatus } from '../types';
import fs from 'fs';
import path from 'path';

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
  adminPin TEXT DEFAULT '1234',
  themeColor TEXT DEFAULT '#e5a962',
  galleryImage1 TEXT, galleryImage2 TEXT, region TEXT,
  updatedAt TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS Users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL,
  pin TEXT NOT NULL,
  role TEXT DEFAULT 'user',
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
  name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS WaiterCalls (
  userId TEXT DEFAULT 'admin-1',
  id TEXT PRIMARY KEY,
  tableNumber TEXT NOT NULL,
  type TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  status TEXT DEFAULT 'pending'
);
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

function seedDatabase() {
  const settingsCount = (conn.prepare('SELECT COUNT(*) as c FROM RestaurantSettings').get() as any).c;
  if (settingsCount === 0) {
    const s: any = { ...initialSettings };
    const cols = ['userId', ...SETTINGS_COLUMNS];
    const placeholders = cols.map((c) => '@' + c).join(', ');
    const values: any = { userId: 'admin-1', adminPin: process.env.ADMIN_PIN || s.adminPin || '1234' };
    for (const col of SETTINGS_COLUMNS) values[col] = s[col] ?? '';
    conn.prepare(`INSERT INTO RestaurantSettings (${cols.join(', ')}) VALUES (${placeholders})`).run(values);
  }

  const usersCount = (conn.prepare('SELECT COUNT(*) as c FROM Users').get() as any).c;
  if (usersCount === 0) {
    conn.prepare('INSERT INTO Users (id, username, pin, role) VALUES (?, ?, ?, ?)').run(
      'admin-1',
      'admin',
      process.env.ADMIN_PIN || initialSettings.adminPin || '1234',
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

export async function initDatabase(): Promise<boolean> {
  try {
    conn.exec(DDL_SCHEMA_SQL);
    seedDatabase();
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
    return row ? rowToSettings(row) : { ...initialSettings };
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

  async getCategories(userId: string = 'admin-1'): Promise<Category[]> {
    const rows = conn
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
      .prepare('SELECT id, number, name FROM Tables WHERE userId = ? ORDER BY number ASC')
      .all(userId) as any[];
    return rows.map((r) => ({ id: r.id, number: Number(r.number), name: r.name }));
  },

  async addTable(table: TableItem, userId: string = 'admin-1'): Promise<TableItem> {
    conn.prepare(`
      INSERT INTO Tables (userId, id, number, name) VALUES (@userId, @id, @number, @name)
      ON CONFLICT(id) DO UPDATE SET number = excluded.number, name = excluded.name
    `).run({ userId, id: table.id, number: table.number, name: table.name });
    return table;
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
    const u = conn
      .prepare('SELECT * FROM Users WHERE username = ? AND pin = ? LIMIT 1')
      .get(username, pin) as any;
    if (!u) return null;
    return { id: u.id, username: u.username, role: u.role };
  },

  async getUsers() {
    return conn.prepare('SELECT id, username, role, createdAt FROM Users').all();
  },

  async saveUser(user: any) {
    conn.prepare(`
      INSERT INTO Users (id, username, pin, role) VALUES (@id, @username, @pin, @role)
      ON CONFLICT(id) DO UPDATE SET username = excluded.username, pin = excluded.pin, role = excluded.role
    `).run({
      id: user.id,
      username: user.username,
      pin: user.pin,
      role: user.role ?? 'user',
    });
    return user;
  },

  async deleteUser(id: string) {
    conn.prepare('DELETE FROM Users WHERE id = ?').run(id);
    return true;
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
