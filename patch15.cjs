const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  /            \) : activeTab === 'referrals' \? \(\n              <motion\.div \n                key="referrals"\n                initial=\{\{ opacity: 0, y: 10 \}\}\n                animate=\{\{ opacity: 1, y: 0 \}\}\n                exit=\{\{ opacity: 0, y: -10 \}\}\n                className="space-y-6"\n              >/g,
  `            ) : activeTab === 'referrals' ? (
              <motion.div 
                key="referrals"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6 h-full overflow-y-auto p-4 sm:p-6 bg-slate-50"
              >`
);

fs.writeFileSync('src/App.tsx', code);
