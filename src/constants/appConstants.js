import { FileText, HandHeart, Home, MessageCircle, Search, User } from 'lucide-react';

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'find', label: 'Find Donor', icon: Search },
  { id: 'donate', label: 'Donate', icon: HandHeart },
  { id: 'chats', label: 'Chat', icon: MessageCircle },
  { id: 'posts', label: 'My Posts', icon: FileText },
  { id: 'profile', label: 'Profile', icon: User },
];

export const GUEST_USER = {
  uid: '',
  fullName: 'Guest User',
  email: 'Not signed in',
  phone: '',
  city: 'Peshawar',
  photoUrl: '',
};

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'n-1',
    title: 'Urgent A+ Blood Request',
    message: 'Lady Reading Hospital, Peshawar needs 2 units of A+ blood today.',
    time: '12 min ago',
    unread: true,
  },
  {
    id: 'n-2',
    title: 'Welcome to Blood Donor Finder',
    message: 'Every listing syncs live with the Flutter app via Firebase Firestore.',
    time: 'Today',
    unread: true,
  },
];

export const THEME_STORAGE_KEY = 'bdf_theme_v1';
export const DONATION_COOLDOWN_MONTHS = 6;
