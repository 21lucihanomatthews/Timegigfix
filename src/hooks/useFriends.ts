import { useState, useEffect } from 'react';
import { User, FriendRequest } from '../types';
import { supabase } from '../lib/supabase';

export const useFriends = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [friends, setFriends] = useState<User[]>([]);
  const [requests, setRequests] = useState<FriendRequest[]>([]);

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*');
      
      if (data && !error) {
        // Filter to show all registered, enabled users (not requiring first_name/surname):
        const activeVerifiedUsers = data
          .filter((p: any) => p.is_enabled !== false)
          .map((p: any) => {
            const fallbackName = p.email ? p.email.split('@')[0] : 'New Member';
            const name = p.first_name && p.surname ? `${p.first_name} ${p.surname}` : fallbackName;
            return {
              id: p.id,
              name: name,
              avatar: p.user_avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${p.id}`,
              bio: p.province && p.location ? `${p.province}, ${p.location} • Active Member` : 'New Member • Complete Profile'
            };
          });
        setUsers(activeVerifiedUsers);
      }
    } catch (err) {
      console.error('Error fetching profiles:', err);
    }
  };

  useEffect(() => {
    fetchUsers();

    // Set up real-time subscription for profiles changes
    const subscription = supabase
      .channel('profiles-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => {
        fetchUsers();
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    // Initial load friends
    const savedFriends = localStorage.getItem('friends');
    if (savedFriends) {
      setFriends(JSON.parse(savedFriends));
    } else {
      setFriends([]);
      localStorage.setItem('friends', JSON.stringify([]));
    }

    // Initial load requests
    const savedRequests = localStorage.getItem('friendRequests');
    if (savedRequests) {
      setRequests(JSON.parse(savedRequests));
    } else {
      setRequests([]);
      localStorage.setItem('friendRequests', JSON.stringify([]));
    }
  }, []);

  const addFriend = (userId: string) => {
    // Check if request already exists
    if (requests.some(r => (r.senderId === 'user' && r.receiverId === userId) || (r.senderId === userId && r.receiverId === 'user'))) {
      return;
    }
    const request: FriendRequest = {
      id: Math.random().toString(),
      senderId: 'user',
      receiverId: userId,
      status: 'pending',
    };
    const newRequests = [...requests, request];
    setRequests(newRequests);
    localStorage.setItem('friendRequests', JSON.stringify(newRequests));
  };

  const acceptRequest = (requestId: string) => {
    const request = requests.find(r => r.id === requestId);
    if (request) {
      // Find the sender (which is the friend user)
      const sender = users.find(u => u.id === request.senderId);
      if (sender) {
        const newFriends = [...friends, sender];
        setFriends(newFriends);
        localStorage.setItem('friends', JSON.stringify(newFriends));
        const newRequests = requests.filter(r => r.id !== requestId);
        setRequests(newRequests);
        localStorage.setItem('friendRequests', JSON.stringify(newRequests));
      }
    }
  };

  const rejectRequest = (requestId: string) => {
    const newRequests = requests.filter(r => r.id !== requestId);
    setRequests(newRequests);
    localStorage.setItem('friendRequests', JSON.stringify(newRequests));
  };

  const deleteFriend = (friendId: string) => {
    const newFriends = friends.filter(f => f.id !== friendId);
    setFriends(newFriends);
    localStorage.setItem('friends', JSON.stringify(newFriends));
  };

  const forceAddFriend = (user: User) => {
    setFriends(prev => {
      if (prev.some(f => f.id === user.id)) return prev;
      const updated = [...prev, user];
      localStorage.setItem('friends', JSON.stringify(updated));
      return updated;
    });
  };

  return { users, friends, requests, addFriend, acceptRequest, rejectRequest, deleteFriend, forceAddFriend };
};
