const fs = require('fs');
let code = fs.readFileSync('src/components/Chat.tsx', 'utf8');

code = code.replace(/    setInput\(''\);\n    setIsEmojiPickerOpen\(false\);\n  \};/g, 
`    setInput('');
    setIsEmojiPickerOpen(false);
    if (soundEnabled) {
      try {
        const audio = new Audio('/notification.mp3');
        audio.play().catch(() => {});
      } catch (e) {}
    }
  };`);

fs.writeFileSync('src/components/Chat.tsx', code);
