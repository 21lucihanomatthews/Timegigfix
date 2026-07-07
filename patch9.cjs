const fs = require('fs');
let code = fs.readFileSync('src/components/Chat.tsx', 'utf8');

code = code.replace(
  /      setTimeout\(\(\) => \{\n        setMessages\(prev => prev\.map\(m => m\.id === newMessageId \? \{ \.\.\.m, read: true \} : m\)\);\n      \}, 3000\);\n    \}\n    setInput\(''\);\n    setIsEmojiPickerOpen\(false\);\n    if \(soundEnabled\) \{\n      try \{\n        const audio = new Audio\('\/notification\.mp3'\);\n        audio\.play\(\)\.catch\(\(\) => \{\}\);\n      \} catch \(e\) \{\}\n    \}\n  \};/g,
  `      setTimeout(() => {
        setMessages(prev => {
          const markedRead = prev.map(m => m.id === newMessageId ? { ...m, read: true } : m);
          const replyId = \`\${Date.now()}-\${Math.random()}\`;
          return [...markedRead, {
            id: replyId,
            senderId: selectedContact?.id || 'support',
            sender: selectedContact || SUPPORT_USER,
            text: 'I received your message!',
            recipientId: 'user',
            read: true
          }];
        });
        if (soundEnabled) {
          try {
            const audio = new Audio('/notification.mp3');
            audio.play().catch(() => {});
          } catch (e) {}
        }
      }, 3000);
    }
    setInput('');
    setIsEmojiPickerOpen(false);
  };`
);

fs.writeFileSync('src/components/Chat.tsx', code);
