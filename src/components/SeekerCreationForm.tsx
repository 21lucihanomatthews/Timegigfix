import React, { useState } from 'react';
import { Camera, MapPin, Upload } from 'lucide-react';

export interface Seeker {
  id: string;
  title: string;
  description: string;
  images: string[];
  province: string;
  location: string;
  creatorId: string;
  creator: string;
  creatorAvatar: string;
  offers: string[];
  visits: number;
}

interface Props {
  onCreated?: (seeker: Seeker) => void;
  onUpdated?: (seeker: Seeker) => void;
  onCancel: () => void;
  initialData?: Seeker;
  currentUserId: string;
  currentUserName: string;
  currentUserAvatar: string;
}

export function SeekerCreationForm({ onCreated, onUpdated, onCancel, initialData, currentUserId, currentUserName, currentUserAvatar }: Props) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [province, setProvince] = useState(initialData?.province || '');
  const [location, setLocation] = useState(initialData?.location || '');
  const [imagePreviews, setImagePreviews] = useState<string[]>(initialData?.images || []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setImagePreviews(prev => [...prev, ...files.map((file: File) => URL.createObjectURL(file))]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const seekerData: Seeker = {
      id: initialData?.id || Math.random().toString(36).substr(2, 9),
      title,
      description,
      images: imagePreviews.length > 0 ? imagePreviews : ['https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80'],
      province,
      location,
      creatorId: initialData?.creatorId || currentUserId,
      creator: initialData?.creator || currentUserName,
      creatorAvatar: initialData?.creatorAvatar || currentUserAvatar,
      offers: initialData?.offers || [],
      visits: initialData?.visits || 0,
    };
    if (initialData && onUpdated) {
      onUpdated(seekerData);
    } else if (onCreated) {
      onCreated(seekerData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-sm space-y-4">
      <h2 className="text-lg font-bold text-gray-900">{initialData ? 'Edit Seeker Profile' : 'Post Seeker Profile'}</h2>
      <input type="text" placeholder="I am a... (e.g. Session Bassist, Stage Light Tech)" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full p-3 border rounded-xl" required />
      <textarea placeholder="Tell us about your skills, experience, and equipment..." value={description} onChange={(e) => setDescription(e.target.value)} className="w-full p-3 border rounded-xl" required />
      <input type="text" placeholder="Province" value={province} onChange={(e) => setProvince(e.target.value)} className="w-full p-3 border rounded-xl" required />
      <input type="text" placeholder="Location/City" value={location} onChange={(e) => setLocation(e.target.value)} className="w-full p-3 border rounded-xl" required />
      
      {imagePreviews.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {imagePreviews.map((url, i) => (
            <img key={i} src={url} alt="preview" className="w-full h-20 object-cover rounded-xl" />
          ))}
        </div>
      )}

      <div className="border-2 border-dashed rounded-xl p-4 text-center">
        <label className="cursor-pointer">
          <Upload className="mx-auto w-8 h-8 text-gray-400" />
          <span className="text-xs text-gray-500">Upload Photos of Your Gear / Work</span>
          <input type="file" multiple onChange={handleImageChange} className="hidden" />
        </label>
      </div>
      <div className="flex space-x-3">
        <button type="button" onClick={onCancel} className="flex-1 py-2 rounded-xl bg-gray-100 font-bold">Cancel</button>
        <button type="submit" className="flex-1 py-2 rounded-xl bg-indigo-600 text-white font-bold">{initialData ? 'Update' : 'Post Profile'}</button>
      </div>
    </form>
  );
}
