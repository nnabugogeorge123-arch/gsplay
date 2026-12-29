import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { Session } from '@supabase/supabase-js';
import type {
  Certification,
  Enquiry,
  NewCertification,
  NewProject,
  Profile,
  Settings,
  ShowcaseData,
  ShowcaseProject,
  UploadTab,
} from '@/types';
import { defaultProfile, defaultSettings } from '@/data/samples';
import { createId, nowIso } from '@/lib/format';
import { createRepository, type RepositoryKind, type ShowcaseRepository } from '@/lib/repository';
import { envConnection, readConnection } from '@/lib/supabaseConnection';
import { StorageFullError } from '@/lib/localStore';

type LoadStatus = 'loading' | 'ready' | 'error';

export interface AuthResult {
  ok: boolean;
  message: string;
  needsConfirmation?: boolean;
}

interface UploadState {
  open: boolean;
  tab: UploadTab;
  editingProjectId: string | null;
}

interface ShowcaseContextValue {
  status: LoadStatus;
  loadError: string | null;
  repositoryKind: RepositoryKind;
  requiresAuth: boolean;
  connectionUrl: string;
  envLocked: boolean;
  session: Session | null;
  authReady: boolean;
  projects: ShowcaseProject[];
  certifications: Certification[];
  enquiries: Enquiry[];
  profile: Profile;
  settings: Settings;
  featuredProject: ShowcaseProject | null;
  upload: UploadState;
  toast: { id: number; message: string; tone: 'info' | 'error' } | null;
  canManage: (project: ShowcaseProject) => boolean;
  addProject: (input: NewProject) => Promise<ShowcaseProject | null>;
  updateProject: (project: ShowcaseProject) => Promise<boolean>;
  removeProject: (id: string) => Promise<boolean>;
  featureProject: (id: string) => void;
  addCertification: (input: NewCertification) => Certification;
  removeCertification: (id: string) => void;
  submitEnquiry: (input: Omit<Enquiry, 'id' | 'createdAt'>) => Promise<boolean>;
  updateProfile: (patch: Partial<Profile>) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  openUpload: (tab?: UploadTab, editingProjectId?: string | null) => void;
  closeUpload: () => void;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (email: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  refresh: () => void;
  notify: (message: string, tone?: 'info' | 'error') => void;
}

const emptyData: ShowcaseData = {
  projects: [],
  certifications: [],
  enquiries: [],
  profile: defaultProfile,
  settings: defaultSettings,
};

const ShowcaseContext = createContext<ShowcaseContextValue | null>(null);

function messageOf(error: unknown): string {
  if (error instanceof StorageFullError) return error.message;
  if (error instanceof Error) return error.message;
  return 'Something went wrong while saving.';
}

export function ShowcaseProvider({ children }: { children: ReactNode }) {
  const repositoryRef = useRef<ShowcaseRepository | null>(null);
  const dataRef = useRef<ShowcaseData>(emptyData);
  const sessionRef = useRef<Session | null>(null);
  const toastTimer = useRef<number | null>(null);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [repositoryKind, setRepositoryKind] = useState<RepositoryKind>('local');
  const [connectionUrl, setConnectionUrl] = useState('');
  const [envLocked, setEnvLocked] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [data, setData] = useState<ShowcaseData>(emptyData);
  const [reloadKey, setReloadKey] = useState(0);
  const [upload, setUpload] = useState<UploadState>({
    open: false,
    tab: 'website',
    editingProjectId: null,
  });
  const [toast, setToast] = useState<ShowcaseContextValue['toast']>(null);

  const notify = useCallback((message: string, tone: 'info' | 'error' = 'info') => {
    setToast({ id: Date.now(), message, tone });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 4600);
  }, []);

