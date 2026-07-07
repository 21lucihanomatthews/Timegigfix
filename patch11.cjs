const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  /  const choosePath = \((path: 'topup' | 'referral')\) => \{\n    setSelectedPath\(path\);\n    if \(path === 'topup'\) \{\n      setActiveTab\('wallet'\);\n      addNotification\("You've chosen the Topup path\. Please select a package to begin\.", "info"\);\n    \}\n  \};/g,
  `  const choosePath = (path: 'topup' | 'referral') => {
    setSelectedPath(path);
    if (path === 'topup') {
      setActiveTab('wallet');
      addNotification("You've chosen the Topup path. Please select a package to begin.", "info");
    } else if (path === 'referral') {
      if (!personalRef) setPersonalRef(generatePersonalRef());
      addNotification("You've chosen the Referral path. Share your link to start earning!", "info");
    }
  };`
);

fs.writeFileSync('src/App.tsx', code);
