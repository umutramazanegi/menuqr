import sql from 'mssql';
import { initialCategories, initialItems, initialSettings } from '../data/initialData';
import { Category, MenuItem, RestaurantSettings, TableItem, WaiterCall, DbStatus } from '../types';
import fs from 'fs';
import path from 'path';

// Local storage fallback file
const STORAGE_FILE = path.join(process.cwd(), 'menu_data.json');

interface InMemoryStore {
  settings: RestaurantSettings;
  categories: Category[];
  items: MenuItem[];
  tables: TableItem[];
  waiterCalls: WaiterCall[];
  users: any[];
}

// Initialize in-memory or persisted JSON store
let localStore: InMemoryStore = {
  settings: { ...initialSettings },
  categories: [...initialCategories],
  items: [...initialItems],
  tables: [
    { id: '1', number: 1, name: 'Masa 1' },
    { id: '2', number: 2, name: 'Masa 2' },
    { id: '3', number: 3, name: 'Masa 3' },
    { id: '4', number: 4, name: 'Masa 4' },
    { id: '5', number: 5, name: 'Masa 5' },
    { id: '6', number: 6, name: 'Masa 6' },
    { id: '7', number: 7, name: 'Masa 7' },
    { id: '8', number: 8, name: 'Masa 8' },
    { id: '9', number: 9, name: 'Teras 1' },
    { id: '10', number: 10, name: 'Bahçe 1' },
  ],
  waiterCalls: [],
  users: [
    { id: 'admin-1', username: 'admin', pin: initialSettings.adminPin || '1234', role: 'superadmin' }
  ]
};

