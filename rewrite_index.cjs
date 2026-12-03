const fs = require('fs');
let content = fs.readFileSync('index.html', 'utf8');

content = content.replace(
  /<title>SİDEM Cafe \| QR Menü<\/title>/,
  '<title>RestoQR | Yeni Nesil QR Menü</title>\n    <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23e5a962\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z\'/%3E%3Cline x1=\'6\' y1=\'17\' x2=\'18\' y2=\'17\'/%3E%3C/svg%3E" />'
);
content = content.replace(
  /<meta name="description" content="SİDEM Cafe Dijital QR Menü & Sipariş Sistemi" \/>/,
  '<meta name="description" content="RestoQR Dijital QR Menü & Restoran Yönetim Sistemi" />'
);

fs.writeFileSync('index.html', content);
