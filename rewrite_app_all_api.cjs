const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// Replace all `/api/*` fetches with `/api/*?u=${u}`
// (except the ones we already modified, so we should be careful)

// We can just do a regex replace for `fetch('/api/` or `fetch(\`/api/`
content = content.replace(/fetch\('\/api\//g, "fetch(`/api/");
content = content.replace(/fetch\(\`\/api\//g, "fetch(`/api/");

// Now all are template literals: fetch(`/api/something`)
// Let's replace `/api/([^?`]+)` with `/api/$1?u=${u}`
// wait, some might have variables like `/api/categories/${id}`
// So `/api/([^?`]+)` might match `/api/categories/${id}` which is fine: `/api/categories/${id}?u=${u}`

content = content.replace(/\/api\/([a-zA-Z0-9\-\/]+)(\$\[[^\]]+\])?([a-zA-Z0-9\-\/]*)/g, (match) => {
    // We shouldn't blindly do this. Let's just do targeted replacements.
    return match;
});
fs.writeFileSync('src/App.tsx', content);
