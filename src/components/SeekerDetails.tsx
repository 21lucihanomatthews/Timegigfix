import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, MapPin, Edit, Trash2, Eye, Mail, Share2 } from 'lucide-react';
import { Seeker } from './SeekerCreationForm';

interface Props {
  seeker: Seeker;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  isCreator: boolean;
  onContact: (seekerId: string) => void;
}

export function SeekerDetails({ seeker, onClose, onEdit, onDelete, isCreator, onContact }: Props) {
  const [imageIndex, setImageIndex] = useState(0);


  const handleShare = async () => {
    const shareData = {
      title: `Seeker: ${seeker.title}`,
      text: `Check out this seeker: ${seeker.title} in ${seeker.location}`,
      url: window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
      navigator.clipboard.writeText(`${shareData.text} - ${shareData.url}`);
      alert("Link copied to clipboard!");
    }
  };

  const handleDragEnd = (event: any, info: any) => {
    if (info.offset.x > 50 && imageIndex > 0) {
      setImageIndex(prev => prev - 1);
    } else if (info.offset.x < -50 && imageIndex < seeker.images.length - 1) {
      setImageIndex(prev => prev + 1);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black flex flex-col"
    >
      <div className="relative w-full h-[60vh] flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.img
            key={imageIndex}
            src={seeker.images[imageIndex]}
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -100, opacity: 0 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={handleDragEnd}
            className="w-full h-full object-contain"
          />
        </AnimatePresence>
        <button onClick={onClose} className="absolute top-4 left-4 p-2 bg-white/20 rounded-full text-white"><X /></button>
        <button onClick={handleShare} className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/40 rounded-full text-white transition-colors">
          <Share2 className="w-5 h-5" />
        </button>

        {seeker.images.length > 1 && (
          <div className="absolute bottom-4 flex space-x-2">
            {seeker.images.map((_, i) => (
              <div key={i} className={`w-2 h-2 rounded-full ${i === imageIndex ? 'bg-white' : 'bg-white/50'}`} />
            ))}
          </div>
        )}
      </div>
      <div className="flex-1 bg-white p-6 rounded-t-3xl mt-[-20px] space-y-4 overflow-y-auto">
        <div className="flex items-center space-x-3">
            <img src={seeker.creatorAvatar} alt={seeker.creator} className="w-12 h-12 rounded-full" />
            <div>
                <h1 className="text-xl font-bold">{seeker.title}</h1>
                <p className="text-sm text-gray-500">By {seeker.creator}</p>
            </div>
        </div>
        <div className="flex items-center text-gray-500 text-sm">
          <MapPin className="w-4 h-4 mr-1" />
          {seeker.location}, {seeker.province}
        </div>
        <div className="flex space-x-4 text-sm text-gray-600">
            <div className="flex items-center"><Eye className="w-4 h-4 mr-1" />{seeker.visits} visits</div>
            <div className="flex items-center"><Mail className="w-4 h-4 mr-1" />{seeker.offers.length} offers sent</div>
        </div>
        <p className="text-gray-700 leading-relaxed">{seeker.description}</p>
        
        {isCreator ? (
          <div className="flex space-x-4 pt-4">
            <button onClick={onEdit} className="flex-1 py-3 bg-indigo-50 text-indigo-700 rounded-xl font-bold flex items-center justify-center space-x-2"><Edit className="w-4 h-4" /> <span>Edit</span></button>
            <button onClick={onDelete} className="flex-1 py-3 bg-red-50 text-red-700 rounded-xl font-bold flex items-center justify-center space-x-2"><Trash2 className="w-4 h-4" /> <span>Delete</span></button>
          </div>
        ) : (
          <div className="pt-4">
            <button 
              onClick={() => {
                onContact(seeker.id);
                onClose();
              }}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center justify-center space-x-2 shadow-md hover:shadow-lg transition-all duration-150"
            >
              <Mail className="w-4 h-4" />
              <span>Contact Seeker</span>
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
