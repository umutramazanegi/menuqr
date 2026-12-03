const fs = require('fs');
let content = fs.readFileSync('src/server/db.ts', 'utf8');

content = content.replace(
  /async saveCategory\(cat: Category\): Promise<Category> \{/,
  "async saveCategory(cat: Category, userId: string = 'admin-1'): Promise<Category> {"
);

content = content.replace(
  /async saveItem\(item: MenuItem\): Promise<MenuItem> \{/,
  "async saveItem(item: MenuItem, userId: string = 'admin-1'): Promise<MenuItem> {"
);

fs.writeFileSync('src/server/db.ts', content);
