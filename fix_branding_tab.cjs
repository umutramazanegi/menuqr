const fs = require('fs');
let content = fs.readFileSync('src/components/AdminView.tsx', 'utf8');

// The branding tab is currently superadmin only:
// ...(isSuperAdmin ? [{ id: 'branding', label: 'Restoran & Marka', icon: Settings }] : []),
// Let's change it so everyone can see it.

content = content.replace(
  /\.\.\.\(isSuperAdmin \? \[\{ id: 'branding', label: 'Restoran & Marka', icon: Settings \}\] : \[\]\),/g,
  "{ id: 'branding', label: 'Restoran & Marka', icon: Settings },"
);

// We also need to check where the content for 'branding' is rendered, to make sure it's not guarded by isSuperAdmin.
fs.writeFileSync('src/components/AdminView.tsx', content);
