import type {
  Certification,
  Enquiry,
  Profile,
  Settings,
  ShowcaseData,
  ShowcaseProject,
} from '@/types';
import {
  defaultProfile,
  defaultSettings,
  sampleCertifications,
  sampleProjects,
} from '@/data/samples';
import { readJson, writeJson } from './localStore';
import { hasSupabaseConfig } from './supabaseConnection';

export type RepositoryKind = 'local' | 'supabase';

/**
 * The single seam between the UI and persistence. `createRepository` decides the
 * implementation; components never import a concrete store.
 */
export interface ShowcaseRepository {
  readonly kind: RepositoryKind;
  load(): Promise<ShowcaseData>;
  createProject(project: ShowcaseProject): Promise<void>;
  updateProject(project: ShowcaseProject): Promise<void>;
  removeProject(id: string): Promise<void>;
  putCertification(certification: Certification): Promise<void>;
  removeCertification(id: string): Promise<void>;
  addEnquiry(enquiry: Enquiry): Promise<void>;
  putProfile(profile: Profile): Promise<void>;
  putSettings(settings: Settings): Promise<void>;
}

const KEYS = {
  projects: 'gsplay.v1.projects',
  certifications: 'gsplay.v1.certifications',
  enquiries: 'gsplay.v1.enquiries',
  profile: 'gsplay.v1.profile',
  settings: 'gsplay.v1.settings',
} as const;

/** Seeds a collection on first visit so later read-modify-write cycles are lossless. */
function ensureCollection<T>(key: string, samples: T[]): T[] {
  const stored = window.localStorage.getItem(key);
  if (stored !== null) return readJson<T[]>(key, samples);
  writeJson(key, samples);
  return samples;
}

export interface DeviceWorkspace {
  certifications: Certification[];
  enquiries: Enquiry[];
  profile: Profile;
  settings: Settings;
}

/** Certificates, enquiries and workspace preferences stay on the device in both modes. */
export function loadDeviceWorkspace(): DeviceWorkspace {
  return {
    certifications: ensureCollection(KEYS.certifications, sampleCertifications),
    enquiries: readJson<Enquiry[]>(KEYS.enquiries, []),
    profile: { ...defaultProfile, ...readJson<Partial<Profile>>(KEYS.profile, {}) },
    settings: { ...defaultSettings, ...readJson<Partial<Settings>>(KEYS.settings, {}) },
  };
}

export const localRepository: ShowcaseRepository = {
  kind: 'local',

  async load() {
    return {
      projects: ensureCollection(KEYS.projects, sampleProjects),
      ...loadDeviceWorkspace(),
    };
  },

  async createProject(project) {
    const current = ensureCollection(KEYS.projects, sampleProjects);
    writeJson(KEYS.projects, [project, ...current.filter((row) => row.id !== project.id)]);
  },

  async updateProject(project) {
    const current = ensureCollection(KEYS.projects, sampleProjects);
    writeJson(
      KEYS.projects,
      current.map((row) => (row.id === project.id ? project : row)),
    );
  },

  async removeProject(id) {
    const current = ensureCollection(KEYS.projects, sampleProjects);
    writeJson(KEYS.projects, current.filter((row) => row.id !== id));
  },

  async putCertification(certification) {
    const current = ensureCollection(KEYS.certifications, sampleCertifications);
    writeJson(KEYS.certifications, [
      certification,
      ...current.filter((row) => row.id !== certification.id),
    ]);
  },

  async removeCertification(id) {
    const current = ensureCollection(KEYS.certifications, sampleCertifications);
    writeJson(KEYS.certifications, current.filter((row) => row.id !== id));
  },

  async addEnquiry(enquiry) {
    const current = readJson<Enquiry[]>(KEYS.enquiries, []);
    writeJson(KEYS.enquiries, [enquiry, ...current].slice(0, 50));
  },

  async putProfile(profile) {
    writeJson(KEYS.profile, profile);
  },

  async putSettings(settings) {
    writeJson(KEYS.settings, settings);
  },
};

export { hasSupabaseConfig };

export async function createRepository(): Promise<ShowcaseRepository> {
  if (!hasSupabaseConfig()) return localRepository;
  try {
    const { supabaseRepository } = await import('./supabaseRepository');
    return supabaseRepository;
  } catch (error) {
    console.warn('[gsplay] Supabase client unavailable, using local storage.', error);
    return localRepository;
  }
}