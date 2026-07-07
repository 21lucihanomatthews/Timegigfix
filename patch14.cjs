const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  /      <main className=\{\`flex flex-col flex-1 \$\{activeTab === 'chat' \? 'overflow-hidden' : 'overflow-y-auto p-4 sm:p-6'\}\`\}>\n        <div className=\{\`\$\{activeTab === 'chat' \? 'h-full flex flex-col' : 'max-w-xl mx-auto'\}\`\}>/g,
  `      <main className={\`flex flex-col flex-1 \${activeTab === 'chat' || activeTab === 'referrals' ? 'overflow-hidden' : 'overflow-y-auto p-4 sm:p-6'}\`}>
        <div className={\`\${activeTab === 'chat' || activeTab === 'referrals' ? 'h-full flex flex-col' : 'max-w-xl mx-auto w-full'}\`}>`
);

fs.writeFileSync('src/App.tsx', code);
