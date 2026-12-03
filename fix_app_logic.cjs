const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// 1. Change isLandingPage logic
content = content.replace(
  /const isAdminOpenInit = new URLSearchParams\(window\.location\.search\)\.get\('admin'\) === 'true';\n  const isLandingPage = !urlU && !isAdminOpenInit;/,
  `const isAdminOpenInit = new URLSearchParams(window.location.search).get('admin') === 'true';
  const isLandingPage = !urlU;`
);

// 2. Adjust rendering of AdminView to be outside the ternary block
content = content.replace(
  /        <LandingView \/>\n      \) : \(/,
  `        <LandingView onOpenAdmin={() => setIsAdminOpen(true)} />
      ) : (`
);

content = content.replace(
  /      \{isAdminOpen && \(\n        <AdminView[\s\S]*?onClose=\{.*?\}[\s\S]*?\/>\n      \)\}\n      <\/div>\n      \)\}/,
  `      </div>
      )}
      
      {isAdminOpen && (
        <AdminView
          settings={settings}
          categories={categories}
          items={items}
          tables={tables}
          waiterCalls={waiterCalls}
          onUpdateSettings={handleUpdateSettings}
          onSaveCategory={handleSaveCategory}
          onDeleteCategory={handleDeleteCategory}
          onSaveItem={handleSaveItem}
          onUpdateItemPrice={handleUpdateItemPrice}
          onDeleteItem={handleDeleteItem}
          onAddTable={handleAddTable}
          onDeleteTable={handleDeleteTable}
          onCompleteWaiterCall={handleCompleteWaiterCall}
          onClose={() => {
            setIsAdminOpen(false);
            if (!urlU) {
              window.history.replaceState({}, '', '/');
            } else {
              window.history.replaceState({}, '', '/?u=' + urlU);
            }
          }}
        />
      )}`
);

fs.writeFileSync('src/App.tsx', content);
