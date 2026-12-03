const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(/fetch\('\/api\/menu'\)/, "fetch(`/api/menu?u=${u}`)");
content = content.replace(/fetch\('\/api\/waiter-calls'\)/, "fetch(`/api/waiter-calls?u=${u}`)");
content = content.replace(/fetch\('\/api\/settings'/, "fetch(`/api/settings?u=${u}`");
content = content.replace(/fetch\('\/api\/categories'/, "fetch(`/api/categories?u=${u}`");
content = content.replace(/fetch\(\`\/api\/categories\/\$\{id\}\`/, "fetch(`/api/categories/${id}?u=${u}`");
content = content.replace(/fetch\('\/api\/items'/, "fetch(`/api/items?u=${u}`");
content = content.replace(/fetch\(\`\/api\/items\/\$\{id\}\/price\`/, "fetch(`/api/items/${id}/price?u=${u}`");
content = content.replace(/fetch\(\`\/api\/items\/\$\{id\}\`/, "fetch(`/api/items/${id}?u=${u}`");
content = content.replace(/fetch\('\/api\/tables'/, "fetch(`/api/tables?u=${u}`");
content = content.replace(/fetch\(\`\/api\/tables\/\$\{id\}\`/, "fetch(`/api/tables/${id}?u=${u}`");
content = content.replace(/fetch\(\`\/api\/waiter-calls\/\$\{id\}\/complete\`/, "fetch(`/api/waiter-calls/${id}/complete?u=${u}`");

fs.writeFileSync('src/App.tsx', content);
