const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Hide top bar for referrals
code = code.replace(
  /      \{\/\* Top Bar \*\/}\n      \{activeTab !== 'chat' && \(/,
  '      {/* Top Bar */}\n      {activeTab !== \'chat\' && activeTab !== \'referrals\' && ('
);

// Hide bottom bar for referrals
code = code.replace(
  /      \{\/\* Bottom Menu \*\/}\n      \{\!viewingPop && activeTab !== 'chat' && \(/,
  '      {/* Bottom Menu */}\n      {!viewingPop && activeTab !== \'chat\' && activeTab !== \'referrals\' && ('
);

// Add header to referrals
const referralsHeader = `              <motion.div 
                key="referrals"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="h-full flex flex-col bg-slate-50"
              >
                {/* Referrals Header */}
                <div className="bg-indigo-600 text-white px-4 py-3 flex items-center shadow-sm shrink-0 sticky top-0 z-40">
                  <button 
                    onClick={() => setActiveTab('gigs')}
                    className="p-2 -ml-2 hover:bg-white/10 rounded-full transition-colors mr-2"
                  >
                    <ArrowDownLeft className="w-5 h-5 rotate-45" />
                  </button>
                  <h1 className="font-bold text-lg">Referral Program</h1>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
`;

code = code.replace(
  /              <motion\.div \n                key="referrals"\n                initial=\{\{ opacity: 0, y: 10 \}\}\n                animate=\{\{ opacity: 1, y: 0 \}\}\n                exit=\{\{ opacity: 0, y: -10 \}\}\n                className="space-y-6 h-full overflow-y-auto p-4 sm:p-6 bg-slate-50"\n              >/,
  referralsHeader
);

// Close the inner div
code = code.replace(
  /                      <\/div>\n                    \)\}\n                  <\/div>\n                \)\}\n              <\/motion\.div>/,
  `                      </div>
                    )}
                  </div>
                )}
                </div>
              </motion.div>`
);

fs.writeFileSync('src/App.tsx', code);
