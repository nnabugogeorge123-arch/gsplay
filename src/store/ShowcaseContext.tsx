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
import {
  createRepository,
  type RepositoryKind,
  type ShowcaseRepository,
} from '@/lib/repository';
import { StorageFullError } from '@/lib/localStore';

type LoadStatus = 'loading' | 'ready' | 'error';

interface UploadState {
  open: boolean;
  tab: UploadTab;
  editingProjectId: string | null;
}

interface ShowcaseContextValue {
  status: LoadStatus;
  repositoryKind: RepositoryKind;
  projects: ShowcaseProject[];
  certifications: Certification[];
  enquiries: Enquiry[];
  profile: Profile;
  settings: Settings;
  featuredProject: ShowcaseProject | null;
  upload: UploadState;
  toast: { id: number; message: string; tone: 'info' | 'error' } | null;
  addProject: (input: NewProject) => ShowcaseProject;
  updateProject: (project: ShowcaseProject) => void;
  removeProject: (id: string) => void;
  featureProject: (id: string) => void;
  addCertification: (input: NewCertification) => Certification;
  removeCertification: (id: string) => void;
  submitEnquiry: (input: Omit<Enquiry, 'id' | 'createdAt'>) => Promise<boolean>;
  updateProfile: (patch: Partial<Profile>) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  openUpload: (tab?: UploadTab, editingProjectId?: string | null) => void;
  closeUpload: () => void;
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
  const toastTimer = useRef<number | null>(null);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [repositoryKind, setRepositoryKind] = useState<RepositoryKind>('local');
  const [data, setData] = useState<ShowcaseData>(emptyData);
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

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const repository = await createRepository();
        repositoryRef.current = repository;
        const loaded = await repository.load();
        if (cancelled) return;
        dataRef.current = loaded;
        setData(loaded);
        setRepositoryKind(repository.kind);
        setStatus('ready');
      } catch (error) {
        console.error('[gsplay] initial load failed', error);
        if (!cancelled) setStatus('error');
      }
    })();
    return () => {
      cancelled = true;
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  /**
   * Optimistic local update + write-through. `settings` and `profile` persist
   * automatically whenever a mutation produces a new object for them.
   */
  const commit = useCallback(
    (
      mutate: (current: ShowcaseData) => ShowcaseData,
      extra?: (next: ShowcaseData) => Promise<unknown> | undefined,
    ) => {
      const current = dataRef.current;
      const next = mutate(current);
      dataRef.current = next;
      setData(next);

      const tasks: Array<Promise<unknown>> = [];
      const queue = (task?: Promise<unknown>) => {
        if (task) tasks.push(task);
      };
      queue(extra?.(next));
      if (next.settings !== current.settings) {
        queue(repositoryRef.current?.putSettings(next.settings));
      }
      if (next.profile !== current.profile) {
        queue(repositoryRef.current?.putProfile(next.profile));
      }
      void Promise.all(tasks).catch((error: unknown) => notify(messageOf(error), 'error'));
    },
    [notify],
  );

  const addProject = useCallback(
    (input: NewProject): ShowcaseProject => {
      const project: ShowcaseProject = {
        ...input,
        id: createId('project'),
        isSample: false,
        createdAt: nowIso(),
      };
      commit(
        (current) => ({
          ...current,
          projects: [project, ...current.projects],
          settings: { ...current.settings, featuredProjectId: project.id },
        }),
        () => repositoryRef.current?.putProject(project),
      );
      return project;
    },
    [commit],
  );

  const updateProject = useCallback(
    (project: ShowcaseProject) => {
      commit(
        (current) => ({
          ...current,
          projects: current.projects.map((row) => (row.id === project.id ? project : row)),
        }),
        () => repositoryRef.current?.putProject(project),
      );
    },
    [commit],
  );

  const removeProject = useCallback(
    (id: string) => {
      commit(
        (current) => ({
          ...current,
          projects: current.projects.filter((row) => row.id !== id),
          settings:
            current.settings.featuredProjectId === id
              ? { ...current.settings, featuredProjectId: null }
              : current.settings,
        }),
        () => repositoryRef.current?.removeProject(id),
      );
    },
    [commit],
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
        (current) => ({
          ...current,
          certifications: [certification, ...current.certifications],
        }),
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

  const openUpload = useCallback(
    (tab: UploadTab = 'website', editingProjectId: string | null = null) => {
      setUpload({ open: true, tab, editingProjectId });
    },
    [],
  );

  const closeUpload = useCallback(() => {
    setUpload((current) => ({ ...current, open: false, editingProjectId: null }));
  }, []);

  const featuredProject = useMemo(() => {
    const pinned = data.projects.find((row) => row.id === data.settings.featuredProjectId);
    return pinned ?? data.projects[0] ?? null;
  }, [data.projects, data.settings.featuredProjectId]);

  const value = useMemo<ShowcaseContextValue>(
    () => ({
      status,
      repositoryKind,
      projects: data.projects,
      certifications: data.certifications,
      enquiries: data.enquiries,
      profile: data.profile,
      settings: data.settings,
      featuredProject,
      upload,
      toast,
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
      notify,
    }),
    [
      status,
      repositoryKind,
      data,
      featuredProject,
      upload,
      toast,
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
