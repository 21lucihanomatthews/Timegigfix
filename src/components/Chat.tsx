import React, { useState, useEffect, useRef } from 'react';
import { Send, User as UserIcon, Smile, X, ArrowLeft, Image as ImageIcon, Search, Users, UserPlus, UserCheck, Eye, Trash2, MessageSquare, Check, ShieldAlert, Sparkles, AlertCircle, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfileModal } from './UserProfileModal';
import { User, FriendRequest } from '../types';
import { supabase } from '../lib/supabase';

interface Message {
  id: string;
  senderId: string;
  sender?: User;
  text: string;
  image?: string;
  reaction?: string;
  recipientId: string;
  read: boolean;
  created_at?: string;
}

const SUPPORT_USER: User = { id: 'support', name: 'Support', avatar: 'https://i.pravatar.cc/150?u=support', bio: 'I am here to help you with anything you need.' };
const CURRENT_USER: User = { id: 'user', name: 'You', avatar: 'https://i.pravatar.cc/150?u=user', bio: 'Just a regular user.' };

export function Chat({ 
  onBack, 
  friends, 
  users, 
  requests, 
  addFriend, 
  acceptRequest, 
  rejectRequest, 
  deleteFriend,
  currentUser,
  initialContact = null,
  initialMessage = '',
  onClearInitialContact,
  soundEnabled = true
}: { 
  onBack: () => void, 
  friends: User[], 
  users: User[], 
  requests: FriendRequest[], 
  addFriend: (u: string) => void, 
  acceptRequest: (r: string) => void, 
  rejectRequest: (r: string) => void, 
  deleteFriend: (f: string) => void,
  currentUser: User,
  initialContact?: User | null,
  initialMessage?: string,
  onClearInitialContact?: () => void,
  soundEnabled?: boolean
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [blockedUsers, setBlockedUsers] = useState<string[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
  const [actionMenu, setActionMenu] = useState<{messageId: string, x: number, y: number} | null>(null);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const pressTimer = useRef<NodeJS.Timeout | null>(null);
  const [selectedContact, setSelectedContact] = useState<User | null>(null);
  
  const [activeTab, setActiveTab] = useState<'friends' | 'requests' | 'discover'>('friends');
  const [searchQuery, setSearchQuery] = useState('');

  const contacts = friends;

  // Fetch messages from Supabase
  const fetchMessages = async () => {
    if (!currentUser) return;
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .or(`sender_id.eq.${currentUser.id},recipient_id.eq.${currentUser.id}`)
        .order('created_at', { ascending: true });

      if (error) throw error;
      
      if (data) {
        const mappedMessages: Message[] = data.map((m: any) => ({
          id: m.id,
          senderId: m.sender_id,
          recipientId: m.recipient_id,
          text: m.text,
          image: m.image,
          reaction: m.reaction,
          read: m.read,
          created_at: m.created_at
        }));
        setMessages(mappedMessages);
      }
    } catch (err: any) {
      console.error('Error fetching messages:', err.message || err);
      // alert('Failed to fetch messages: ' + (err.message || 'Unknown error'));
    }
  };

  useEffect(() => {
    fetchMessages();

    // Subscribe to new messages
    const channel = supabase
      .channel('public:messages')
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'messages',
        filter: `recipient_id=eq.${currentUser.id}`
      }, (payload) => {
        const newMessage: Message = {
          id: payload.new.id,
          senderId: payload.new.sender_id,
          recipientId: payload.new.recipient_id,
          text: payload.new.text,
          image: payload.new.image,
          reaction: payload.new.reaction,
          read: payload.new.read,
          created_at: payload.new.created_at
        };
        setMessages(prev => {
          if (prev.some(m => m.id === newMessage.id)) return prev;
          return [...prev, newMessage];
        });

        if (soundEnabled && payload.new.sender_id !== currentUser.id) {
          try {
            const audio = new Audio('/notification.mp3');
            audio.play().catch(() => {});
          } catch (e) {}
        }
      })
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'messages',
        filter: `recipient_id=eq.${currentUser.id}`
      }, (payload) => {
        setMessages(prev => prev.map(m => m.id === payload.new.id ? { ...m, read: payload.new.read, reaction: payload.new.reaction } : m));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser.id]);

  useEffect(() => {
    if (initialContact) {
      setSelectedContact(initialContact);
      if (initialMessage) {
        // Only send if not already sent recently (to avoid duplicates on remount)
        const checkAndSend = async () => {
          const { data } = await supabase
            .from('messages')
            .select('id')
            .eq('sender_id', currentUser.id)
            .eq('recipient_id', initialContact.id)
            .eq('text', initialMessage)
            .limit(1);
          
          if (!data || data.length === 0) {
            await sendMessage(initialMessage);
          }
        };
        checkAndSend();
      }
      if (onClearInitialContact) {
        onClearInitialContact();
      }
    }
  }, [initialContact, initialMessage, onClearInitialContact, currentUser.id]);

  useEffect(() => {
    if (selectedContact) {
      // Mark messages as read
      const markAsRead = async () => {
        const unreadIds = messages
          .filter(m => m.senderId === selectedContact.id && !m.read)
          .map(m => m.id);
        
        if (unreadIds.length > 0) {
          await supabase
            .from('messages')
            .update({ read: true })
            .in('id', unreadIds);
          
          setMessages(prev => prev.map(m => unreadIds.includes(m.id) ? { ...m, read: true } : m));
        }
      };
      markAsRead();
    }
  }, [selectedContact, messages.length]);

  const startPress = (e: React.MouseEvent | React.TouchEvent, messageId: string) => {
    pressTimer.current = setTimeout(() => {
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      setActionMenu({ messageId, x: clientX, y: clientY });
    }, 1000);
  };

  const endPress = () => {
    if (pressTimer.current) clearTimeout(pressTimer.current);
  };

  const deleteMessage = async (id: string) => {
    const { error } = await supabase
      .from('messages')
      .delete()
      .eq('id', id);
    
    if (!error) {
      setMessages(messages.filter(m => m.id !== id));
    }
    setActionMenu(null);
  };

  const reactToMessage = async (id: string, emoji: string) => {
    const { error } = await supabase
      .from('messages')
      .update({ reaction: emoji })
      .eq('id', id);

    if (!error) {
      setMessages(messages.map(m => m.id === id ? { ...m, reaction: emoji } : m));
    }
    setActionMenu(null);
  };

  const editMessage = (id: string) => {
    setEditingMessageId(id);
    setInput(messages.find(m => m.id === id)?.text || '');
    setActionMenu(null);
  };

  const emojiCategories: Record<string, string[]> = {
    Smileys: ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣', '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓', '🤗', '🤔', '🤭', '🤫', '🤥', '😶', '😐', '😑', '😬', '🙄', '😯', '😦', '😧', '😮', '😲', '🥱', '😴', '🤤', '😪', '😵', '🤐', '🥴', '🤢', '🤮', '🤧', '😷', '🤒', '🤕', '🤑', '🤠', '😈', '👿', '👹', '👺', '🤡', '💩', '👻', '💀', '☠️', '👽', '👾', '🤖', '🎃'],
    People: ['😺', '😸', '😹', '😻', '😼', '😽', '🙀', '😿', '😾', '🤲', '👐', '🙌', '👏', '🤝', '👍', '👎', '👊', '✊', '🤛', '🤜', '🤞', '✌️', '🤟', '🤘', '👌', '🤏', '👈', '👉', '👆', '👇', '☝️', '✋', '🤚', '🖐️', '🖖', '👋', '🤙', '💪', '🖕', '✍️', '🙏', '🫵', '🦶', '🦵', '🦿', '💄', '💋', '👄', '🦷', '👅', '👂', '🦻', '👃', '👣', '👁️', '👀', '🧠', '🗣️', '👤', '👥', '🫂', '👶', '👧', '🧒', '👦', '👩', '🧑', '👨', '👩‍🦱', '🧑‍🦱', '👨‍🦱', '👩‍🦰', '🧑‍🦰', '👨‍🦰', '👱‍♀️', '👱', '👱‍♂️', '👩‍🦳', '🧑‍🦳', '👨‍🦳', '👩‍🦲', '🧑‍🦲', '👨‍🦲', '🧔', '👵', '🧓', '👴', '👲', '👩‍⚕️', '🧑‍⚕️', '👨‍⚕️', '👩‍🎓', '🧑‍🎓', '👨‍🎓', '👩‍🏫', '🧑‍🏫', '👨‍🏫', '👩‍⚖️', '🧑‍⚖️', '👨‍⚖️', '👩‍🌾', '🧑‍🌾', '👨‍🌾', '👩‍🍳', '🧑‍🍳', '👨‍🍳', '👩‍🔧', '🧑‍🔧', '👨‍🔧', '👩‍🏭', '🧑‍🏭', '👨‍🏭', '👩‍💼', '🧑‍💼', '👨‍💼', '👩‍🔬', '🧑‍🔬', '👨‍🔬', '👩‍💻', '🧑‍💻', '👨‍💻', '👩‍🎤', '🧑‍🎤', '👨‍🎤', '👩‍🎨', '🧑‍🎨', '👨‍🎨', '👩‍✈️', '🧑‍✈️', '👨‍✈️', '👩‍🚀', '🧑‍🚀', '👨‍🚀', '👩‍🚒', '🧑‍🚒', '👨‍🚒', '👮‍♀️', '👮', '👮‍♂️', '🕵️‍♀️', '🕵️', '🕵️‍♂️', '💂‍♀️', '💂', '💂‍♂️', '🥷', '👷‍♀️', '👷', '👷‍♂️', '🤴', '👸', '👳‍♀️', '👳', '👳‍♂️', '🧕', '🤵‍♀️', '🤵', '🤵‍♂️', '👰‍♀️', '👰', '👰‍♂️', '🤰', '🤱', '🎅', '🤶', '🧑‍🎄', '🦸‍♀️', '🦸', '🦸‍♂️', '🦹‍♀️', '🦹', '🦹‍♂️', '🧙‍♀️', '🧙', '🧙‍♂️', '🧝‍♀️', '🧝', '🧝‍♂️', '🧛‍♀️', '🧛', '🧛‍♂️', '🧜‍♀️', '🧜', '🧜‍♂️', '🧚‍♀️', '🧚', '🧚‍♂️', '👼', '🙇‍♀️', '🙇', '🙇‍♂️', '💁‍♀️', '💁', '💁‍♂️', '🙅‍♀️', '🙅', '🙅‍♂️', '🙆‍♀️', '🙆', '🙆‍♂️', '🙋‍♀️', '🙋', '🙋‍♂️', '🧏‍♀️', '🧏', '🧏‍♂️', '🤦‍♀️', '🤦', '🤦‍♂️', '🤷‍♀️', '🤷', '🤷‍♂️', '🙎‍♀️', '🙎', '🙎‍♂️', '🙍‍♀️', '🙍', '🙍‍♂️', '💇‍♀️', '💇', '💇‍♂️', '💆‍♀️', '💆', '💆‍♂️', '🧖‍♀️', '🧖', '🧖‍♂️', '💅', '🤳', '💃', '🕺', '👯‍♀️', '👯', '👯‍♂️', '🕴️', '👩‍🦽', '🧑‍🦽', '👨‍🦽', '👩‍🦼', '🧑‍🦼', '👨‍🦼', '🚶‍♀️', '🚶', '🚶‍♂️', '👩‍🦯', '🧑‍🦯', '👨‍🦯', '🧎‍♀️', '🧎', '🧎‍♂️', '🏃‍♀️', '🏃', '🏃‍♂️'],
  };

  const sendMessage = async (text: string, image?: string) => {
    if (!text.trim() && !image) return;
    try {
      if (editingMessageId) {
        const { error } = await supabase
          .from('messages')
          .update({ text })
          .eq('id', editingMessageId);
        
        if (error) throw error;
        
        setMessages(messages.map(m => m.id === editingMessageId ? {...m, text} : m));
        setEditingMessageId(null);
      } else {
        const recipientId = selectedContact?.id || 'support';
        const newMessage = {
          sender_id: currentUser.id,
          recipient_id: recipientId,
          text,
          image,
          read: false,
          reaction: null
        };

        const { data, error } = await supabase
          .from('messages')
          .insert(newMessage)
          .select()
          .single();

        if (error) throw error;

        if (data) {
          const mappedMessage: Message = {
            id: data.id,
            senderId: data.sender_id,
            recipientId: data.recipient_id,
            text: data.text,
            image: data.image,
            reaction: data.reaction,
            read: data.read,
            created_at: data.created_at
          };
          setMessages([...messages, mappedMessage]);
        }
      }
      setInput('');
      setIsEmojiPickerOpen(false);
    } catch (err: any) {
      console.error('Error sending message:', err.message || err);
      // alert('Failed to send message: ' + (err.message || 'Unknown error'));
    }
  };

  const filteredMessages = messages.filter(m => {
    if (blockedUsers.includes(m.senderId)) return false;
    
    if (selectedContact) {
      const isFromMeToContact = m.senderId === currentUser.id && m.recipientId === selectedContact.id;
      const isFromContactToMe = m.senderId === selectedContact.id && (m.recipientId === currentUser.id || !m.recipientId);
      const isSupportMessage = selectedContact.id === 'support' && m.senderId === 'support';
      return isFromMeToContact || isFromContactToMe || isSupportMessage;
    }
    
    return true;
  });

  return (
    <div className="flex flex-col h-full bg-white relative">
      {/* Top Header Bar */}
      <div className="py-3 px-4 border-b flex items-center bg-indigo-600 text-white justify-between shadow-sm shrink-0">
        <div className="flex items-center space-x-3 min-w-0">
          <button 
            onClick={selectedContact ? () => setSelectedContact(null) : onBack}
            className="p-1 -ml-1 hover:bg-white/15 rounded-lg transition-colors duration-150 shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          {selectedContact ? (
            <div className="flex items-center space-x-2.5 min-w-0">
              <div className="relative shrink-0">
                <img src={selectedContact.avatar} className="w-9 h-9 rounded-full object-cover border border-white/20" />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 border-2 border-indigo-600 rounded-full"></span>
              </div>
              <div className="min-w-0">
                <h2 className="font-bold text-sm leading-tight truncate">{selectedContact.name}</h2>
                <p className="text-[10px] text-indigo-100 font-medium mt-0.5">Active now</p>
              </div>
            </div>
          ) : (
            <div>
              <h2 className="font-bold text-base tracking-tight">Chats & Friends</h2>
              <p className="text-[10px] text-indigo-100 font-medium">Connect with other gig seekers</p>
            </div>
          )}
        </div>
        {selectedContact && (
          <button
            onClick={() => setSelectedUser(selectedContact)}
            className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-colors duration-150 shrink-0"
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Profile</span>
          </button>
        )}
      </div>
      
      {selectedContact ? (
        <>
          {/* Active Chat Conversation Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
            {filteredMessages.map(m => {
              const sender = m.senderId === currentUser.id ? currentUser : (users.find(u => u.id === m.senderId) || (m.senderId === 'support' ? SUPPORT_USER : { id: m.senderId, name: 'User', avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${m.senderId}`, bio: '' }));
              return (
                <div key={m.id} className={`flex items-end space-x-2 ${m.senderId === currentUser.id ? 'justify-end' : ''}`}>
                  {m.senderId !== currentUser.id && (
                    <img src={sender.avatar} onClick={() => setSelectedUser(sender)} className="w-8 h-8 rounded-full cursor-pointer object-cover border border-gray-100 hover:scale-105 transition-transform duration-150" />
                  )}
                  <div 
                    className={`p-3 max-w-[75%] rounded-2xl relative shadow-sm transition-colors duration-300 border-2 ${m.senderId === currentUser.id ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-white text-gray-800 rounded-bl-none'} ${m.read ? 'border-green-500' : 'border-red-500'}`}
                    onMouseDown={(e) => startPress(e, m.id)}
                    onMouseUp={endPress}
                    onTouchStart={(e) => startPress(e, m.id)}
                    onTouchEnd={endPress}
                  >
                    {m.image && <img src={m.image} className="max-w-full rounded-lg mb-1.5 object-cover" />}
                    <p className="text-sm leading-relaxed whitespace-pre-line">{m.text}</p>
                    {m.reaction && (
                      <span className="absolute -bottom-2 -right-1 bg-white border border-gray-100 shadow-sm rounded-full px-1.5 py-0.5 text-xs">
                        {m.reaction}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {actionMenu && (
            <div 
              className="fixed z-50 bg-white shadow-lg rounded-xl p-2 flex flex-col space-y-1 border border-gray-100"
              style={{ top: actionMenu.y, left: actionMenu.x }}
              onClick={() => setActionMenu(null)}
            >
              <div className="flex space-x-1 border-b pb-1 mb-1">
                 {['👍', '❤️', '🔥', '😂'].map(e => <button key={e} onClick={() => reactToMessage(actionMenu.messageId, e)} className="text-lg p-1 hover:bg-gray-50 rounded transition-colors duration-100">{e}</button>)}
              </div>
              <button onClick={() => editMessage(actionMenu.messageId)} className="text-left text-sm p-1.5 hover:bg-gray-50 rounded transition-colors duration-100">Edit</button>
              <button onClick={() => deleteMessage(actionMenu.messageId)} className="text-left text-sm p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors duration-100">Delete</button>
            </div>
          )}

          {isEmojiPickerOpen && (
            <div className="p-3 border-t bg-gray-50 max-h-40 overflow-y-auto">
              {Object.entries(emojiCategories).map(([category, emojis]) => (
                <div key={category} className="mb-3">
                  <h3 className="text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wider">{category}</h3>
                  <div className="grid grid-cols-8 gap-1">
                    {emojis.map((emoji, index) => (
                      <button key={`${emoji}-${index}`} onClick={() => sendMessage(input + emoji)} className="text-lg p-1 hover:bg-gray-200 rounded-lg transition-colors duration-100">{emoji}</button>
                    ))}
                  </div>
                </div>
              ))}
              <button onClick={() => setIsEmojiPickerOpen(false)} className="w-full text-xs text-gray-500 hover:bg-gray-100 py-2 mt-2 rounded-lg font-medium transition-colors duration-150">Close Picker</button>
            </div>
          )}

          <div className="p-3 border-t bg-white flex items-center space-x-2 shrink-0">
            <button onClick={() => setIsEmojiPickerOpen(!isEmojiPickerOpen)} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-xl transition-colors duration-150"><Smile className="w-5 h-5" /></button>
            <input type="file" accept="image/*" className="hidden" id="image-upload" onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                const reader = new FileReader();
                reader.onload = (e) => sendMessage('', e.target?.result as string);
                reader.readAsDataURL(file);
              }
            }} />
            <label htmlFor="image-upload" className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-xl cursor-pointer transition-colors duration-150"><ImageIcon className="w-5 h-5" /></label>
            <input 
              type="text" 
              value={input} 
              onChange={(e) => setInput(e.target.value)} 
              className="flex-1 p-2.5 border border-gray-200 rounded-2xl bg-gray-50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-150"
              placeholder={`Message ${selectedContact.name}...`}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  sendMessage(input);
                }
              }}
            />
            <button onClick={() => sendMessage(input)} className="p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl shadow-sm hover:shadow-md transition-all duration-150 shrink-0">
              <Send className="w-4 h-4" />
            </button>
          </div>
        </>
      ) : (
        <div className="flex-1 flex flex-col bg-slate-50 overflow-hidden">
          {/* Custom Tabs */}
          <div className="p-3 bg-white border-b flex space-x-2 shrink-0">
            <button
              onClick={() => { setActiveTab('friends'); setSearchQuery(''); }}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all duration-200 ${
                activeTab === 'friends'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Friends</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${activeTab === 'friends' ? 'bg-indigo-500 text-white' : 'bg-gray-200 text-gray-700'}`}>
                {friends.length}
              </span>
            </button>
            <button
              onClick={() => { setActiveTab('requests'); setSearchQuery(''); }}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all duration-200 relative ${
                activeTab === 'requests'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>Requests</span>
              {requests.length > 0 && (
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${activeTab === 'requests' ? 'bg-white text-indigo-600' : 'bg-red-500 text-white animate-pulse font-bold'}`}>
                  {requests.length}
                </span>
              )}
            </button>
            <button
              onClick={() => { setActiveTab('discover'); setSearchQuery(''); }}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all duration-200 ${
                activeTab === 'discover'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>Discover</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${activeTab === 'discover' ? 'bg-indigo-500 text-white' : 'bg-gray-200 text-gray-700'}`}>
                {users.filter(u => u.id !== currentUser.id && !friends.some(f => f.id === u.id)).length}
              </span>
            </button>
          </div>

          {/* Search Box */}
          <div className="p-3 bg-white border-b shrink-0">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  activeTab === 'friends'
                    ? "Search friends..."
                    : activeTab === 'requests'
                    ? "Search requests..."
                    : "Search new people..."
                }
                className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-150"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="p-1 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Content Lists */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {activeTab === 'friends' && (
              <div className="space-y-3">
                {friends.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase())).length > 0 ? (
                  friends
                    .filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()))
                    .map(friend => (
                      <div
                        key={friend.id}
                        className="flex items-center justify-between p-3.5 bg-white rounded-2xl border border-gray-100 hover:border-indigo-100 shadow-sm hover:shadow-md transition-all duration-200"
                      >
                        <button
                          onClick={() => setSelectedContact(friend)}
                          className="flex items-center space-x-3.5 text-left flex-1 group min-w-0"
                        >
                          <div className="relative shrink-0">
                            <img src={friend.avatar} className="w-12 h-12 rounded-full object-cover border border-gray-100 group-hover:scale-105 transition-transform duration-200" />
                            <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-gray-900 text-sm group-hover:text-indigo-600 transition-colors duration-150">{friend.name}</h3>
                            <p className="text-xs text-gray-500 truncate mt-0.5">{friend.bio || "No bio added yet."}</p>
                          </div>
                        </button>
                        <div className="flex items-center space-x-1.5 ml-2 shrink-0">
                          <button
                            onClick={() => setSelectedContact(friend)}
                            className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors duration-150"
                            title="Chat"
                          >
                            <MessageSquare className="w-4.5 h-4.5" />
                          </button>
                          <button
                            onClick={() => setSelectedUser(friend)}
                            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-xl transition-colors duration-150"
                            title="View Profile"
                          >
                            <Eye className="w-4.5 h-4.5" />
                          </button>
                          <button
                            onClick={() => deleteFriend(friend.id)}
                            className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors duration-150"
                            title="Unfriend"
                          >
                            <Trash2 className="w-4.5 h-4.5" />
                          </button>
                        </div>
                      </div>
                    ))
                ) : (
                  <div className="text-center py-12 bg-white rounded-2xl border border-gray-100 p-6 flex flex-col items-center">
                    <Users className="w-12 h-12 text-gray-300 mb-3" />
                    <h3 className="text-sm font-semibold text-gray-700">No friends found</h3>
                    <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">
                      {searchQuery ? "No search results found. Try clearing or changing your search query." : "Expand your network! Go to the 'Discover' tab to find and add new gig friends."}
                    </p>
                    {!searchQuery && (
                      <button
                        onClick={() => setActiveTab('discover')}
                        className="mt-4 px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 text-xs font-semibold rounded-xl transition-colors duration-150 flex items-center space-x-1.5"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Find Friends</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'requests' && (
              <div className="space-y-3">
                {requests.filter(r => {
                  const sender = users.find(u => u.id === r.senderId);
                  return sender?.name.toLowerCase().includes(searchQuery.toLowerCase());
                }).length > 0 ? (
                  requests
                    .filter(r => {
                      const sender = users.find(u => u.id === r.senderId);
                      return sender?.name.toLowerCase().includes(searchQuery.toLowerCase());
                    })
                    .map(request => {
                      const sender = users.find(u => u.id === request.senderId);
                      if (!sender) return null;
                      return (
                        <div
                          key={request.id}
                          className="flex items-center justify-between p-3.5 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 animate-fade-in"
                        >
                          <div className="flex items-center space-x-3.5 flex-1 min-w-0">
                            <img src={sender.avatar} className="w-12 h-12 rounded-full object-cover border border-gray-100" />
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold text-gray-900 text-sm flex items-center">
                                <span>{sender.name}</span>
                                <span className="ml-2 px-1.5 py-0.5 bg-indigo-50 text-indigo-600 text-[9px] font-bold rounded">Incoming</span>
                              </h3>
                              <p className="text-xs text-gray-500 truncate mt-0.5">{sender.bio || "Wants to connect with you!"}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-1.5 ml-2 shrink-0">
                            <button
                              onClick={() => acceptRequest(request.id)}
                              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl flex items-center space-x-1 shadow-sm transition-colors duration-150"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Accept</span>
                            </button>
                            <button
                              onClick={() => rejectRequest(request.id)}
                              className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-xl flex items-center space-x-1 transition-colors duration-150"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Decline</span>
                            </button>
                          </div>
                        </div>
                      );
                    })
                ) : (
                  <div className="text-center py-12 bg-white rounded-2xl border border-gray-100 p-6 flex flex-col items-center">
                    <UserCheck className="w-12 h-12 text-gray-300 mb-3" />
                    <h3 className="text-sm font-semibold text-gray-700">No pending requests</h3>
                    <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">
                      {searchQuery ? "No matching friend requests. Try another search." : "You're all caught up! New friend requests and connection invites will show up here."}
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'discover' && (
              <div className="space-y-3">
                {users.filter(u => 
                  u.id !== currentUser.id && 
                  !friends.some(f => f.id === u.id) && 
                  u.name.toLowerCase().includes(searchQuery.toLowerCase())
                ).length > 0 ? (
                  users
                    .filter(u => 
                      u.id !== currentUser.id && 
                      !friends.some(f => f.id === u.id) && 
                      u.name.toLowerCase().includes(searchQuery.toLowerCase())
                    )
                    .map(user => {
                      const hasSentRequest = requests.some(r => r.senderId === currentUser.id && r.receiverId === user.id);
                      return (
                        <div
                          key={user.id}
                          className="flex items-center justify-between p-3.5 bg-white rounded-2xl border border-gray-100 hover:border-indigo-50 shadow-sm hover:shadow-md transition-all duration-200"
                        >
                          <div className="flex items-center space-x-3.5 flex-1 min-w-0">
                            <img src={user.avatar} className="w-12 h-12 rounded-full object-cover border border-gray-100" />
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold text-gray-900 text-sm">{user.name}</h3>
                              <p className="text-xs text-gray-500 truncate mt-0.5">{user.bio || "Hey there! Let's find some cool gigs together."}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-1.5 ml-2 shrink-0">
                            <button
                              onClick={() => setSelectedUser(user)}
                              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-xl transition-colors duration-150"
                              title="View Profile"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            {hasSentRequest ? (
                              <button
                                disabled
                                className="px-3 py-1.5 bg-gray-50 text-gray-400 border border-gray-200 text-xs font-semibold rounded-xl flex items-center space-x-1 cursor-not-allowed"
                              >
                                <Clock className="w-3.5 h-3.5" />
                                <span>Sent</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => addFriend(user.id)}
                                className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 text-xs font-semibold rounded-xl flex items-center space-x-1 transition-colors duration-150"
                              >
                                <UserPlus className="w-3.5 h-3.5" />
                                <span>Add</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                ) : (
                  <div className="text-center py-12 bg-white rounded-2xl border border-gray-100 p-6 flex flex-col items-center">
                    <Sparkles className="w-12 h-12 text-indigo-200 mb-3 animate-pulse" />
                    <h3 className="text-sm font-semibold text-gray-700">All caught up!</h3>
                    <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">
                      {searchQuery ? "No matching users. Try typing a different name." : "You've sent requests to or are already friends with everyone! Stay tuned for more members."}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <AnimatePresence>
        {selectedUser && (
          <UserProfileModal 
            user={selectedUser}
            isBlocked={blockedUsers.includes(selectedUser.id)}
            onBlock={() => { setBlockedUsers([...blockedUsers, selectedUser.id]); setSelectedUser(null); }}
            onUnblock={() => { setBlockedUsers(blockedUsers.filter(id => id !== selectedUser.id)); setSelectedUser(null); }}
            onClose={() => setSelectedUser(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
