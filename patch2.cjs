const fs = require('fs');
let code = fs.readFileSync('src/components/Chat.tsx', 'utf8');

code = code.replace(/setMessages\(\[\.\.\.messages, \{\s*id: `\$\{Date\.now\(\)\}-\$\{Math\.random\(\)\}`,\s*senderId: 'user',\s*sender: CURRENT_USER,\s*text,\s*image,\s*recipientId: selectedContact\?\.id\s*\}\]\);/g, 
`const newMessageId = \`\${Date.now()}-\${Math.random()}\`;
      setMessages([...messages, { 
        id: newMessageId, 
        senderId: 'user', 
        sender: CURRENT_USER, 
        text, 
        image, 
        recipientId: selectedContact?.id,
        read: false
      }]);

      setTimeout(() => {
        setMessages(prev => prev.map(m => m.id === newMessageId ? { ...m, read: true } : m));
      }, 3000);`);

fs.writeFileSync('src/components/Chat.tsx', code);