  const apply = useCallback((next: ShowcaseData) => {
    dataRef.current = next;
    setData(next);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    setLoadError(null);
    void (async () => {
      try {
        const repository = await createRepository();
        repositoryRef.current = repository;
        if (repository.kind === 'supabase') {
          if (!cancelled) {
            setConnectionUrl(readConnection()?.url ?? '');
            setEnvLocked(Boolean(envConnection));
          }
        }
        const loaded = await repository.load();
        if (cancelled) return;
        dataRef.current = loaded;
        setData(loaded);
        setRepositoryKind(repository.kind);
        setStatus('ready');
      } catch (error) {
        console.error('[gsplay] initial load failed', error);
        if (!cancelled) {
          setLoadError(messageOf(error));
          setStatus('error');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  useEffect(() => () => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
  }, []);

  useEffect(() => {
    if (repositoryKind !== 'supabase') {
      sessionRef.current = null;
      setSession(null);
      setAuthReady(true);
      return;
    }
    let cancelled = false;
    let unsubscribe: (() => void) | null = null;
    void (async () => {
      const { supabase } = await import('@/lib/supabaseClient');
      const client = supabase();
      const { data: existing } = await client.auth.getSession();
      if (cancelled) return;
      sessionRef.current = existing.session ?? null;
      setSession(existing.session ?? null);
      setAuthReady(true);
      const { data: listener } = client.auth.onAuthStateChange((_event, next) => {
        sessionRef.current = next;
        setSession(next);
      });
      unsubscribe = () => listener.subscription.unsubscribe();
    })();
    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [repositoryKind]);

  /** Optimistic local update + write-through for device-owned workspace fields. */
  const commit = useCallback(
    (
      mutate: (current: ShowcaseData) => ShowcaseData,
      extra?: (next: ShowcaseData) => Promise<unknown> | undefined,
    ) => {
      const current = dataRef.current;
      const next = mutate(current);
      apply(next);

      const tasks: Array<Promise<unknown>> = [];
      const queue = (task?: Promise<unknown>) => {
        if (task) tasks.push(task);
      };
      queue(extra?.(next));
      if (next.settings !== current.settings) queue(repositoryRef.current?.putSettings(next.settings));
      if (next.profile !== current.profile) queue(repositoryRef.current?.putProfile(next.profile));
      void Promise.all(tasks).catch((error: unknown) => notify(messageOf(error), 'error'));
    },
    [apply, notify],
  );

  const requiresAuth = repositoryKind === 'supabase';

  const ownerCheck = useCallback(
    (project: ShowcaseProject | undefined): string | null => {
      if (!requiresAuth) return null;
      const uid = sessionRef.current?.user.id;
      if (!uid) return 'Sign in to Supabase to manage projects.';
      if (!project || project.userId !== uid) return 'Only the owner can change this project.';
      return null;
    },
    [requiresAuth],
  );

  const addProject = useCallback(
    async (input: NewProject): Promise<ShowcaseProject | null> => {
      if (requiresAuth && !sessionRef.current) {
        notify('Sign in to Supabase before publishing a project.', 'error');
        return null;
      }
      const project: ShowcaseProject = {
        ...input,
        id: createId('project'),
        isSample: false,
        userId: sessionRef.current?.user.id ?? null,
        createdAt: nowIso(),
      };
      const previous = dataRef.current;
      apply({
        ...previous,
        projects: [project, ...previous.projects],
        settings: { ...previous.settings, featuredProjectId: project.id },
      });
      try {
        await repositoryRef.current?.createProject(project);
        void repositoryRef.current?.putSettings(dataRef.current.settings);
        return project;
      } catch (error) {
        apply(previous);
        notify(messageOf(error), 'error');
        return null;
      }
    },
    [apply, notify, requiresAuth],
  );

  const updateProject = useCallback(
    async (project: ShowcaseProject): Promise<boolean> => {
      const previous = dataRef.current;
      const denial = ownerCheck(previous.projects.find((row) => row.id === project.id));
      if (denial) {
        notify(denial, 'error');
        return false;
      }
      apply({
        ...previous,
        projects: previous.projects.map((row) => (row.id === project.id ? project : row)),
      });
      try {
        await repositoryRef.current?.updateProject(project);
        return true;
      } catch (error) {
        apply(previous);
        notify(messageOf(error), 'error');
        return false;
      }
    },
    [apply, notify, ownerCheck],
  );

  const removeProject = useCallback(
    async (id: string): Promise<boolean> => {
      const previous = dataRef.current;
      const denial = ownerCheck(previous.projects.find((row) => row.id === id));
      if (denial) {
        notify(denial, 'error');
        return false;
      }
      apply({
        ...previous,
        projects: previous.projects.filter((row) => row.id !== id),
        settings:
          previous.settings.featuredProjectId === id
            ? { ...previous.settings, featuredProjectId: null }
            : previous.settings,
      });
      try {
        await repositoryRef.current?.removeProject(id);
        void repositoryRef.current?.putSettings(dataRef.current.settings);
        return true;
      } catch (error) {
        apply(previous);
        notify(messageOf(error), 'error');
        return false;
      }
    },
    [apply, notify, ownerCheck],
  );

  const featureProject = useCallback(
    (id: string) => {
      commit((current) => ({
        ...current,
        settings: { ...current.settings, featuredProjectId: id },
      }));
    },
    [commit],
  );

  const addCertification = useCallback(
    (input: NewCertification): Certification => {
      const certification: Certification = {
        ...input,
        id: createId('cert'),
        isSample: false,
        createdAt: nowIso(),
      };
      commit(
        (current) => ({ ...current, certifications: [certification, ...current.certifications] }),
        () => repositoryRef.current?.putCertification(certification),
      );
      return certification;
    },
    [commit],
  );

  const removeCertification = useCallback(
    (id: string) => {
      commit(
        (current) => ({
          ...current,
          certifications: current.certifications.filter((row) => row.id !== id),
        }),
        () => repositoryRef.current?.removeCertification(id),
      );
    },
    [commit],
  );

  const submitEnquiry = useCallback(
    async (input: Omit<Enquiry, 'id' | 'createdAt'>) => {
      const enquiry: Enquiry = { ...input, id: createId('enq'), createdAt: nowIso() };
      commit((current) => ({ ...current, enquiries: [enquiry, ...current.enquiries] }));
      const repository = repositoryRef.current;
      if (!repository) return true;
      try {
        await repository.addEnquiry(enquiry);
        return true;
      } catch (error) {
        notify(messageOf(error), 'error');
        return false;
      }
    },
    [commit, notify],
  );

  const updateProfile = useCallback(
    (patch: Partial<Profile>) => {
      commit((current) => ({ ...current, profile: { ...current.profile, ...patch } }));
    },
    [commit],
  );

  const updateSettings = useCallback(
    (patch: Partial<Settings>) => {
      commit((current) => ({ ...current, settings: { ...current.settings, ...patch } }));
    },
    [commit],
  );

  const openUpload = useCallback((tab: UploadTab = 'website', editingProjectId: string | null = null) => {
    setUpload({ open: true, tab, editingProjectId });
  }, []);

  const closeUpload = useCallback(() => {
    setUpload((current) => ({ ...current, open: false, editingProjectId: null }));
  }, []);

  const signIn = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      try {
        const { supabase } = await import('@/lib/supabaseClient');
        const { data: result, error } = await supabase().auth.signInWithPassword({ email, password });
        if (error) return { ok: false, message: error.message };
        sessionRef.current = result.session;
        setSession(result.session);
        notify(`Signed in as ${result.user?.email ?? email}.`);
        return { ok: true, message: '' };
      } catch (error) {
        return { ok: false, message: messageOf(error) };
      }
    },
    [notify],
  );

  const signUp = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      try {
        const { supabase } = await import('@/lib/supabaseClient');
        const { data: result, error } = await supabase().auth.signUp({ email, password });
        if (error) return { ok: false, message: error.message };
        if (!result.session) {
          return {
            ok: true,
            needsConfirmation: true,
            message: 'Account created. Confirm the email Supabase just sent, then sign in.',
          };
        }
        sessionRef.current = result.session;
        setSession(result.session);
        notify(`Account ready — signed in as ${email}.`);
        return { ok: true, message: '' };
      } catch (error) {
        return { ok: false, message: messageOf(error) };
      }
    },
    [notify],
  );

  const signOut = useCallback(async () => {
    try {
      const { supabase } = await import('@/lib/supabaseClient');
      await supabase().auth.signOut();
    } catch (error) {
      notify(messageOf(error), 'error');
    }
    sessionRef.current = null;
    setSession(null);
    notify('Signed out — the showcase stays public.');
  }, [notify]);

  const refresh = useCallback(() => setReloadKey((key) => key + 1), []);

  const canManage = useCallback(
    (project: ShowcaseProject) => {
      if (!requiresAuth) return true;
      const uid = session?.user.id;
      return Boolean(uid && project.userId && uid === project.userId);
    },
    [requiresAuth, session],
  );

  const featuredProject = useMemo(() => {
    const pinned = data.projects.find((row) => row.id === data.settings.featuredProjectId);
    return pinned ?? data.projects[0] ?? null;
  }, [data.projects, data.settings.featuredProjectId]);

  const value = useMemo<ShowcaseContextValue>(
    () => ({
      status,
      loadError,
      repositoryKind,
      requiresAuth,
      connectionUrl,
      envLocked,
      session,
      authReady,
      projects: data.projects,
      certifications: data.certifications,
      enquiries: data.enquiries,
      profile: data.profile,
      settings: data.settings,
      featuredProject,
      upload,
      toast,
      canManage,
      addProject,
      updateProject,
      removeProject,
      featureProject,
      addCertification,
      removeCertification,
      submitEnquiry,
      updateProfile,
      updateSettings,
      openUpload,
      closeUpload,
      signIn,
      signUp,
      signOut,
      refresh,
      notify,
    }),
    [
      status,
      loadError,
      repositoryKind,
      requiresAuth,
      connectionUrl,
      envLocked,
      session,
      authReady,
      data,
      featuredProject,
      upload,
      toast,
      canManage,
      addProject,
      updateProject,
      removeProject,
      featureProject,
      addCertification,
      removeCertification,
      submitEnquiry,
      updateProfile,
      updateSettings,
      openUpload,
      closeUpload,
      signIn,
      signUp,
      signOut,
      refresh,
      notify,
    ],
  );

  return <ShowcaseContext.Provider value={value}>{children}</ShowcaseContext.Provider>;
}

export function useShowcase(): ShowcaseContextValue {
  const context = useContext(ShowcaseContext);
  if (!context) throw new Error('useShowcase must be used inside <ShowcaseProvider>');
  return context;
}