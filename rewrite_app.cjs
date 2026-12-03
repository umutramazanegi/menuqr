const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// We need to inject user extraction
// Let's replace the data fetch block

content = content.replace(
  /const fetchMenu = async \(\) => \{[\s\S]*?try \{[\s\S]*?const res = await fetch\('\/api\/menu'\);/,
  "const u = new URLSearchParams(window.location.search).get('u') || 'admin';\n\n  const fetchMenu = async () => {\n    try {\n      const res = await fetch(`/api/menu?u=${u}`);"
);

content = content.replace(
  /<WaiterCallModal[\s\S]*?tableNumber=\{tableNumber\}[\s\S]*?\/>/,
  "<WaiterCallModal\n        isOpen={isWaiterCallOpen}\n        onClose={() => setIsWaiterCallOpen(false)}\n        tableNumber={tableNumber}\n        tenantId={new URLSearchParams(window.location.search).get('u') || 'admin'}\n      />"
);

// We need to pass the tenantId / userId down to WaiterCallModal maybe? Wait, let's see WaiterCallModal.
fs.writeFileSync('src/App.tsx', content);
