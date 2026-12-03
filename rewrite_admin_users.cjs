const fs = require('fs');
let content = fs.readFileSync('src/components/AdminView.tsx', 'utf8');

content = content.replace(
  /<p className="text-xs text-\[#8c847d\] mt-1">Rol: \{u\.role === 'superadmin' \? 'Ana Admin' : 'Personel'\}<\/p>/g,
  `<p className="text-xs text-[#8c847d] mt-1">Rol: {u.role === 'superadmin' ? 'Ana Admin' : 'Personel'}</p>
                  <div className="mt-2 text-xs">
                    <a href={"/?u=" + u.id} target="_blank" rel="noreferrer" className="text-[#e5a962] hover:underline flex items-center gap-1">
                      <QrCode className="w-3 h-3" />
                      QR Menü Sayfasına Git
                    </a>
                  </div>`
);

fs.writeFileSync('src/components/AdminView.tsx', content);
