const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const referralUi = `                            <>
                              <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 mb-4">
                                <div className="text-xs font-bold text-indigo-800 mb-2">Your Referral Link</div>
                                <div className="flex items-center space-x-2">
                                  <div className="flex-1 bg-white border border-indigo-200 rounded-lg px-3 py-2 text-[10px] font-mono text-gray-600 truncate">
                                    https://luciano.app/join?ref={personalRef}
                                  </div>
                                  <button 
                                    onClick={() => {
                                      navigator.clipboard.writeText(\`https://luciano.app/join?ref=\${personalRef}\`);
                                      addNotification("Referral link copied to clipboard!", "success");
                                    }}
                                    className="bg-indigo-600 text-white p-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                                  >
                                    <Copy className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                              <div className="flex items-center justify-between text-sm mb-1">
                                <span className="text-gray-600">Referrals Progress</span>
                                <span className="font-medium">{referredCount} / 15 users</span>
                              </div>
                              <div className="w-full bg-gray-100 rounded-full h-2">
                                <div 
                                  className="bg-indigo-600 h-2 rounded-full transition-all duration-500" 
                                  style={{ width: \`\${(referredCount / 15) * 100}%\` }}
                                />
                              </div>
                            </>`;

code = code.replace(
  /                            <>\n                              <div className="flex items-center justify-between text-sm mb-1">\n                                <span className="text-gray-600">Referrals Progress<\/span>\n                                <span className="font-medium">\{referredCount\} \/ 15 users<\/span>\n                              <\/div>\n                              <div className="w-full bg-gray-100 rounded-full h-2">\n                                <div \n                                  className="bg-indigo-600 h-2 rounded-full transition-all duration-500" \n                                  style=\{\{ width: \`\\\$\{\(referredCount \/ 15\) \* 100\}%\` \}\}\n                                \/>\n                              <\/div>\n                            <\/>/,
  referralUi
);

fs.writeFileSync('src/App.tsx', code);
