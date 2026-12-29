import { useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sidebar } from '@/components/Sidebar';
import { TopBar } from '@/components/TopBar';
import { AuthDialog } from '@/components/AuthDialog';
import { SettingsDialog } from '@/components/SettingsDialog';
import { UploadModal } from '@/components/upload/UploadModal';
import { ToastHost } from '@/components/ui/ToastHost';
import { HomeView } from '@/views/HomeView';
import { ServicesView } from '@/views/ServicesView';
import { CertificationsView } from '@/views/CertificationsView';
import { ProfileView } from '@/views/ProfileView';
import { ShowcaseProvider, useShowcase } from '@/store/ShowcaseContext';
import { cn } from '@/lib/cn';

function LoadingStage() {
  return (
    <div className="flex flex-col gap-gutter-lg" aria-busy="true" aria-label="Loading showcase">
      <div className="relative min-h-[440px] overflow-hidden rounded-lg border border-secondary/20 bg-surface-container lg:min-h-[500px]">
        <motion.div
          animate={{ opacity: [0.35, 0.7, 0.35] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-0 bg-gradient-to-tr from-surface-container-low via-surface-container-high to-surface-container-low"
        />
      </div>
      <div className="no-scrollbar flex gap-gutter-md overflow-x-auto pb-2 md:grid md:grid-cols-3 md:overflow-visible md:pb-0 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-[58px] min-w-[132px] shrink-0 rounded-md bg-surface-container tile-glow-border md:min-w-0" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 md:gap-gutter-lg xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-[220px] rounded-md border border-secondary/15 bg-surface-container" />
        ))}
      </div>
    </div>
  );
}

function Footer() {
  const { projects, certifications, repositoryKind } = useShowcase();
  return (
    <footer className="mt-gutter-xs flex flex-wrap items-center justify-between gap-gutter-sm border-t border-secondary/15 pt-gutter-lg font-label text-label-sm text-on-surface-variant">
      <span>
        G'splay — For Product Designers &amp; Developers
      </span>
      <span>
        {projects.length} showcased builds · {certifications.length} credentials ·{' '}
        {repositoryKind === 'supabase' ? 'Supabase' : 'device storage'}
      </span>
    </footer>
  );
}

function Shell() {
  const { settings, status, loadError, refresh } = useShowcase();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  return (
    <div
      className={cn('relative flex min-h-screen bg-surface', settings.ambientGlow && 'ambient-glow-canvas')}
    >
      <Sidebar onOpenSettings={() => setSettingsOpen(true)} />

      <main className="min-w-0 flex-1 pl-0 md:pl-24">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-section px-gutter-md pt-20 pb-gutter-lg md:pt-gutter-lg lg:px-gutter-xl">
          <TopBar onOpenAuth={() => setAuthOpen(true)} />

          {status === 'error' && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-gutter-md rounded-md border border-error/40 bg-error/10 p-gutter-md"
            >
              <span className="font-body text-body-md text-on-surface">
                Supabase could not be read. {loadError}
              </span>
              <button
                type="button"
                onClick={refresh}
                className="cursor-pointer touch-manipulation select-none rounded border border-secondary/40 bg-surface-container px-gutter-md py-2 font-label text-label-sm text-on-surface transition-colors duration-state-change hover:border-secondary"
              >
                Retry connection
              </button>
            </div>
          )}

          {status === 'loading' ? (
            <LoadingStage />
          ) : (
            <Routes>
              <Route path="/" element={<HomeView />} />
              <Route path="/services" element={<ServicesView />} />
              <Route path="/certifications" element={<CertificationsView />} />
              <Route path="/profile" element={<ProfileView />} />
              <Route path="*" element={<HomeView />} />
            </Routes>
          )}

          <Footer />
        </div>
      </main>

      <UploadModal />
      <AuthDialog open={authOpen} onClose={() => setAuthOpen(false)} />
      <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <ToastHost />
    </div>
  );
}

export default function App() {
  return (
    <ShowcaseProvider>
      <Shell />
    </ShowcaseProvider>
  );
}
