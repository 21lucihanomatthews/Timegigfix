const fs = require('fs');
let code = fs.readFileSync('src/components/Chat.tsx', 'utf8');

code = code.replace(/  React\.useEffect\(\(\) => \{\n    if \(selectedContact\) \{\n      setMessages\(prev => \{\n        let changed = false;\n        const next = prev\.map\(m => \{\n          if \(m\.senderId === selectedContact\.id && !m\.read\) \{\n            changed = true;\n            return \{ \.\.\.m, read: true \};\n          \}\n          return m;\n        \}\);\n        return changed \? next : prev;\n      \}\);\n    \}\n  \}, \[selectedContact\]\);/g, 
`  React.useEffect(() => {
    if (selectedContact) {
      setMessages(prev => {
        let changed = false;
        const next = prev.map(m => {
          if (m.senderId === selectedContact.id && !m.read) {
            changed = true;
            return { ...m, read: true };
          }
          return m;
        });
        return changed ? next : prev;
      });
    }
  }, [selectedContact, messages.length]);`);

fs.writeFileSync('src/components/Chat.tsx', code);
