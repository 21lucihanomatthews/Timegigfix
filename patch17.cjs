const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  /<ArrowDownLeft className="w-5 h-5 rotate-45" \/>/g,
  '<ArrowLeft className="w-5 h-5" />'
);

fs.writeFileSync('src/App.tsx', code);
