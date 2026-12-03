const fs = require('fs');
let content = fs.readFileSync('src/server/db.ts', 'utf8');

content = content.replace(
  /async updateSettings\(settings: Partial<RestaurantSettings>\): Promise<RestaurantSettings> \{/,
  "async updateSettings(settings: Partial<RestaurantSettings>, userId: string = 'admin-1'): Promise<RestaurantSettings> {"
);

content = content.replace(
  /async saveCategory\(cat: any\): Promise<Category> \{/,
  "async saveCategory(cat: any, userId: string = 'admin-1'): Promise<Category> {"
);

content = content.replace(
  /async saveItem\(item: any\): Promise<MenuItem> \{/,
  "async saveItem(item: any, userId: string = 'admin-1'): Promise<MenuItem> {"
);

content = content.replace(
  /async addTable\(table: TableItem\): Promise<TableItem> \{/,
  "async addTable(table: TableItem, userId: string = 'admin-1'): Promise<TableItem> {"
);

content = content.replace(
  /async createWaiterCall\(tableNumber: string, type: 'waiter' \| 'bill'\): Promise<WaiterCall> \{/,
  "async createWaiterCall(tableNumber: string, type: 'waiter' | 'bill', userId: string = 'admin-1'): Promise<WaiterCall> {"
);

fs.writeFileSync('src/server/db.ts', content);
