const fs = require('fs');
let content = fs.readFileSync('src/components/LandingView.tsx', 'utf8');

// Change component signature
content = content.replace(
  /export const LandingView: React\.FC = \(\) => \{/,
  'export const LandingView: React.FC<{ onOpenAdmin: () => void }> = ({ onOpenAdmin }) => {'
);

// Replace all three a tags
content = content.replace(
  /<a href="\/\?admin=true" className="group relative px-6 py-2\.5/g,
  '<button onClick={onOpenAdmin} className="group relative px-6 py-2.5'
);
content = content.replace(
  /<\/a>\n            <\/div>\n          <\/div>\n        <\/nav>/g,
  '</button>\n            </div>\n          </div>\n        </nav>'
);

content = content.replace(
  /<a href="\/\?admin=true" className="group w-full sm:w-auto px-8 py-4/g,
  '<button onClick={onOpenAdmin} className="group w-full sm:w-auto px-8 py-4'
);
content = content.replace(
  /Panele Git\n                <\/a>/g,
  'Panele Git\n                </button>'
);

content = content.replace(
  /<a href="\/\?admin=true" className="inline-flex items-center gap-2 px-6 py-3/g,
  '<button onClick={onOpenAdmin} className="inline-flex items-center gap-2 px-6 py-3'
);
content = content.replace(
  /Yönetim Paneline Girin\n                  <ArrowRight className="w-4 h-4" \/>\n                <\/a>/g,
  'Yönetim Paneline Girin\n                  <ArrowRight className="w-4 h-4" />\n                </button>'
);


fs.writeFileSync('src/components/LandingView.tsx', content);
