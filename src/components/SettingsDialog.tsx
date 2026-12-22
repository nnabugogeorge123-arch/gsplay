import { useState } from 'react';
import { Download, RotateCcw, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { SelectInput } from '@/components/ui/Field';
import { Toggle } from '@/components/ui/Toggle';
import { clearShowcase, exportSnapshot } from '@/lib/localStore';
import { useShowcase } from '@/store/ShowcaseContext';

export function SettingsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { settings, updateSettings, projects, certifications, enquiries, featureProject, repositoryKind, notify } =
    useShowcase();
  const [confirmReset, setConfirmReset] = useState(false);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(exportSnapshot(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `gsplay-showcase-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    notify('Showcase exported as JSON.');
  };

  return (
    <Modal
      open={open}
      onClose={() => {
        setConfirmReset(false);
        onClose();
      }}
      title="Workspace & showcase settings"
      description="Hero stage defaults, availability signal and local data."
    >
      <div className="flex flex-col gap-gutter-md">
        <Toggle
          checked={settings.availabilityBadge}
          onChange={(next) => updateSettings({ availabilityBadge: next })}
          label="Show availability badge"
          description="The pulsing status chip in the top bar."
        />
        <Toggle
          checked={settings.ambientGlow}
          onChange={(next) => updateSettings({ ambientGlow: next })}
          label="GritCo Blue ambient glow"
          description="Soft radial lighting behind the showcase shell."
        />

        <label className="flex flex-col gap-gutter-xs rounded border border-secondary/20 bg-surface-container-low p-gutter-md">
          <span className="font-body text-body-md text-on-surface">Featured on the hero stage</span>
          <SelectInput
            value={settings.featuredProjectId ?? ''}
            onChange={(event) => featureProject(event.target.value)}
            aria-label="Featured project"
          >
            {projects.length === 0 && <option value="">No projects yet</option>}
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.title} · {project.category}
              </option>
            ))}
          </SelectInput>
        </label>

        <div className="rounded border border-secondary/20 bg-surface-container-low p-gutter-md">
          <p className="font-label text-label-sm text-secondary">Storage</p>
          <p className="mt-1 font-body text-body-md text-on-surface-variant">
            {repositoryKind === 'supabase'
              ? 'Supabase is connected — rows persist to your project database.'
              : 'localStorage on this device. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to switch to Postgres + Auth.'}
          </p>
          <p className="mt-2 font-label text-label-sm text-on-surface-variant">
            {projects.length} projects · {certifications.length} certifications · {enquiries.length}{' '}
            enquiries captured
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-secondary/15 pt-gutter-md">
          <Button
            size="sm"
            variant="secondary"
            onClick={exportJson}
            leading={<Download size={15} aria-hidden />}
          >
            Export JSON
          </Button>
          {confirmReset ? (
            <div className="flex items-center gap-gutter-sm">
              <span className="inline-flex items-center gap-1 font-label text-label-sm text-error">
                <TriangleAlert size={14} aria-hidden />
                Delete your uploads?
              </span>
              <Button
                size="sm"
                variant="danger"
                onClick={() => {
                  clearShowcase();
                  window.location.reload();
                }}
              >
                Confirm reset
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setConfirmReset(false)}>
                Keep
              </Button>
            </div>
          ) : (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setConfirmReset(true)}
              leading={<RotateCcw size={15} aria-hidden />}
            >
              Reset showcase
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
