const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  /          <div className="flex items-center space-x-1">\n            <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors relative">/,
  `          <div className="flex items-center space-x-1">
            <button 
              onClick={() => setActiveTab('referrals')}
              className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors relative"
            >
              <Gift className="w-5 h-5" />
            </button>
            <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors relative">`
);

fs.writeFileSync('src/App.tsx', code);
