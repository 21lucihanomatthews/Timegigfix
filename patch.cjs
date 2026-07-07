const fs = require('fs');
let code = fs.readFileSync('src/components/Chat.tsx', 'utf8');

const target = `  const sendMessage = (text: string, image?: string) => {
    if (!text.trim() && !image) return;
    if (editingMessageId) {
      setMessages(messages.map(m => m.id === editingMessageId ? {...m, text} : m));
      setEditingMessageId(null);
    } else {
      setMessages([...messages, { 
        id: \`\${Date.now()}-\${Math.random()}\`, 
        senderId: 'user', 
        sender: CURRENT_USER, 
        text, 
        image, 
        recipientId: selectedContact?.id
      }]);
    }
    setInput('');
    setIsEmojiPickerOpen(false);
  };`;

const replacement = `  const sendMessage = (text: string, image?: string) => {
    if (!text.trim() && !image) return;
    if (editingMessageId) {
      setMessages(messages.map(m => m.id === editingMessageId ? {...m, text} : m));
      setEditingMessageId(null);
    } else {
      const newMessageId = \`\${Date.now()}-\${Math.random()}\`;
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
      }, 3000);
    }
    setInput('');
    setIsEmojiPickerOpen(false);
  };`;

fs.writeFileSync('src/components/Chat.tsx', code.replace(target, replacement));
