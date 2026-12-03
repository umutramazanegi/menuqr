const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(
  /return \(\n    <div className="min-h-screen bg-\[\#0c0c0e\] text-\[\#f3f3f6\] flex flex-col selection:bg-\[\#e5a962\]\/30 selection:text-\[\#f5c278\]">/,
  `return (
    <>
      {isLandingPage ? (
        <LandingView />
      ) : (
        <div className="min-h-screen bg-[#0c0c0e] text-[#f3f3f6] flex flex-col selection:bg-[#e5a962]/30 selection:text-[#f5c278]">`
);

fs.writeFileSync('src/App.tsx', content);
