const fs = require('fs');
let content = fs.readFileSync('src/server/db.ts', 'utf8');

function replaceMethod(name, args, newArgs) {
  content = content.replace(new RegExp(`async ${name}\\(${args}\\)`, 'g'), `async ${name}(${newArgs})`);
}

replaceMethod('getSettings', '', 'userId: string = "admin-1"');
content = content.replace(
  /'SELECT TOP 1 \* FROM RestaurantSettings ORDER BY id DESC'/,
  "'SELECT TOP 1 * FROM RestaurantSettings WHERE userId = @userId ORDER BY id DESC'"
);
content = content.replace(
  /const result = await pool\.request\(\)\.query\('SELECT TOP 1 \* FROM RestaurantSettings WHERE userId = @userId ORDER BY id DESC'\);/,
  "const result = await pool.request().input('userId', sql.NVarChar, userId).query('SELECT TOP 1 * FROM RestaurantSettings WHERE userId = @userId ORDER BY id DESC');"
);

replaceMethod('updateSettings', 'settings: RestaurantSettings', 'settings: RestaurantSettings, userId: string = "admin-1"');
content = content.replace(
  /await pool\.request\(\)\.input\('name', sql\.NVarChar, settings\.name\)/,
  "await pool.request().input('userId', sql.NVarChar, userId).input('name', sql.NVarChar, settings.name)"
);
content = content.replace(
  /UPDATE RestaurantSettings SET /,
  "UPDATE RestaurantSettings SET "
);
// we need to make sure the UPDATE query scopes to userId or inserts for userId
content = content.replace(
  /WHERE id = @id/,
  "WHERE userId = @userId"
);
content = content.replace(
  /INSERT INTO RestaurantSettings \(/,
  "INSERT INTO RestaurantSettings (userId, "
);
content = content.replace(
  /VALUES \(/,
  "VALUES (@userId, "
);


replaceMethod('getCategories', '', 'userId: string = "admin-1"');
content = content.replace(
  /SELECT \* FROM Categories ORDER BY \[order\] ASC/,
  "SELECT * FROM Categories WHERE userId = @userId ORDER BY [order] ASC"
);
content = content.replace(
  /await pool\.request\(\)\.query\('SELECT \* FROM Categories WHERE userId = @userId ORDER BY \[order\] ASC'\);/,
  "await pool.request().input('userId', sql.NVarChar, userId).query('SELECT * FROM Categories WHERE userId = @userId ORDER BY [order] ASC');"
);


replaceMethod('saveCategory', 'cat: any', 'cat: any, userId: string = "admin-1"');
content = content.replace(
  /await pool\.request\(\)\.input\('id', sql\.NVarChar, cat\.id\)/,
  "await pool.request().input('userId', sql.NVarChar, userId).input('id', sql.NVarChar, cat.id)"
);
content = content.replace(
  /INSERT INTO Categories \(/,
  "INSERT INTO Categories (userId, "
);
content = content.replace(
  /VALUES \(/,
  "VALUES (@userId, "
);
content = content.replace(
  /WHERE id = @id/,
  "WHERE id = @id AND userId = @userId" // this will replace in all following queries
);


replaceMethod('deleteCategory', 'id: string', 'id: string, userId: string = "admin-1"');


replaceMethod('getItems', '', 'userId: string = "admin-1"');
content = content.replace(
  /SELECT \* FROM MenuItems ORDER BY \[order\] ASC/,
  "SELECT * FROM MenuItems WHERE userId = @userId ORDER BY [order] ASC"
);
content = content.replace(
  /await pool\.request\(\)\.query\('SELECT \* FROM MenuItems WHERE userId = @userId ORDER BY \[order\] ASC'\);/,
  "await pool.request().input('userId', sql.NVarChar, userId).query('SELECT * FROM MenuItems WHERE userId = @userId ORDER BY [order] ASC');"
);

replaceMethod('saveItem', 'item: any', 'item: any, userId: string = "admin-1"');
content = content.replace(
  /INSERT INTO MenuItems \(/,
  "INSERT INTO MenuItems (userId, "
);
content = content.replace(
  /VALUES \(/,
  "VALUES (@userId, "
);

replaceMethod('updateItemPrice', 'id: string, price: number', 'id: string, price: number, userId: string = "admin-1"');
replaceMethod('deleteItem', 'id: string', 'id: string, userId: string = "admin-1"');

replaceMethod('getTables', '', 'userId: string = "admin-1"');
content = content.replace(
  /SELECT \* FROM Tables/,
  "SELECT * FROM Tables WHERE userId = @userId"
);
content = content.replace(
  /await pool\.request\(\)\.query\('SELECT \* FROM Tables WHERE userId = @userId'\);/,
  "await pool.request().input('userId', sql.NVarChar, userId).query('SELECT * FROM Tables WHERE userId = @userId');"
);

replaceMethod('addTable', 'table: any', 'table: any, userId: string = "admin-1"');
content = content.replace(
  /INSERT INTO Tables \(/,
  "INSERT INTO Tables (userId, "
);
content = content.replace(
  /VALUES \(/,
  "VALUES (@userId, "
);

replaceMethod('deleteTable', 'id: string', 'id: string, userId: string = "admin-1"');


replaceMethod('createWaiterCall', 'tableNumber: string, type: string', 'tableNumber: string, type: string, userId: string = "admin-1"');
content = content.replace(
  /INSERT INTO WaiterCalls \(/,
  "INSERT INTO WaiterCalls (userId, "
);
content = content.replace(
  /VALUES \(/,
  "VALUES (@userId, "
);

replaceMethod('getWaiterCalls', '', 'userId: string = "admin-1"');
content = content.replace(
  /SELECT \* FROM WaiterCalls ORDER BY timestamp DESC/,
  "SELECT * FROM WaiterCalls WHERE userId = @userId ORDER BY timestamp DESC"
);
content = content.replace(
  /await pool\.request\(\)\.query\('SELECT \* FROM WaiterCalls WHERE userId = @userId ORDER BY timestamp DESC'\);/,
  "await pool.request().input('userId', sql.NVarChar, userId).query('SELECT * FROM WaiterCalls WHERE userId = @userId ORDER BY timestamp DESC');"
);

replaceMethod('completeWaiterCall', 'id: string', 'id: string, userId: string = "admin-1"');


fs.writeFileSync('src/server/db.ts', content);
