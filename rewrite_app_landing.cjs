const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// Add import
content = content.replace(
  /import { WaiterCallModal } from '.\/components\/WaiterCallModal';/,
  "import { WaiterCallModal } from './components/WaiterCallModal';\nimport { LandingView } from './components/LandingView';"
);

// Replace App function start
content = content.replace(
  /export function App\(\) \{\n  const u = new URLSearchParams\(window.location.search\).get\('u'\) \|\| 'admin-1';/,
  `export function App() {
  const urlU = new URLSearchParams(window.location.search).get('u');
  const isAdminOpenInit = new URLSearchParams(window.location.search).get('admin') === 'true';
  const isLandingPage = !urlU && !isAdminOpenInit;
  const u = urlU || 'admin-1';`
);

// Update isAdminOpen useState
content = content.replace(
  /const \[isAdminOpen, setIsAdminOpen\] = useState\(false\);/,
  "const [isAdminOpen, setIsAdminOpen] = useState(isAdminOpenInit);"
);

// We need to return LandingView if isLandingPage
content = content.replace(
  /return \(\n    <div className="min-h-screen bg-app-bg text-app-text font-inter pb-20 selection:bg-brand-primary selection:text-white">/,
  `return (
    <>
      {isLandingPage ? (
        <LandingView />
      ) : (
        <div className="min-h-screen bg-app-bg text-app-text font-inter pb-20 selection:bg-brand-primary selection:text-white">`
);

// Close the tag at the end
content = content.replace(
  /<\/div>\n  \);\n\}/,
  "      </div>\n      )}\n    </>\n  );\n}"
);

fs.writeFileSync('src/App.tsx', content);
