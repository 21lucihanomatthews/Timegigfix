import React, { useState } from 'react';
import { Camera, MapPin, Upload } from 'lucide-react';

export interface Gig {
  id: string;
  title: string;
  description: string;
  images: string[];
  province: string;
  location: string;
  creatorId: string;
  creator: string;
  creatorAvatar: string;
  applicants: string[];
  visits: number;
}

interface Props {
  onCreated?: (gig: Gig) => void;
  onUpdated?: (gig: Gig) => void;
  onCancel: () => void;
  initialData?: Gig;
  currentUserId: string;
  currentUserName: string;
  currentUserAvatar: string;
}

export function GigCreationForm({ onCreated, onUpdated, onCancel, initialData, currentUserId, currentUserName, currentUserAvatar }: Props) {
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
    const gigData: Gig = {
      id: initialData?.id || Math.random().toString(36).substr(2, 9),
      title,
      description,
      images: imagePreviews,
      province,
      location,
      creatorId: initialData?.creatorId || currentUserId,
      creator: initialData?.creator || currentUserName,
      creatorAvatar: initialData?.creatorAvatar || currentUserAvatar,
      applicants: initialData?.applicants || [],
      visits: initialData?.visits || 0,
    };
    if (initialData && onUpdated) {
      onUpdated(gigData);
    } else if (onCreated) {
      onCreated(gigData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-sm space-y-4">
      <h2 className="text-lg font-bold text-gray-900">{initialData ? 'Edit Gig' : 'Create a Gig'}</h2>
      <input type="text" placeholder="Gig Title" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full p-3 border rounded-xl" required />
      <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full p-3 border rounded-xl" required />
      <input type="text" placeholder="Province" value={province} onChange={(e) => setProvince(e.target.value)} className="w-full p-3 border rounded-xl" required />
      <input type="text" placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} className="w-full p-3 border rounded-xl" required />
      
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
          <span className="text-xs text-gray-500">Upload Images</span>
          <input type="file" multiple onChange={handleImageChange} className="hidden" />
        </label>
      </div>
      <div className="flex space-x-3">
        <button type="button" onClick={onCancel} className="flex-1 py-2 rounded-xl bg-gray-100 font-bold">Cancel</button>
        <button type="submit" className="flex-1 py-2 rounded-xl bg-indigo-600 text-white font-bold">{initialData ? 'Update' : 'Create'}</button>
      </div>
    </form>
  );
}
