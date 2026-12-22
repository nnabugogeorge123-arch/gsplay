import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  Certification,
  Enquiry,
  Profile,
  ShowcaseData,
  ShowcaseProject,
} from '@/types';
import { defaultProfile, defaultSettings } from '@/data/samples';
import type { ShowcaseRepository } from './repository';

type Row = Record<string, unknown>;

const url = import.meta.env.VITE_SUPABASE_URL ?? '';
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';

const client: SupabaseClient = createClient(url, anonKey, {
  auth: { persistSession: true, autoRefreshToken: true },
});

const str = (value: unknown, fallback = ''): string =>
  typeof value === 'string' ? value : fallback;
const arr = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
const bool = (value: unknown, fallback = false): boolean =>
  typeof value === 'boolean' ? value : fallback;

const toProject = (row: Row): ShowcaseProject => ({
  id: str(row.id),
  title: str(row.title),
  category: str(row.category, 'Webs') as ShowcaseProject['category'],
  summary: str(row.summary),
  description: str(row.description),
  url: str(row.url),
  thumbnail: str(row.thumbnail),
  tags: arr(row.tags),
  isSample: bool(row.is_sample),
  createdAt: str(row.created_at),
});

const toCertification = (row: Row): Certification => ({
  id: str(row.id),
  title: str(row.title),
  issuer: str(row.issuer),
  credentialId: str(row.credential_id),
  track: str(row.track, 'Other') as Certification['track'],
  issuedOn: str(row.issued_on),
  verifyUrl: str(row.verify_url),
  summary: str(row.summary),
  attachment: (row.attachment as Certification['attachment']) ?? null,
  isSample: bool(row.is_sample),
  createdAt: str(row.created_at),
});

const toEnquiry = (row: Row): Enquiry => ({
  id: str(row.id),
  name: str(row.name),
  email: str(row.email),
  type: str(row.type, 'Job Enquiry') as Enquiry['type'],
  timeline: str(row.timeline, 'Flexible') as Enquiry['timeline'],
  brief: str(row.brief),
  createdAt: str(row.created_at),
});

async function rows(table: string, order?: string): Promise<Row[]> {
  let query = client.from(table).select('*');
  if (order) query = query.order(order, { ascending: false });
  const { data, error } = await query;
  if (error) throw new Error(`${table}: ${error.message}`);
  return (data ?? []) as Row[];
}

async function single(table: string, id = 'self'): Promise<Row | null> {
  const { data, error } = await client.from(table).select('*').eq('id', id).maybeSingle();
  if (error) throw new Error(`${table}: ${error.message}`);
  return (data as Row) ?? null;
}

export const supabaseRepository: ShowcaseRepository = {
  kind: 'supabase',

  async load(): Promise<ShowcaseData> {
    const [projectRows, certRows, enquiryRows, profileRow, settingRow] = await Promise.all([
      rows('gsplay_projects', 'created_at'),
      rows('gsplay_certifications', 'issued_on'),
      rows('gsplay_enquiries', 'created_at'),
      single('gsplay_profile'),
      single('gsplay_settings'),
    ]);

    return {
      projects: projectRows.map(toProject),
      certifications: certRows.map(toCertification),
      enquiries: enquiryRows.map(toEnquiry),
      profile: profileRow
        ? {
            ...defaultProfile,
            name: str(profileRow.name, defaultProfile.name),
            initials: str(profileRow.initials, defaultProfile.initials),
            role: str(profileRow.role, defaultProfile.role),
            bio: str(profileRow.bio, defaultProfile.bio),
            location: str(profileRow.location, defaultProfile.location),
            availability: str(profileRow.availability, defaultProfile.availability),
            links: Array.isArray(profileRow.links)
              ? (profileRow.links as Profile['links'])
              : defaultProfile.links,
          }
        : defaultProfile,
      settings: {
        ...defaultSettings,
        availabilityBadge: bool(settingRow?.availability_badge, true),
        ambientGlow: bool(settingRow?.ambient_glow, true),
        featuredProjectId: str(settingRow?.featured_project_id) || null,
      },
    };
  },

  async putProject(project) {
    const { error } = await client.from('gsplay_projects').upsert({
      id: project.id,
      title: project.title,
      category: project.category,
      summary: project.summary,
      description: project.description,
      url: project.url,
      thumbnail: project.thumbnail,
      tags: project.tags,
      is_sample: project.isSample,
      created_at: project.createdAt,
    });
    if (error) throw new Error(error.message);
  },

  async removeProject(id) {
    const { error } = await client.from('gsplay_projects').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  async putCertification(certification) {
    const { error } = await client.from('gsplay_certifications').upsert({
      id: certification.id,
      title: certification.title,
      issuer: certification.issuer,
      credential_id: certification.credentialId,
      track: certification.track,
      issued_on: certification.issuedOn,
      verify_url: certification.verifyUrl,
      summary: certification.summary,
      attachment: certification.attachment,
      is_sample: certification.isSample,
      created_at: certification.createdAt,
    });
    if (error) throw new Error(error.message);
  },

  async removeCertification(id) {
    const { error } = await client.from('gsplay_certifications').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  async addEnquiry(enquiry) {
    const { error } = await client
      .from('gsplay_enquiries')
      .insert({
        id: enquiry.id,
        name: enquiry.name,
        email: enquiry.email,
        type: enquiry.type,
        timeline: enquiry.timeline,
        brief: enquiry.brief,
        created_at: enquiry.createdAt,
      });
    if (error) throw new Error(error.message);
  },

  async putProfile(profile) {
    const { error } = await client.from('gsplay_profile').upsert({
      id: 'self',
      name: profile.name,
      initials: profile.initials,
      role: profile.role,
      bio: profile.bio,
      location: profile.location,
      availability: profile.availability,
      links: profile.links,
    });
    if (error) throw new Error(error.message);
  },

  async putSettings(settings) {
    const { error } = await client.from('gsplay_settings').upsert({
      id: 'self',
      availability_badge: settings.availabilityBadge,
      ambient_glow: settings.ambientGlow,
      featured_project_id: settings.featuredProjectId,
    });
    if (error) throw new Error(error.message);
  },
};
