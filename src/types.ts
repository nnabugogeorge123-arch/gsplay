/**
 * Record shapes are intentionally flat and serialisable so each collection maps
  one-to-one onto a Supabase table (see src/lib/supabaseRepository.ts).
 */

export type ProjectCategory = 'Webs' | 'APP' | 'Figma Prototypes' | 'Services' | 'Certifications';

export type FilterKey = 'All' | 'Services' | 'Webs' | 'APP' | 'Figma Prototypes' | 'Certifications';

export type CertificationTrack =
  | 'Design Systems'
  | 'Frontend & React'
  | 'UX & Research'
  | 'Cloud & Product'
  | 'Other';

export type EnquiryType = 'Job Enquiry' | 'Dev Collaboration' | 'UI/UX Design' | 'Figma Prototype';

export type TimelineKey = 'Immediate' | 'This month' | 'Flexible';

export interface ShowcaseProject {
  id: string;
  title: string;
  category: ProjectCategory;
  summary: string;
  description: string;
  url: string;
  thumbnail: string;
  tags: string[];
  isSample: boolean;
  userId: string | null;
  createdAt: string;
}

export interface CertificationAttachment {
  name: string;
  type: string;
  sizeBytes: number;
  dataUrl: string;
}

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  credentialId: string;
  track: CertificationTrack;
  issuedOn: string;
  verifyUrl: string;
  summary: string;
  attachment: CertificationAttachment | null;
  isSample: boolean;
  createdAt: string;
}

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  type: EnquiryType;
  timeline: TimelineKey;
  brief: string;
  createdAt: string;
}

export interface ProfileLink {
  id: string;
  label: string;
  url: string;
}

export interface Profile {
  name: string;
  initials: string;
  role: string;
  bio: string;
  location: string;
  availability: string;
  links: ProfileLink[];
}

export interface Settings {
  availabilityBadge: boolean;
  ambientGlow: boolean;
  featuredProjectId: string | null;
}

export interface ShowcaseData {
  projects: ShowcaseProject[];
  certifications: Certification[];
  enquiries: Enquiry[];
  profile: Profile;
  settings: Settings;
}

export type NewProject = Omit<ShowcaseProject, 'id' | 'createdAt' | 'isSample' | 'userId'>;

export type NewCertification = Omit<
  Certification,
  'id' | 'createdAt' | 'isSample'
>;

export type UploadTab = 'website' | 'certificate';
