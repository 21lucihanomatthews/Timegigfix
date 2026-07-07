const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Ensure personalRef is generated for both paths
code = code.replace(
  /  const choosePath = \(\(path: 'topup' \| 'referral'\)\) => \{\n    setSelectedPath\(path\);\n    if \(path === 'topup'\) \{\n      setActiveTab\('wallet'\);\n      addNotification\("You've chosen the Topup path\. Please select a package to begin\.", "info"\);\n    \} else if \(path === 'referral'\) \{\n      if \(!personalRef\) setPersonalRef\(generatePersonalRef\(\)\);\n      addNotification\("You've chosen the Referral path\. Share your link to start earning!", "info"\);\n    \}\n  \};/g,
  `  const choosePath = (path: 'topup' | 'referral') => {
    setSelectedPath(path);
    if (!personalRef) setPersonalRef(generatePersonalRef());
    if (path === 'topup') {
      setActiveTab('wallet');
      addNotification("You've chosen the Topup path. Please select a package to begin.", "info");
    } else if (path === 'referral') {
      addNotification("You've chosen the Referral path. Share your link to start earning!", "info");
    }
  };`
);

// Move the referral link block outside the conditional so it displays for both
const targetUI = `                        <div className="space-y-4">
                          {selectedPath === 'referral' ? (
                            <>
                              <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 mb-4">
                                <div className="text-xs font-bold text-indigo-800 mb-2">Your Referral Link</div>
                                <div className="flex items-center space-x-2">
                                  <div className="flex-1 bg-white border border-indigo-200 rounded-lg px-3 py-2 text-[10px] font-mono text-gray-600 truncate">
                                    https://luciano.app/join?ref={personalRef || currentUser?.email?.split('@')[0]}
                                  </div>
                                  <button 
                                    onClick={() => {
                                      navigator.clipboard.writeText(\`https://luciano.app/join?ref=\${personalRef || currentUser?.email?.split('@')[0]}\`);
                                      addNotification("Referral link copied to clipboard!", "success");
                                    }}
                                    className="bg-indigo-600 text-white p-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm flex-shrink-0"
                                  >
                                    <Copy className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                              <div className="flex items-center justify-between text-sm mb-1">`;

const replacementUI = `                        <div className="space-y-4">
                          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 mb-4">
                            <div className="text-xs font-bold text-indigo-800 mb-2">Your Referral Link</div>
                            <div className="flex items-center space-x-2">
                              <div className="flex-1 bg-white border border-indigo-200 rounded-lg px-3 py-2 text-[10px] font-mono text-gray-600 truncate">
                                https://luciano.app/join?ref={personalRef || currentUser?.email?.split('@')[0]}
                              </div>
                              <button 
                                onClick={() => {
                                  navigator.clipboard.writeText(\`https://luciano.app/join?ref=\${personalRef || currentUser?.email?.split('@')[0]}\`);
                                  addNotification("Referral link copied to clipboard!", "success");
                                }}
                                className="bg-indigo-600 text-white p-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm flex-shrink-0"
                              >
                                <Copy className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          {selectedPath === 'referral' ? (
                            <>
                              <div className="flex items-center justify-between text-sm mb-1">`;

code = code.replace(targetUI, replacementUI);

fs.writeFileSync('src/App.tsx', code);
