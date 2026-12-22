import { BadgeCheck, Handshake, Home, UploadCloud, User, type LucideIcon } from 'lucide-react';

export type NavKey = 'home' | 'upload' | 'services' | 'certifications' | 'profile';

export interface NavItem {
  key: NavKey;
  label: string;
  icon: LucideIcon;
  to?: string;
  opensUpload?: boolean;
  filled?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { key: 'home', label: 'Home Showcase', icon: Home, to: '/', filled: true },
  { key: 'upload', label: 'Upload Website', icon: UploadCloud, opensUpload: true },
  { key: 'services', label: 'Services & Enquiries', icon: Handshake, to: '/services' },
  { key: 'certifications', label: 'Certifications', icon: BadgeCheck, to: '/certifications' },
  { key: 'profile', label: 'Profile & Links', icon: User, to: '/profile' },
];