// Try loading local JSON file if exists
try {
  if (fs.existsSync(STORAGE_FILE)) {
    const raw = fs.readFileSync(STORAGE_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (parsed.settings && parsed.categories && parsed.items) {
      localStore = {
        ...localStore,
        ...parsed,
      };
    }
  }
} catch (e) {
  console.warn('Local storage load error:', e);
}

function saveLocalStore() {
  try {
    fs.writeFileSync(STORAGE_FILE, JSON.stringify(localStore, null, 2), 'utf-8');
  } catch (e) {
    console.warn('Local storage save error:', e);
  }
}

// MSSQL Config
export function getMssqlConfig(): sql.config {
  return {
    server: process.env.DB_SERVER || '213.142.148.209',
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD || 'Matematik.2587',
    database: process.env.DB_DATABASE || 'qrkd',
    port: parseInt(process.env.DB_PORT || '1433', 10),
    options: {
      encrypt: process.env.DB_ENCRYPT === 'true',
      trustServerCertificate: true,
      connectTimeout: 5000,
      requestTimeout: 7000,
    },
    pool: {
      max: 10,
      min: 0,
      idleTimeoutMillis: 30000,
    },
  };
}

let pool: sql.ConnectionPool | null = null;
let isMssqlActive = false;
let lastDbError: string | null = null;

// Connect to MSSQL
export async function initMssqlConnection(): Promise<boolean> {
  const config = getMssqlConfig();
  try {
    if (pool) {
      try {
        await pool.close();
      } catch (_) {}
    }
    console.log(`[MSSQL] Connecting to ${config.server}:${config.port}/${config.database}...`);
    pool = await new sql.ConnectionPool(config).connect();
    isMssqlActive = true;
    lastDbError = null;
    console.log('[MSSQL] Connection established successfully!');

    // Initialize tables if needed
    await ensureMssqlSchema();
    return true;
  } catch (err: any) {
    isMssqlActive = false;
    lastDbError = err.message || String(err);
    console.warn('[MSSQL] Connection warning (using resilient storage):', lastDbError);
    return false;
  }
}

export const DDL_SCHEMA_SQL = `
-- =======================================================
-- QR Menü MSSQL Veritabanı Şeması (Dokploy / SQL Server)
-- =======================================================

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'RestaurantSettings')
BEGIN
    CREATE TABLE RestaurantSettings (
        userId NVARCHAR(100) DEFAULT 'admin-1',
        id INT PRIMARY KEY IDENTITY(1,1),
        name NVARCHAR(255) NOT NULL,
        slogan NVARCHAR(500) NULL,
        sloganEn NVARCHAR(500) NULL,
        sloganKu NVARCHAR(500) NULL,
        quote NVARCHAR(MAX) NULL,
        quoteEn NVARCHAR(MAX) NULL,
        quoteKu NVARCHAR(MAX) NULL,
        logo NVARCHAR(MAX) NULL,
        heroImage NVARCHAR(MAX) NULL,
        storyImage NVARCHAR(MAX) NULL,
        storyTitle NVARCHAR(255) NULL,
        storyTitleEn NVARCHAR(255) NULL,
        storyTitleKu NVARCHAR(255) NULL,
        storyYear NVARCHAR(50) NULL,
        storyText NVARCHAR(MAX) NULL,
        storyTextEn NVARCHAR(MAX) NULL,
        storyTextKu NVARCHAR(MAX) NULL,
        phone NVARCHAR(50) NULL,
        phoneRaw NVARCHAR(50) NULL,
        email NVARCHAR(100) NULL,
        address NVARCHAR(500) NULL,
        googleMapsUrl NVARCHAR(MAX) NULL,
        hoursWeekday NVARCHAR(100) NULL,
        hoursWeekend NVARCHAR(100) NULL,
        hoursNote NVARCHAR(500) NULL,
        instagramUrl NVARCHAR(500) NULL,
        websiteUrl NVARCHAR(500) NULL,
        adminPin NVARCHAR(50) DEFAULT '1234',
        themeColor NVARCHAR(50) DEFAULT '#e5a962',
        galleryImage1 NVARCHAR(MAX) NULL,
        galleryImage2 NVARCHAR(MAX) NULL,
        region NVARCHAR(100) NULL,
        updatedAt DATETIME DEFAULT GETDATE()
    );
END
ELSE
BEGIN
    -- Ensure newly added columns exist in existing table
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('RestaurantSettings') AND name = 'galleryImage1')
        ALTER TABLE RestaurantSettings ADD galleryImage1 NVARCHAR(MAX) NULL;
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('RestaurantSettings') AND name = 'galleryImage2')
        ALTER TABLE RestaurantSettings ADD galleryImage2 NVARCHAR(MAX) NULL;
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('RestaurantSettings') AND name = 'region')
        ALTER TABLE RestaurantSettings ADD region NVARCHAR(100) NULL;
END

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Users')
BEGIN
    CREATE TABLE Users (
        id NVARCHAR(100) PRIMARY KEY,
        username NVARCHAR(255) NOT NULL,
        pin NVARCHAR(50) NOT NULL,
        role NVARCHAR(50) DEFAULT 'user',
        createdAt DATETIME DEFAULT GETDATE()
    );
END

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Categories')
BEGIN
    CREATE TABLE Categories (
        userId NVARCHAR(100) DEFAULT 'admin-1',
        id NVARCHAR(100) PRIMARY KEY,
        name NVARCHAR(255) NOT NULL,
        nameEn NVARCHAR(255) NULL,
        nameKu NVARCHAR(255) NULL,
        subtitle NVARCHAR(255) NULL,
        subtitleEn NVARCHAR(255) NULL,
        subtitleKu NVARCHAR(255) NULL,
        image NVARCHAR(MAX) NULL,
        [order] INT DEFAULT 0,
        isActive BIT DEFAULT 1,
        createdAt DATETIME DEFAULT GETDATE()
    );
END

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'MenuItems')
BEGIN
    CREATE TABLE MenuItems (
        userId NVARCHAR(100) DEFAULT 'admin-1',
        id NVARCHAR(100) PRIMARY KEY,
        categoryId NVARCHAR(100) NOT NULL,
        name NVARCHAR(255) NOT NULL,
        nameEn NVARCHAR(255) NULL,
        nameKu NVARCHAR(255) NULL,
        description NVARCHAR(MAX) NULL,
        descriptionEn NVARCHAR(MAX) NULL,
        descriptionKu NVARCHAR(MAX) NULL,
        price DECIMAL(18, 2) NOT NULL,
        currency NVARCHAR(20) DEFAULT 'TL',
        image NVARCHAR(MAX) NULL,
        badge NVARCHAR(50) NULL,
        isAvailable BIT DEFAULT 1,
        [order] INT DEFAULT 0,
        createdAt DATETIME DEFAULT GETDATE()
    );
END

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Tables')
BEGIN
    CREATE TABLE Tables (
        userId NVARCHAR(100) DEFAULT 'admin-1',
        id NVARCHAR(100) PRIMARY KEY,
        number INT NOT NULL,
        name NVARCHAR(100) NOT NULL
    );
END

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'WaiterCalls')
BEGIN
    CREATE TABLE WaiterCalls (
        userId NVARCHAR(100) DEFAULT 'admin-1',
        id NVARCHAR(100) PRIMARY KEY,
        tableNumber NVARCHAR(50) NOT NULL,
        type NVARCHAR(50) NOT NULL,
        timestamp NVARCHAR(100) NOT NULL,
        status NVARCHAR(50) DEFAULT 'pending'
    );
END
`;

export async function ensureMssqlSchema(): Promise<boolean> {
  if (!pool || !isMssqlActive) return false;
  try {
    await pool.request().query(`
      IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('RestaurantSettings') AND name = 'userId')
          ALTER TABLE RestaurantSettings ADD userId NVARCHAR(100) DEFAULT 'admin-1';
      IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Categories') AND name = 'userId')
          ALTER TABLE Categories ADD userId NVARCHAR(100) DEFAULT 'admin-1';
      IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('MenuItems') AND name = 'userId')
          ALTER TABLE MenuItems ADD userId NVARCHAR(100) DEFAULT 'admin-1';
      IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Tables') AND name = 'userId')
          ALTER TABLE Tables ADD userId NVARCHAR(100) DEFAULT 'admin-1';
      IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('WaiterCalls') AND name = 'userId')
          ALTER TABLE WaiterCalls ADD userId NVARCHAR(100) DEFAULT 'admin-1';
    `);

    await pool.request().query(DDL_SCHEMA_SQL);
    console.log('[MSSQL] Schema verified / created.');

    // Check if settings table is empty, if so, seed it
    const settingsCheck = await pool.request().query('SELECT COUNT(*) as count FROM RestaurantSettings');
    if (settingsCheck.recordset[0].count === 0) {
      await pool
        .request()
        .input('name', sql.NVarChar, localStore.settings.name)
        .input('slogan', sql.NVarChar, localStore.settings.slogan)
        .input('sloganEn', sql.NVarChar, localStore.settings.sloganEn || '')
        .input('sloganKu', sql.NVarChar, localStore.settings.sloganKu || '')
        .input('quote', sql.NVarChar, localStore.settings.quote)
        .input('quoteEn', sql.NVarChar, localStore.settings.quoteEn || '')
        .input('quoteKu', sql.NVarChar, localStore.settings.quoteKu || '')
        .input('logo', sql.NVarChar, localStore.settings.logo)
        .input('heroImage', sql.NVarChar, localStore.settings.heroImage)
        .input('storyImage', sql.NVarChar, localStore.settings.storyImage)
        .input('storyTitle', sql.NVarChar, localStore.settings.storyTitle)
        .input('storyTitleEn', sql.NVarChar, localStore.settings.storyTitleEn || '')
        .input('storyTitleKu', sql.NVarChar, localStore.settings.storyTitleKu || '')
        .input('storyYear', sql.NVarChar, localStore.settings.storyYear)
        .input('storyText', sql.NVarChar, localStore.settings.storyText)
        .input('storyTextEn', sql.NVarChar, localStore.settings.storyTextEn || '')
        .input('storyTextKu', sql.NVarChar, localStore.settings.storyTextKu || '')
        .input('phone', sql.NVarChar, localStore.settings.phone)
        .input('phoneRaw', sql.NVarChar, localStore.settings.phoneRaw)
        .input('email', sql.NVarChar, localStore.settings.email)
        .input('address', sql.NVarChar, localStore.settings.address)
        .input('googleMapsUrl', sql.NVarChar, localStore.settings.googleMapsUrl)
        .input('hoursWeekday', sql.NVarChar, localStore.settings.hoursWeekday)
        .input('hoursWeekend', sql.NVarChar, localStore.settings.hoursWeekend)
        .input('hoursNote', sql.NVarChar, localStore.settings.hoursNote)
        .input('instagramUrl', sql.NVarChar, localStore.settings.instagramUrl)
        .input('websiteUrl', sql.NVarChar, localStore.settings.websiteUrl)
        .input('adminPin', sql.NVarChar, localStore.settings.adminPin)
        .input('themeColor', sql.NVarChar, localStore.settings.themeColor)
        .input('galleryImage1', sql.NVarChar, localStore.settings.galleryImage1 || '')
        .input('galleryImage2', sql.NVarChar, localStore.settings.galleryImage2 || '')
        .input('region', sql.NVarChar, localStore.settings.region || '')
        .query(`
          INSERT INTO RestaurantSettings 
          (name, slogan, sloganEn, sloganKu, quote, quoteEn, quoteKu, logo, heroImage, storyImage, storyTitle, storyTitleEn, storyTitleKu, storyYear, storyText, storyTextEn, storyTextKu, phone, phoneRaw, email, address, googleMapsUrl, hoursWeekday, hoursWeekend, hoursNote, instagramUrl, websiteUrl, adminPin, themeColor, galleryImage1, galleryImage2, region)
          VALUES 
          (@name, @slogan, @sloganEn, @sloganKu, @quote, @quoteEn, @quoteKu, @logo, @heroImage, @storyImage, @storyTitle, @storyTitleEn, @storyTitleKu, @storyYear, @storyText, @storyTextEn, @storyTextKu, @phone, @phoneRaw, @email, @address, @googleMapsUrl, @hoursWeekday, @hoursWeekend, @hoursNote, @instagramUrl, @websiteUrl, @adminPin, @themeColor, @galleryImage1, @galleryImage2, @region)
        `);
    }

    // Check categories
    const catCheck = await pool.request().query('SELECT COUNT(*) as count FROM Categories');
    if (catCheck.recordset[0].count === 0) {
      for (const cat of localStore.categories) {
        await pool
          .request()
          .input('id', sql.NVarChar, cat.id)
          .input('name', sql.NVarChar, cat.name)
          .input('nameEn', sql.NVarChar, cat.nameEn || '')
          .input('nameKu', sql.NVarChar, cat.nameKu || '')
          .input('subtitle', sql.NVarChar, cat.subtitle)
          .input('subtitleEn', sql.NVarChar, cat.subtitleEn || '')
          .input('subtitleKu', sql.NVarChar, cat.subtitleKu || '')
          .input('image', sql.NVarChar, cat.image)
          .input('order', sql.Int, cat.order)
          .input('isActive', sql.Bit, cat.isActive ? 1 : 0)
          .query(`
            INSERT INTO Categories (userId, id, name, nameEn, nameKu, subtitle, subtitleEn, subtitleKu, image, [order], isActive)
            VALUES (@userId, @userId, @userId, @userId, @userId, @id, @name, @nameEn, @nameKu, @subtitle, @subtitleEn, @subtitleKu, @image, @order, @isActive)
          `);
      }
    }

    // Check menu items
    const itemCheck = await pool.request().query('SELECT COUNT(*) as count FROM MenuItems');
    if (itemCheck.recordset[0].count === 0) {
      for (const item of localStore.items) {
        await pool
          .request()
          .input('id', sql.NVarChar, item.id)
          .input('categoryId', sql.NVarChar, item.categoryId)
          .input('name', sql.NVarChar, item.name)
          .input('nameEn', sql.NVarChar, item.nameEn || '')
          .input('nameKu', sql.NVarChar, item.nameKu || '')
          .input('description', sql.NVarChar, item.description || '')
          .input('descriptionEn', sql.NVarChar, item.descriptionEn || '')
          .input('descriptionKu', sql.NVarChar, item.descriptionKu || '')
          .input('price', sql.Decimal(18, 2), item.price)
          .input('currency', sql.NVarChar, item.currency)
          .input('image', sql.NVarChar, item.image)
          .input('badge', sql.NVarChar, item.badge || null)
          .input('isAvailable', sql.Bit, item.isAvailable ? 1 : 0)
          .input('order', sql.Int, item.order)
          .query(`
            INSERT INTO MenuItems (userId, id, categoryId, name, nameEn, nameKu, description, descriptionEn, descriptionKu, price, currency, image, badge, isAvailable, [order])
            VALUES (@id, @categoryId, @name, @nameEn, @nameKu, @description, @descriptionEn, @descriptionKu, @price, @currency, @image, @badge, @isAvailable, @order)
          `);
      }
    }

    return true;
  } catch (err: any) {
    console.warn('[MSSQL] Schema migration warning:', err.message);
    return false;
  }
}

// Data Access Layer with dual MSSQL + In-Memory Fallback
export const db = {
  async getDbStatus(): Promise<DbStatus> {
    const config = getMssqlConfig();
    const startTime = Date.now();
    let connected = false;
    let latencyMs = 0;
    let tables: string[] = [];

    if (pool && isMssqlActive) {
      try {
        const result = await pool.request().query('SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_TYPE = \'BASE TABLE\'');
        connected = true;
        latencyMs = Date.now() - startTime;
        tables = result.recordset.map((r: any) => r.TABLE_NAME);
      } catch (err: any) {
        connected = false;
        lastDbError = err.message;
      }
    }

    return {
      connected,
      type: connected ? 'mssql' : 'local_fallback',
      server: config.server as string,
      database: config.database as string,
      user: config.user as string,
      error: connected ? undefined : (lastDbError || 'MSSQL sunucusuna bağlanılamadı, yerel yedek aktif.'),
      latencyMs: connected ? latencyMs : undefined,
      tablesFound: tables,
      totalCategories: localStore.categories.length,
      totalItems: localStore.items.length,
    };
  },

  async getSettings(userId: string = "admin-1"): Promise<RestaurantSettings> {
    if (pool && isMssqlActive) {
      try {
        const result = await pool.request().input('userId', sql.NVarChar, userId).query('SELECT TOP 1 * FROM RestaurantSettings WHERE userId = @userId ORDER BY id DESC');
        if (result.recordset.length > 0) {
          const row = result.recordset[0];
          return {
            name: row.name,
            slogan: row.slogan,
            sloganEn: row.sloganEn,
            sloganKu: row.sloganKu,
            quote: row.quote,
            quoteEn: row.quoteEn,
            quoteKu: row.quoteKu,
            logo: row.logo,
            heroImage: row.heroImage,
            storyImage: row.storyImage,
            storyTitle: row.storyTitle,
            storyTitleEn: row.storyTitleEn,
            storyTitleKu: row.storyTitleKu,
            storyYear: row.storyYear,
            storyText: row.storyText,
            storyTextEn: row.storyTextEn,
            storyTextKu: row.storyTextKu,
            phone: row.phone,
            phoneRaw: row.phoneRaw,
            email: row.email,
            address: row.address,
            googleMapsUrl: row.googleMapsUrl,
            hoursWeekday: row.hoursWeekday,
            hoursWeekend: row.hoursWeekend,
            hoursNote: row.hoursNote,
            instagramUrl: row.instagramUrl,
            websiteUrl: row.websiteUrl,
            adminPin: row.adminPin || '1234',
            themeColor: row.themeColor || '#e5a962',
            galleryImage1: row.galleryImage1 || localStore.settings.galleryImage1,
            galleryImage2: row.galleryImage2 || localStore.settings.galleryImage2,
            region: row.region || localStore.settings.region,
          };
        }
      } catch (err) {
        console.warn('MSSQL getSettings error, using local store:', err);
      }
    }
    return localStore.settings;
  },

  async updateSettings(settings: Partial<RestaurantSettings>, userId: string = 'admin-1'): Promise<RestaurantSettings> {
    localStore.settings = { ...localStore.settings, ...settings };
    saveLocalStore();

    if (pool && isMssqlActive) {
      try {
        const s = localStore.settings;
        await pool
          .request()
          .input('name', sql.NVarChar, s.name)
          .input('slogan', sql.NVarChar, s.slogan)
          .input('sloganEn', sql.NVarChar, s.sloganEn || '')
          .input('sloganKu', sql.NVarChar, s.sloganKu || '')
          .input('quote', sql.NVarChar, s.quote)
          .input('quoteEn', sql.NVarChar, s.quoteEn || '')
          .input('quoteKu', sql.NVarChar, s.quoteKu || '')
          .input('logo', sql.NVarChar, s.logo)
          .input('heroImage', sql.NVarChar, s.heroImage)
          .input('storyImage', sql.NVarChar, s.storyImage)
          .input('storyTitle', sql.NVarChar, s.storyTitle)
          .input('storyTitleEn', sql.NVarChar, s.storyTitleEn || '')
          .input('storyTitleKu', sql.NVarChar, s.storyTitleKu || '')
          .input('storyYear', sql.NVarChar, s.storyYear)
          .input('storyText', sql.NVarChar, s.storyText)
          .input('storyTextEn', sql.NVarChar, s.storyTextEn || '')
          .input('storyTextKu', sql.NVarChar, s.storyTextKu || '')
          .input('phone', sql.NVarChar, s.phone)
          .input('phoneRaw', sql.NVarChar, s.phoneRaw)
          .input('email', sql.NVarChar, s.email)
          .input('address', sql.NVarChar, s.address)
          .input('googleMapsUrl', sql.NVarChar, s.googleMapsUrl)
          .input('hoursWeekday', sql.NVarChar, s.hoursWeekday)
          .input('hoursWeekend', sql.NVarChar, s.hoursWeekend)
          .input('hoursNote', sql.NVarChar, s.hoursNote)
          .input('instagramUrl', sql.NVarChar, s.instagramUrl)
          .input('websiteUrl', sql.NVarChar, s.websiteUrl)
          .input('adminPin', sql.NVarChar, s.adminPin)
          .input('themeColor', sql.NVarChar, s.themeColor)
          .input('galleryImage1', sql.NVarChar, s.galleryImage1 || '')
          .input('galleryImage2', sql.NVarChar, s.galleryImage2 || '')
          .input('region', sql.NVarChar, s.region || '')
          .query(`
            UPDATE RestaurantSettings SET 
              name = @name, slogan = @slogan, sloganEn = @sloganEn, sloganKu = @sloganKu,
              quote = @quote, quoteEn = @quoteEn, quoteKu = @quoteKu, logo = @logo,
              heroImage = @heroImage, storyImage = @storyImage, storyTitle = @storyTitle,
              storyTitleEn = @storyTitleEn, storyTitleKu = @storyTitleKu, storyYear = @storyYear,
              storyText = @storyText, storyTextEn = @storyTextEn, storyTextKu = @storyTextKu,
              phone = @phone, phoneRaw = @phoneRaw, email = @email, address = @address,
              googleMapsUrl = @googleMapsUrl, hoursWeekday = @hoursWeekday, hoursWeekend = @hoursWeekend,
              hoursNote = @hoursNote, instagramUrl = @instagramUrl, websiteUrl = @websiteUrl,
              adminPin = @adminPin, themeColor = @themeColor,
              galleryImage1 = @galleryImage1, galleryImage2 = @galleryImage2, region = @region,
              updatedAt = GETDATE()
          `);
      } catch (err) {
        console.warn('MSSQL updateSettings error:', err);
      }
    }
    return localStore.settings;
  },

  async getCategories(userId: string = "admin-1"): Promise<Category[]> {
    if (pool && isMssqlActive) {
      try {
        const result = await pool.request().input('userId', sql.NVarChar, userId).query('SELECT * FROM Categories WHERE userId = @userId ORDER BY [order] ASC');
        if (result.recordset.length > 0) {
          return result.recordset.map((r: any) => ({
            id: r.id,
            name: r.name,
            nameEn: r.nameEn,
            nameKu: r.nameKu,
            subtitle: r.subtitle,
            subtitleEn: r.subtitleEn,
            subtitleKu: r.subtitleKu,
            image: r.image,
            order: r.order,
            isActive: Boolean(r.isActive),
          }));
        }
      } catch (err) {
        console.warn('MSSQL getCategories error, fallback:', err);
      }
    }
    return localStore.categories.sort((a, b) => a.order - b.order);
  },

  async saveCategory(cat: Category, userId: string = 'admin-1'): Promise<Category> {
    const idx = localStore.categories.findIndex((c) => c.id === cat.id);
    if (idx >= 0) {
      localStore.categories[idx] = cat;
    } else {
      localStore.categories.push(cat);
    }
    saveLocalStore();

    if (pool && isMssqlActive) {
      try {
        await pool
          .request()
          .input('id', sql.NVarChar, cat.id)
          .input('name', sql.NVarChar, cat.name)
          .input('nameEn', sql.NVarChar, cat.nameEn || '')
          .input('nameKu', sql.NVarChar, cat.nameKu || '')
          .input('subtitle', sql.NVarChar, cat.subtitle)
          .input('subtitleEn', sql.NVarChar, cat.subtitleEn || '')
          .input('subtitleKu', sql.NVarChar, cat.subtitleKu || '')
          .input('image', sql.NVarChar, cat.image)
          .input('order', sql.Int, cat.order)
          .input('isActive', sql.Bit, cat.isActive ? 1 : 0)
          .query(`
            IF EXISTS (SELECT 1 FROM Categories WHERE userId = @userId)
              UPDATE Categories SET name=@name, nameEn=@nameEn, nameKu=@nameKu, subtitle=@subtitle, subtitleEn=@subtitleEn, subtitleKu=@subtitleKu, image=@image, [order]=@order, isActive=@isActive WHERE id=@id
            ELSE
              INSERT INTO Categories (id, name, nameEn, nameKu, subtitle, subtitleEn, subtitleKu, image, [order], isActive)
              VALUES (@id, @name, @nameEn, @nameKu, @subtitle, @subtitleEn, @subtitleKu, @image, @order, @isActive)
          `);
      } catch (err) {
        console.warn('MSSQL saveCategory error:', err);
      }
    }
    return cat;
  },

  async deleteCategory(id: string, userId: string = "admin-1"): Promise<boolean> {
    localStore.categories = localStore.categories.filter((c) => c.id !== id);
    localStore.items = localStore.items.filter((i) => i.categoryId !== id);
    saveLocalStore();

    if (pool && isMssqlActive) {
      try {
        await pool.request().input('id', sql.NVarChar, id).query('DELETE FROM Categories WHERE id = @id AND userId = @userId; DELETE FROM MenuItems WHERE categoryId = @id;');
      } catch (err) {
        console.warn('MSSQL deleteCategory error:', err);
      }
    }
    return true;
  },

  async getItems(userId: string = "admin-1"): Promise<MenuItem[]> {
    if (pool && isMssqlActive) {
      try {
        const result = await pool.request().input('userId', sql.NVarChar, userId).query('SELECT * FROM MenuItems WHERE userId = @userId ORDER BY [order] ASC');
        if (result.recordset.length > 0) {
          return result.recordset.map((r: any) => ({
            id: r.id,
            categoryId: r.categoryId,
            name: r.name,
            nameEn: r.nameEn,
            nameKu: r.nameKu,
            description: r.description,
            descriptionEn: r.descriptionEn,
            descriptionKu: r.descriptionKu,
            price: Number(r.price),
            currency: r.currency,
            image: r.image,
            badge: r.badge,
            isAvailable: Boolean(r.isAvailable),
            order: r.order,
          }));
        }
      } catch (err) {
        console.warn('MSSQL getItems error, fallback:', err);
      }
    }
    return localStore.items.sort((a, b) => a.order - b.order);
  },

  async saveItem(item: MenuItem, userId: string = 'admin-1'): Promise<MenuItem> {
    const idx = localStore.items.findIndex((i) => i.id === item.id);
    if (idx >= 0) {
      localStore.items[idx] = item;
    } else {
      localStore.items.push(item);
    }
    saveLocalStore();

    if (pool && isMssqlActive) {
      try {
        await pool
          .request()
          .input('id', sql.NVarChar, item.id)
          .input('categoryId', sql.NVarChar, item.categoryId)
          .input('name', sql.NVarChar, item.name)
          .input('nameEn', sql.NVarChar, item.nameEn || '')
          .input('nameKu', sql.NVarChar, item.nameKu || '')
          .input('description', sql.NVarChar, item.description || '')
          .input('descriptionEn', sql.NVarChar, item.descriptionEn || '')
          .input('descriptionKu', sql.NVarChar, item.descriptionKu || '')
          .input('price', sql.Decimal(18, 2), item.price)
          .input('currency', sql.NVarChar, item.currency)
          .input('image', sql.NVarChar, item.image)
          .input('badge', sql.NVarChar, item.badge || null)
          .input('isAvailable', sql.Bit, item.isAvailable ? 1 : 0)
          .input('order', sql.Int, item.order)
          .query(`
            IF EXISTS (SELECT 1 FROM MenuItems WHERE id = @id)
              UPDATE MenuItems SET categoryId=@categoryId, name=@name, nameEn=@nameEn, nameKu=@nameKu, description=@description, descriptionEn=@descriptionEn, descriptionKu=@descriptionKu, price=@price, currency=@currency, image=@image, badge=@badge, isAvailable=@isAvailable, [order]=@order WHERE id=@id
            ELSE
              INSERT INTO MenuItems (id, categoryId, name, nameEn, nameKu, description, descriptionEn, descriptionKu, price, currency, image, badge, isAvailable, [order])
              VALUES (@id, @categoryId, @name, @nameEn, @nameKu, @description, @descriptionEn, @descriptionKu, @price, @currency, @image, @badge, @isAvailable, @order)
          `);
      } catch (err) {
        console.warn('MSSQL saveItem error:', err);
      }
    }
    return item;
  },

  async updateItemPrice(id: string, price: number, userId: string = "admin-1"): Promise<boolean> {
    const item = localStore.items.find((i) => i.id === id);
    if (item) {
      item.price = price;
      saveLocalStore();
    }
    if (pool && isMssqlActive) {
      try {
        await pool.request().input('id', sql.NVarChar, id).input('price', sql.Decimal(18, 2), price).query('UPDATE MenuItems SET price = @price WHERE id = @id');
      } catch (err) {
        console.warn('MSSQL updateItemPrice error:', err);
      }
    }
    return true;
  },

  async deleteItem(id: string, userId: string = "admin-1"): Promise<boolean> {
    localStore.items = localStore.items.filter((i) => i.id !== id);
    saveLocalStore();

    if (pool && isMssqlActive) {
      try {
        await pool.request().input('id', sql.NVarChar, id).query('DELETE FROM MenuItems WHERE id = @id');
      } catch (err) {
        console.warn('MSSQL deleteItem error:', err);
      }
    }
    return true;
  },

  async getTables(userId: string = "admin-1"): Promise<TableItem[]> {
    return localStore.tables;
  },

  async addTable(table: TableItem, userId: string = 'admin-1'): Promise<TableItem> {
    localStore.tables.push(table);
    saveLocalStore();
    return table;
  },

  async deleteTable(id: string, userId: string = "admin-1"): Promise<boolean> {
    localStore.tables = localStore.tables.filter((t) => t.id !== id);
    saveLocalStore();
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
    localStore.waiterCalls.unshift(call);
    saveLocalStore();
    return call;
  },

  async getWaiterCalls(userId: string = "admin-1"): Promise<WaiterCall[]> {
    return localStore.waiterCalls;
  },

  async completeWaiterCall(id: string, userId: string = "admin-1"): Promise<boolean> {
    const call = localStore.waiterCalls.find((c) => c.id === id);
    if (call) {
      call.status = 'completed';
      saveLocalStore();
      return true;
    }
    return false;
  },

  async authenticate(username: string, pin: string) {
    if (pool && isMssqlActive) {
      try {
        const result = await pool.request()
          .input('username', sql.NVarChar, username)
          .input('pin', sql.NVarChar, pin)
          .query('SELECT * FROM Users WHERE username = @username AND pin = @pin');
        if (result.recordset && result.recordset.length > 0) {
          const u = result.recordset[0];
          return { id: u.id, username: u.username, role: u.role };
        }
      } catch (err) {
         console.warn('MSSQL Auth error', err);
      }
    }
    // Fallback: local Store mock auth (or checking default admin pin)
    if (username === 'admin' && pin === localStore.settings.adminPin) {
       return { id: 'admin-1', username: 'Ana Admin', role: 'superadmin' };
    }
    const localUser = localStore.users.find(u => u.username === username && u.pin === pin);
    if (localUser) {
       return { id: localUser.id, username: localUser.username, role: localUser.role };
    }
    return null;
  },

  async getUsers() {
    if (pool && isMssqlActive) {
      try {
        const result = await pool.request().query('SELECT id, username, role, createdAt FROM Users');
        return result.recordset;
      } catch (err) {}
    }
    return localStore.users.map(u => ({ id: u.id, username: u.username, role: u.role, createdAt: new Date().toISOString() }));
  },

  async saveUser(user: any) {
    if (pool && isMssqlActive) {
      try {
        const exists = await pool.request().input('id', sql.NVarChar, user.id).query('SELECT id FROM Users WHERE id = @id');
        if (exists.recordset.length > 0) {
           await pool.request()
            .input('id', sql.NVarChar, user.id)
            .input('username', sql.NVarChar, user.username)
            .input('pin', sql.NVarChar, user.pin)
            .input('role', sql.NVarChar, user.role)
            .query('UPDATE Users SET username=@username, pin=@pin, role=@role WHERE id=@id');
        } else {
           await pool.request()
            .input('id', sql.NVarChar, user.id)
            .input('username', sql.NVarChar, user.username)
            .input('pin', sql.NVarChar, user.pin)
            .input('role', sql.NVarChar, user.role)
            .query('INSERT INTO Users (id, username, pin, role) VALUES (@id, @username, @pin, @role)');
        }
      } catch (err) {
         console.warn(err);
      }
    }
    
    // Always update local mock state too
    const idx = localStore.users.findIndex(u => u.id === user.id);
    if (idx !== -1) {
       if (user.pin) localStore.users[idx].pin = user.pin;
       localStore.users[idx].username = user.username;
       localStore.users[idx].role = user.role;
    } else {
       localStore.users.push(user);
    }
    saveLocalStore();
    return user;
  },

  async deleteUser(id: string) {
     if (pool && isMssqlActive) {
        try {
           await pool.request().input('id', sql.NVarChar, id).query('DELETE FROM Users WHERE id = @id');
        } catch(e) {}
     }
     localStore.users = localStore.users.filter(u => u.id !== id);
     saveLocalStore();
     return true;
  },

  async triggerMigration(): Promise<{ success: boolean; message: string }> {
    const connected = await initMssqlConnection();
    if (!connected) {
      return {
        success: false,
        message: `MSSQL sunucusuna bağlanılamadı: ${lastDbError || 'Bilinmeyen hata'}. Lütfen Dokploy ortam değişkenlerinizi veya güvenlik duvarı port 1433 izinlerini kontrol edin.`,
      };
    }
    const schemaOk = await ensureMssqlSchema();
    return {
      success: schemaOk,
      message: schemaOk
        ? 'MSSQL veritabanı tabloları başarıyla oluşturuldu ve veriler eşitlendi!'
        : 'Tablolar oluşturulurken bir hata oluştu.',
    };
  },
};
