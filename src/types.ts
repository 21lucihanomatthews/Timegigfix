export interface User {
  id: string;
  name: string;
  avatar: string;
  bio: string;
}

export interface FriendRequest {
  id: string;
  senderId: string;
  receiverId: string;
  status: 'pending' | 'accepted' | 'rejected';
}
