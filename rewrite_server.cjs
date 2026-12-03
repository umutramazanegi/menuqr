const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

// Replace all req.body and req.params calls to pass the username/userId
// Let's assume the frontend passes `?u=username` or `u=username` in body.
// Wait, for GET it will be req.query.u
// For POST, PUT, DELETE it will be req.query.u or req.body.u

content = content.replace(
  /app.get\('\/api\/menu', async \(req, res\) => \{[\s\S]*?try \{/,
  "app.get('/api/menu', async (req, res) => {\n    try {\n      const u = (req.query.u as string) || 'admin-1';"
);
content = content.replace(/db.getSettings\(\)/, "db.getSettings(u)");
content = content.replace(/db.getCategories\(\)/, "db.getCategories(u)");
content = content.replace(/db.getItems\(\)/, "db.getItems(u)");
content = content.replace(/db.getTables\(\)/, "db.getTables(u)");

// GET /api/settings
content = content.replace(
  /app.get\('\/api\/settings', async \(req, res\) => \{[\s\S]*?try \{[\s\S]*?const settings = await db.getSettings\(\);/,
  "app.get('/api/settings', async (req, res) => {\n    try {\n      const u = (req.query.u as string) || 'admin-1';\n      const settings = await db.getSettings(u);"
);

// PUT /api/settings
content = content.replace(
  /app.put\('\/api\/settings', async \(req, res\) => \{[\s\S]*?try \{[\s\S]*?const updated = await db.updateSettings\(req.body\);/,
  "app.put('/api/settings', async (req, res) => {\n    try {\n      const u = (req.query.u as string) || 'admin-1';\n      const updated = await db.updateSettings(req.body, u);"
);

// GET /api/categories
content = content.replace(
  /app.get\('\/api\/categories', async \(req, res\) => \{[\s\S]*?try \{[\s\S]*?const cats = await db.getCategories\(\);/,
  "app.get('/api/categories', async (req, res) => {\n    try {\n      const u = (req.query.u as string) || 'admin-1';\n      const cats = await db.getCategories(u);"
);

// POST /api/categories
content = content.replace(
  /app.post\('\/api\/categories', async \(req, res\) => \{[\s\S]*?try \{[\s\S]*?const saved = await db.saveCategory\(req.body\);/,
  "app.post('/api/categories', async (req, res) => {\n    try {\n      const u = (req.query.u as string) || 'admin-1';\n      const saved = await db.saveCategory(req.body, u);"
);

// PUT /api/categories/:id
content = content.replace(
  /app.put\('\/api\/categories\/:id', async \(req, res\) => \{[\s\S]*?try \{[\s\S]*?const saved = await db.saveCategory\(\{ \.\.\.req.body, id: req.params.id \}\);/,
  "app.put('/api/categories/:id', async (req, res) => {\n    try {\n      const u = (req.query.u as string) || 'admin-1';\n      const saved = await db.saveCategory({ ...req.body, id: req.params.id }, u);"
);

// DELETE /api/categories/:id
content = content.replace(
  /app.delete\('\/api\/categories\/:id', async \(req, res\) => \{[\s\S]*?try \{[\s\S]*?await db.deleteCategory\(req.params.id\);/,
  "app.delete('/api/categories/:id', async (req, res) => {\n    try {\n      const u = (req.query.u as string) || 'admin-1';\n      await db.deleteCategory(req.params.id, u);"
);

// GET /api/items
content = content.replace(
  /app.get\('\/api\/items', async \(req, res\) => \{[\s\S]*?try \{[\s\S]*?const items = await db.getItems\(\);/,
  "app.get('/api/items', async (req, res) => {\n    try {\n      const u = (req.query.u as string) || 'admin-1';\n      const items = await db.getItems(u);"
);

// POST /api/items
content = content.replace(
  /app.post\('\/api\/items', async \(req, res\) => \{[\s\S]*?try \{[\s\S]*?const saved = await db.saveItem\(req.body\);/,
  "app.post('/api/items', async (req, res) => {\n    try {\n      const u = (req.query.u as string) || 'admin-1';\n      const saved = await db.saveItem(req.body, u);"
);

// PUT /api/items/:id
content = content.replace(
  /app.put\('\/api\/items\/:id', async \(req, res\) => \{[\s\S]*?try \{[\s\S]*?const saved = await db.saveItem\(\{ \.\.\.req.body, id: req.params.id \}\);/,
  "app.put('/api/items/:id', async (req, res) => {\n    try {\n      const u = (req.query.u as string) || 'admin-1';\n      const saved = await db.saveItem({ ...req.body, id: req.params.id }, u);"
);

// PATCH /api/items/:id/price
content = content.replace(
  /app.patch\('\/api\/items\/:id\/price', async \(req, res\) => \{[\s\S]*?try \{[\s\S]*?const \{ price \} = req.body;\n      await db.updateItemPrice\(req.params.id, Number\(price\)\);/,
  "app.patch('/api/items/:id/price', async (req, res) => {\n    try {\n      const u = (req.query.u as string) || 'admin-1';\n      const { price } = req.body;\n      await db.updateItemPrice(req.params.id, Number(price), u);"
);

// DELETE /api/items/:id
content = content.replace(
  /app.delete\('\/api\/items\/:id', async \(req, res\) => \{[\s\S]*?try \{[\s\S]*?await db.deleteItem\(req.params.id\);/,
  "app.delete('/api/items/:id', async (req, res) => {\n    try {\n      const u = (req.query.u as string) || 'admin-1';\n      await db.deleteItem(req.params.id, u);"
);

// GET /api/tables
content = content.replace(
  /app.get\('\/api\/tables', async \(req, res\) => \{[\s\S]*?try \{[\s\S]*?const tables = await db.getTables\(\);/,
  "app.get('/api/tables', async (req, res) => {\n    try {\n      const u = (req.query.u as string) || 'admin-1';\n      const tables = await db.getTables(u);"
);

// POST /api/tables
content = content.replace(
  /app.post\('\/api\/tables', async \(req, res\) => \{[\s\S]*?try \{[\s\S]*?const table = await db.addTable\(req.body\);/,
  "app.post('/api/tables', async (req, res) => {\n    try {\n      const u = (req.query.u as string) || 'admin-1';\n      const table = await db.addTable(req.body, u);"
);

// DELETE /api/tables/:id
content = content.replace(
  /app.delete\('\/api\/tables\/:id', async \(req, res\) => \{[\s\S]*?try \{[\s\S]*?await db.deleteTable\(req.params.id\);/,
  "app.delete('/api/tables/:id', async (req, res) => {\n    try {\n      const u = (req.query.u as string) || 'admin-1';\n      await db.deleteTable(req.params.id, u);"
);

// POST /api/waiter-call
content = content.replace(
  /app.post\('\/api\/waiter-call', async \(req, res\) => \{[\s\S]*?try \{[\s\S]*?const \{ tableNumber, type \} = req.body;\n      const call = await db.createWaiterCall\(tableNumber \|\| 'Masa Belirsiz', type \|\| 'waiter'\);/,
  "app.post('/api/waiter-call', async (req, res) => {\n    try {\n      const u = (req.query.u as string) || 'admin-1';\n      const { tableNumber, type } = req.body;\n      const call = await db.createWaiterCall(tableNumber || 'Masa Belirsiz', type || 'waiter', u);"
);

// GET /api/waiter-calls
content = content.replace(
  /app.get\('\/api\/waiter-calls', async \(req, res\) => \{[\s\S]*?try \{[\s\S]*?const calls = await db.getWaiterCalls\(\);/,
  "app.get('/api/waiter-calls', async (req, res) => {\n    try {\n      const u = (req.query.u as string) || 'admin-1';\n      const calls = await db.getWaiterCalls(u);"
);

// PATCH /api/waiter-calls/:id/complete
content = content.replace(
  /app.patch\('\/api\/waiter-calls\/:id\/complete', async \(req, res\) => \{[\s\S]*?try \{[\s\S]*?await db.completeWaiterCall\(req.params.id\);/,
  "app.patch('/api/waiter-calls/:id/complete', async (req, res) => {\n    try {\n      const u = (req.query.u as string) || 'admin-1';\n      await db.completeWaiterCall(req.params.id, u);"
);

fs.writeFileSync('server.ts', content);
