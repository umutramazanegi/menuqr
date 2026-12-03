const fs = require('fs');
let content = fs.readFileSync('src/server/db.ts', 'utf8');

// Update DDL_SCHEMA_SQL
content = content.replace(
  /CREATE TABLE RestaurantSettings \(/, 
  "CREATE TABLE RestaurantSettings (\n        userId NVARCHAR(100) DEFAULT 'admin-1',"
);
content = content.replace(
  /CREATE TABLE Categories \(/, 
  "CREATE TABLE Categories (\n        userId NVARCHAR(100) DEFAULT 'admin-1',"
);
content = content.replace(
  /CREATE TABLE MenuItems \(/, 
  "CREATE TABLE MenuItems (\n        userId NVARCHAR(100) DEFAULT 'admin-1',"
);
content = content.replace(
  /CREATE TABLE Tables \(/, 
  "CREATE TABLE Tables (\n        userId NVARCHAR(100) DEFAULT 'admin-1',"
);
content = content.replace(
  /CREATE TABLE WaiterCalls \(/, 
  "CREATE TABLE WaiterCalls (\n        userId NVARCHAR(100) DEFAULT 'admin-1',"
);

// We need to inject ALTER TABLE for existing databases
const alterTableSQL = `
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
`;
content = content.replace(
  /export async function ensureMssqlSchema\(\): Promise<boolean> \{[\s\S]*?try \{/,
  "export async function ensureMssqlSchema(): Promise<boolean> {\n  if (!pool || !isMssqlActive) return false;\n  try {\n" + alterTableSQL
);

fs.writeFileSync('src/server/db.ts', content);
