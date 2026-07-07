const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const warningModal = `      {/* Withdraw Warning Modal */}
      <AnimatePresence>
        {showWithdrawWarning && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: -10 }}
              className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl overflow-hidden relative"
            >
              <div className="absolute top-0 right-0 p-4">
                <button onClick={() => setShowWithdrawWarning(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mb-4 text-amber-600">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Wait! Don't miss out!</h3>
              <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                If you take the R60,00 withdrawal now, you will lose the chance to get the <strong className="text-indigo-600">25% referral topup bonus</strong> added directly to your referral profit.
              </p>
              <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 mb-6">
                <div className="text-xs text-indigo-800 font-medium text-center">
                  Encourage your referrals to top up their wallets to unlock this bonus!
                </div>
              </div>
              <div className="flex space-x-3">
                <button 
                  onClick={() => setShowWithdrawWarning(false)}
                  className="flex-1 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-bold rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    setShowWithdrawWarning(false);
                    handleRequestWithdrawal(60);
                  }}
                  className="flex-1 px-4 py-3 bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold rounded-xl transition-colors"
                >
                  Withdraw Anyway
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
`;

code = code.replace(/    <\/div>\n  \);\n\}\n/g, warningModal + '    </div>\n  );\n}\n');

fs.writeFileSync('src/App.tsx', code);
