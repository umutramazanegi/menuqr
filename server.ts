import express from 'express';
import path from 'path';
import cors from 'cors';
import { createServer as createViteServer } from 'vite';
import QRCode from 'qrcode';
import { db, initDatabase, DDL_SCHEMA_SQL, getDbConfig } from './src/server/db';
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

  // --- API ROUTES ---

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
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
        res.json({ success: true, user });
      } else {
        res.status(401).json({ success: false, error: 'Invalid credentials' });
      }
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

  app.put('/api/settings', async (req, res) => {
    try {
      const u = (req.query.u as string) || 'admin-1';
      const updated = await db.updateSettings(req.body, u);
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
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[QR Menu Server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
