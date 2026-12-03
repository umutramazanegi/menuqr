const fs = require('fs');
let content = fs.readFileSync('src/components/AdminView.tsx', 'utf8');

// The header of the logged-in admin view has a "Menüye Dön" button.
// Let's add a logout button next to it.
const oldHeader = `          <button
            onClick={() => {
    if (isAuthenticated) {
       // Optional: could keep session active if just closing modal. 
       // But if we want to logout, we need a separate logout button.
       // Actually onClose just closes the modal, so let's keep it as onClose.
    }
    onClose();
  }}
            className="px-3.5 py-1.5 rounded-xl bg-[#1f1d29] hover:bg-[#2c293a] text-xs font-semibold text-[#c8c0b6] transition"
          >
            Menüye Dön
          </button>`;

const newHeader = `          <div className="flex gap-2">
            <button
              onClick={() => {
                sessionStorage.removeItem('admin_user');
                setCurrentUser(null);
                
                // If they are a tenant, they should probably be kicked out to landing, but let's just close modal for now
                // Actually, if we logout we should just reset to the current menu or landing page.
                // Resetting currentUser is enough, it will show the login screen again.
              }}
              className="px-3.5 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-xs font-semibold text-red-400 transition"
            >
              Çıkış Yap
            </button>
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-xl bg-[#1f1d29] hover:bg-[#2c293a] text-xs font-semibold text-[#c8c0b6] transition"
            >
              Menüye Dön
            </button>
          </div>`;

content = content.replace(oldHeader, newHeader);

// We also need to fix the first one (İptal button in the login form) to just be onClick={onClose}
const oldCancel = `onClick={() => {
    if (isAuthenticated) {
       // Optional: could keep session active if just closing modal. 
       // But if we want to logout, we need a separate logout button.
       // Actually onClose just closes the modal, so let's keep it as onClose.
    }
    onClose();
  }}`;
content = content.replace(oldCancel, 'onClick={onClose}');

fs.writeFileSync('src/components/AdminView.tsx', content);
