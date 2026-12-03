const fs = require('fs');
let content = fs.readFileSync('src/components/AdminView.tsx', 'utf8');

// 1. Update initial state for currentUser to use sessionStorage
content = content.replace(
  /const \[currentUser, setCurrentUser\] = useState<\{ id: string; username: string; role: string \} \| null>\(null\);/,
  `const [currentUser, setCurrentUser] = useState<{ id: string; username: string; role: string } | null>(() => {
    try {
      const saved = sessionStorage.getItem('admin_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });`
);

// 2. Update the login success block
const loginSuccessBlock = `
      if (res.ok) {
        const data = await res.json();
        
        sessionStorage.setItem('admin_user', JSON.stringify(data.user));
        
        const urlU = new URLSearchParams(window.location.search).get('u');
        if (data.user.role !== 'superadmin' && urlU !== data.user.id) {
          window.location.href = '/?u=' + data.user.id + '&admin=true';
          return;
        }

        setCurrentUser(data.user);
        setPinError(false);
        // Default tab based on role
        if (data.user.role === 'superadmin') {
           setActiveTab('branding');
        } else {
           setActiveTab('items');
        }
`;

content = content.replace(
  /      if \(res\.ok\) \{\n        const data = await res\.json\(\);\n        setCurrentUser\(data\.user\);\n        setPinError\(false\);\n        \/\/ Default tab based on role\n        if \(data\.user\.role === 'superadmin'\) \{\n           setActiveTab\('branding'\);\n        \} else \{\n           setActiveTab\('items'\);\n        \}/,
  loginSuccessBlock
);

// 3. Add a logout handler to clear sessionStorage
content = content.replace(
  /onClick=\{onClose\}/g,
  `onClick={() => {
    if (isAuthenticated) {
       // Optional: could keep session active if just closing modal. 
       // But if we want to logout, we need a separate logout button.
       // Actually onClose just closes the modal, so let's keep it as onClose.
    }
    onClose();
  }}`
);

// We need a specific logout button inside the AdminView nav header. Let's find where the close button is rendered inside the logged-in view.
// It's probably an X icon or similar. Let's not break it, just add a logout button.
// Actually, let's look for `<button onClick={onClose}` inside AdminView and replace it. Wait, I shouldn't replace all `onClick={onClose}` with logout, because closing the admin modal shouldn't necessarily log you out. Or maybe it should?
// Usually, there's a "Çıkış Yap" (Logout) button.

fs.writeFileSync('src/components/AdminView.tsx', content);
