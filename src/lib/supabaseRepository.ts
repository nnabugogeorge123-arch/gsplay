import type { ShowcaseData, ShowcaseProject } from '@/types';
import { supabase } from './supabaseClient';
import { loadDeviceWorkspace, localRepository, type ShowcaseRepository } from './repository';

type Row = Record<string, unknown>;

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
  userId: str(row.user_id) || null,
  createdAt: str(row.created_at),
});

const columns = (project: ShowcaseProject) => ({
  title: project.title,
  category: project.category,
  summary: project.summary,
  description: project.description,
  url: project.url,
  thumbnail: project.thumbnail,
  tags: project.tags,
  is_sample: project.isSample,
});

async function requireUserId(): Promise<string> {
  const { data, error } = await supabase().auth.getSession();
  if (error) throw new Error(error.message);
  const user = data.session?.user;
  if (!user) throw new Error('Sign in to Supabase before publishing a project.');
  return user.id;
}

export const supabaseRepository: ShowcaseRepository = {
  kind: 'supabase',

  async load(): Promise<ShowcaseData> {
    const { data, error } = await supabase()
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(`projects: ${error.message}`);
    return {
      projects: ((data ?? []) as Row[]).map(toProject),
      ...loadDeviceWorkspace(),
    };
  },

  async createProject(project) {
    const userId = await requireUserId();
    const { error } = await supabase().from('projects').insert({
      id: project.id,
      ...columns(project),
      user_id: userId,
      created_at: project.createdAt,
    });
    if (error) throw new Error(error.message);
  },

  async updateProject(project) {
    const { data, error } = await supabase()
      .from('projects')
      .update(columns(project))
      .eq('id', project.id)
      .select('id');
    if (error) throw new Error(error.message);
    if (!data || data.length === 0) {
      throw new Error('Supabase rejected the edit — only the owner can change this project.');
    }
  },

  async removeProject(id) {
    const { data, error } = await supabase().from('projects').delete().eq('id', id).select('id');
    if (error) throw new Error(error.message);
    if (!data || data.length === 0) {
      throw new Error('Supabase rejected the delete — only the owner can remove this project.');
    }
  },

  putCertification: localRepository.putCertification,
  removeCertification: localRepository.removeCertification,
  addEnquiry: localRepository.addEnquiry,
  putProfile: localRepository.putProfile,
  putSettings: localRepository.putSettings,
};