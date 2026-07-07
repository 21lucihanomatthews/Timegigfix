import React from 'react';
import { X, User, ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';

interface Props {
  user: { name: string; avatar: string; bio: string };
  isBlocked: boolean;
  onBlock: () => void;
  onUnblock: () => void;
  onClose: () => void;
}

export function UserProfileModal({ user, isBlocked, onBlock, onUnblock, onClose }: Props) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
    >
      <div className="bg-white w-full max-w-sm rounded-3xl p-6 relative">
        <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-gray-100 rounded-full"><X className="w-5 h-5" /></button>
        <div className="flex flex-col items-center">
            <img src={user.avatar} className="w-24 h-24 rounded-full mb-4" />
            <h2 className="text-xl font-bold">{user.name}</h2>
            <p className="text-gray-500 text-center mt-2">{user.bio}</p>
            <button 
                onClick={isBlocked ? onUnblock : onBlock}
                className={`mt-6 w-full py-3 rounded-xl font-bold flex items-center justify-center space-x-2 ${isBlocked ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}
            >
                <ShieldAlert className="w-5 h-5" />
                <span>{isBlocked ? 'Unblock User' : 'Block User'}</span>
            </button>
        </div>
      </div>
    </motion.div>
  );
}
