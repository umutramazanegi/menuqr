const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(
  /fetch\('\/api\/waiter-call'/,
  "fetch(`/api/waiter-call?u=${new URLSearchParams(window.location.search).get('u') || 'admin'}`"
);

fs.writeFileSync('src/App.tsx', content);
