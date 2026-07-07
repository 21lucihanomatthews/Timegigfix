const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Add state
code = code.replace(
  /  const \[showCreationForm, setShowCreationForm\] = useState\(false\);/,
  `  const [showCreationForm, setShowCreationForm] = useState(false);
  const [showWithdrawWarning, setShowWithdrawWarning] = useState(false);`
);

// Add onClick to Withdraw button
code = code.replace(
  /(\s*)<button\s*disabled=\{referredCount < 10\}\s*className=\{\`px-4 py-1\.5 rounded-lg text-xs font-bold transition-all \$\{referredCount >= 10 \? 'bg-indigo-600 text-white shadow-sm' : 'bg-gray-100 text-gray-400 cursor-not-allowed'\}\`\}\s*>\s*Withdraw\s*<\/button>/g,
  `$1<button 
$1  onClick={() => setShowWithdrawWarning(true)}
$1  disabled={referredCount < 10}
$1  className={\`px-4 py-1.5 rounded-lg text-xs font-bold transition-all \${referredCount >= 10 ? 'bg-indigo-600 text-white shadow-sm' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}\`}
$1>
$1  Withdraw
$1</button>`
);

fs.writeFileSync('src/App.tsx', code);
