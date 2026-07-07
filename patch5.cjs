const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(/                  onClearInitialContact=\{\(\) => \{\n                    setChatInitialContact\(null\);\n                    setChatInitialMessage\(''\);\n                  \}\}\n                \/>/g, 
`                  onClearInitialContact={() => {
                    setChatInitialContact(null);
                    setChatInitialMessage('');
                  }}
                  soundEnabled={soundEnabled}
                />`);

fs.writeFileSync('src/App.tsx', code);
