import React, { useState } from 'react';
import { Seeker } from './SeekerCreationForm';
import { MapPin, Search, User, Eye, Mail } from 'lucide-react';

interface Props {
  seekers: Seeker[];
  onContact: (seekerId: string) => void;
  onSelect: (seeker: Seeker) => void;
}

export function SeekerList({ seekers, onContact, onSelect }: Props) {
  const [search, setSearch] = useState('');

  const filteredSeekers = seekers.filter(seeker => 
    seeker.province.toLowerCase().includes(search.toLowerCase()) ||
    seeker.location.toLowerCase().includes(search.toLowerCase()) ||
    seeker.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
        <input 
          type="text" 
          placeholder="Search skill, province or location..." 
          value={search} 
          onChange={(e) => setSearch(e.target.value)} 
          className="w-full pl-10 p-3 bg-white border rounded-full shadow-sm"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        {filteredSeekers.map(seeker => (
          <div key={seeker.id} onClick={() => onSelect(seeker)} className="bg-white rounded-2xl shadow-sm overflow-hidden flex flex-col cursor-pointer hover:shadow-md transition-shadow">
            {seeker.images.length > 0 && (
              <img src={seeker.images[0]} alt={seeker.title} className="w-full h-32 object-cover" />
            )}
            <div className="p-3 flex-1 flex flex-col">
              <div className="flex items-center space-x-2 mb-2">
                <img src={seeker.creatorAvatar} alt={seeker.creator} className="w-6 h-6 rounded-full" />
                <span className="text-[10px] text-gray-700 font-medium truncate">{seeker.creator}</span>
              </div>
              <h3 className="font-bold text-gray-900 text-sm truncate">{seeker.title}</h3>
              <div className="flex items-center justify-between text-[10px] text-gray-500 mt-1">
                <div className="flex items-center">
                    <MapPin className="w-3 h-3 mr-1" />
                    {seeker.location}
                </div>
                <div className="flex items-center space-x-1">
                    <div className="flex items-center"><Eye className="w-3 h-3 mr-0.5" />{seeker.visits}</div>
                    <div className="flex items-center"><Mail className="w-3 h-3 mr-0.5" />{seeker.offers.length}</div>
                </div>
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); onContact(seeker.id); }}
                className="mt-3 w-full py-1.5 bg-emerald-50 text-emerald-700 rounded-lg font-bold text-xs hover:bg-emerald-100"
              >
                Contact Seeker
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
