import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BadgeCheck, Globe } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { AuthPanel } from '@/components/AuthPanel';
import { WebsiteForm } from './WebsiteForm';
import { CertificateForm } from './CertificateForm';
import { useShowcase } from '@/store/ShowcaseContext';
import { cn } from '@/lib/cn';
import type { UploadTab } from '@/types';

const TABS: { key: UploadTab; label: string; icon: typeof Globe }[] = [
  { key: 'website', label: 'Website / Figma', icon: Globe },
  { key: 'certificate', label: 'Certification', icon: BadgeCheck },
];

export function UploadModal() {
  const { upload, closeUpload, projects, requiresAuth, session, authReady } = useShowcase();
  const navigate = useNavigate();
  const [tab, setTab] = useState<UploadTab>(upload.tab);
  const needsAuth = requiresAuth && (!authReady || !session);

  const editing = upload.editingProjectId
    ? projects.find((project) => project.id === upload.editingProjectId) ?? null
    : null;

  useEffect(() => {
    if (!upload.open) return;
    setTab(upload.editingProjectId ? 'website' : upload.tab);
  }, [upload.open, upload.tab, upload.editingProjectId]);

  const finish = () => {
    const wentToCertifications = tab === 'certificate';
    closeUpload();
    if (wentToCertifications) navigate('/certifications');
  };

  return (
    <Modal
      open={upload.open}
      onClose={closeUpload}
      size="lg"
      title={editing ? 'Edit featured project' : 'Upload to your showcase'}
      description={
        editing
          ? 'Update the hero stage copy, live link and thumbnail.'
          : 'Feature a live website or Figma prototype, or attach a tech certificate you have earned.'
      }
    >
      <div
        role="tablist"
        aria-label="Upload type"
        className="mb-gutter-lg inline-flex rounded border border-secondary/25 bg-surface-container-low p-1"
      >
        {TABS.map((item) => {
          const isActive = tab === item.key;
          const Glyph = item.icon;
          return (
            <button
              key={item.key}
              role="tab"
              type="button"
              aria-selected={isActive}
              onClick={() => setTab(item.key)}
              className={cn(
                'relative inline-flex cursor-pointer items-center gap-gutter-xs rounded border px-gutter-md py-2 font-label text-label-sm transition-colors duration-state-change',
                isActive
                  ? 'border-secondary/60 bg-primary text-on-primary shadow-glow-soft'
                  : 'border-transparent text-on-surface-variant hover:text-on-surface',
              )}
            >
              <Glyph size={15} aria-hidden />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {tab === 'website' ? (
        needsAuth ? (
          <div className="flex flex-col gap-gutter-md">
            <p className="font-body text-body-md text-on-surface-variant">
              {authReady
                ? 'Uploads write a row to the Supabase projects table stamped with your user id, so only you can edit or delete them afterwards.'
                : 'Checking your Supabase session…'}
            </p>
            {authReady && <AuthPanel />}
          </div>
        ) : (
          <WebsiteForm key={editing?.id ?? 'new-project'} editing={editing} onDone={finish} />
        )
      ) : (
        <CertificateForm key="new-certification" onDone={finish} />
      )}
    </Modal>
  );
}
