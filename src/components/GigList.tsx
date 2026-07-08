import React, { useState } from 'react';
import { Gig } from './GigCreationForm';
import { MapPin, Search, User, Eye, Users } from 'lucide-react';

interface Props {
  gigs: Gig[];
  onApply: (gigId: string) => void;
  onSelect: (gig: Gig) => void;
  currentUserId?: string;
  currentDisplayName?: string;
}

export function GigList({ gigs, onApply, onSelect, currentUserId, currentDisplayName }: Props) {
  const [search, setSearch] = useState('');

  const filteredGigs = gigs.filter(gig => 
    gig.province.toLowerCase().includes(search.toLowerCase()) ||
    gig.location.toLowerCase().includes(search.toLowerCase()) ||
    gig.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
        <input 
          type="text" 
          placeholder="Search province, location or title..." 
          value={search} 
          onChange={(e) => setSearch(e.target.value)} 
          className="w-full pl-10 p-3 bg-white border rounded-full shadow-sm"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        {filteredGigs.map(gig => {
          const isOwner = gig.creatorId === currentUserId || 
                         (gig.creator && currentDisplayName && gig.creator.toLowerCase() === currentDisplayName.toLowerCase());
          return (
            <div key={gig.id} onClick={() => onSelect(gig)} className="bg-white rounded-2xl shadow-sm overflow-hidden flex flex-col cursor-pointer hover:shadow-md transition-shadow">
              {gig.images.length > 0 && (
                <img src={gig.images[0]} alt={gig.title} className="w-full h-32 object-cover" />
              )}
              <div className="p-3 flex-1 flex flex-col">
                <div className="flex items-center space-x-2 mb-2">
                  <img src={gig.creatorAvatar} alt={gig.creator} className="w-6 h-6 rounded-full" />
                  <span className="text-[10px] text-gray-700 font-medium truncate">{gig.creator}</span>
                  {isOwner && <span className="text-[8px] bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded-full font-bold">OWNER</span>}
                </div>
                <h3 className="font-bold text-gray-900 text-sm truncate">{gig.title}</h3>
                <div className="flex items-center justify-between text-[10px] text-gray-500 mt-1">
                  <div className="flex items-center">
                      <MapPin className="w-3 h-3 mr-1" />
                      {gig.location}
                  </div>
                  <div className="flex items-center space-x-1">
                      <div className="flex items-center"><Eye className="w-3 h-3 mr-0.5" />{gig.visits}</div>
                      <div className="flex items-center"><Users className="w-3 h-3 mr-0.5" />{gig.applicants.length}</div>
                  </div>
                </div>
                <button 
                  disabled={isOwner}
                  onClick={(e) => { e.stopPropagation(); onApply(gig.id); }}
                  className={`mt-3 w-full py-1.5 rounded-lg font-bold text-xs transition-colors ${isOwner ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'}`}
                >
                  {isOwner ? 'Your Gig' : 'Apply'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
