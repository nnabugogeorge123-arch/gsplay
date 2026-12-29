import { useState } from 'react';
import { Database, Download, LogOut, Plug, RotateCcw, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Field, SelectInput, TextInput } from '@/components/ui/Field';
import { Toggle } from '@/components/ui/Toggle';
import { clearShowcase, exportSnapshot } from '@/lib/localStore';
import { clearConnection, saveConnection } from '@/lib/supabaseConnection';
import { useShowcase } from '@/store/ShowcaseContext';

export function SettingsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const {
    settings,
    updateSettings,
    projects,
    certifications,
    enquiries,
    featureProject,
    repositoryKind,
    requiresAuth,
    session,
    connectionUrl,
    envLocked,
    signOut,
    notify,
  } = useShowcase();
  const [confirmReset, setConfirmReset] = useState(false);
  const [url, setUrl] = useState('');
  const [anonKey, setAnonKey] = useState('');
  const [connError, setConnError] = useState('');

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(exportSnapshot(), null, 2)], { type: 'application/json' });
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = `gsplay-showcase-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(objectUrl);
    notify('Showcase exported as JSON.');
  };

  const connect = () => {
    const cleanUrl = url.trim().replace(/\/$/, '');
    const cleanKey = anonKey.trim();
    if (!/^https?:\/\/.+/.test(cleanUrl)) {
      setConnError('Paste the project URL, e.g. https://xyzcompany.supabase.co');
      return;
    }
    if (cleanKey.length < 20) {
      setConnError('Paste the anon public key from Supabase → Project Settings → API.');
      return;
    }
    setConnError('');
    saveConnection({ url: cleanUrl, anonKey: cleanKey });
    window.location.reload();
  };

  const disconnect = () => {
    clearConnection();
    window.location.reload();
  };

  return (
    <Modal
      open={open}
      onClose={() => {
        setConfirmReset(false);
        onClose();
      }}
      title="Workspace & showcase settings"
      description="Hero stage defaults, availability signal, and where projects are stored."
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

        <div className="flex flex-col gap-gutter-md rounded border border-secondary/25 bg-surface-container-low p-gutter-md">
          <div className="flex items-start gap-gutter-sm">
            <Database size={16} className="mt-0.5 shrink-0 text-secondary" aria-hidden />
            <div className="min-w-0">
              <p className="font-label text-label-sm text-secondary">
                {requiresAuth ? 'Live on Supabase' : 'Saved on this device'}
              </p>
              <p className="mt-1 font-body text-body-md text-on-surface-variant">
                {requiresAuth
                  ? 'Projects read publicly from the projects table, ordered newest first. Inserts carry your user id; edits and deletes are owner-only.'
                  : 'Projects persist in this browser. Connect a Supabase project to publish them to Postgres with signed-in, owner-only editing.'}
              </p>
              {requiresAuth && (
                <p className="mt-1 truncate font-mono text-label-sm text-on-surface-variant">
                  {connectionUrl}
                  {envLocked ? ' · from environment' : ''}
                </p>
              )}
              <p className="mt-2 font-label text-label-sm text-on-surface-variant">
                {projects.length} projects · {certifications.length} certifications · {enquiries.length}{' '}
                enquiries · certificates, enquiries and preferences stay on this device
              </p>
            </div>
          </div>

          {requiresAuth ? (
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-secondary/15 pt-gutter-md">
              <span className="font-label text-label-sm text-on-surface-variant">
                {session ? `Signed in as ${session.user.email}` : 'Browsing publicly — sign in to publish'}
              </span>
              <div className="flex items-center gap-gutter-sm">
                {session && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => void signOut()}
                    leading={<LogOut size={15} aria-hidden />}
                  >
                    Sign out
                  </Button>
                )}
                {!envLocked && (
                  <Button size="sm" variant="secondary" onClick={() => void disconnect()}>
                    Disconnect
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-sm border-t border-secondary/15 pt-gutter-md">
              <Field label="Supabase project URL" htmlFor="supabase-url">
                <TextInput
                  id="supabase-url"
                  value={url}
                  onChange={(event) => setUrl(event.target.value)}
                  placeholder="https://xyzcompany.supabase.co"
                  autoComplete="off"
                  spellCheck={false}
                />
              </Field>
              <Field
                label="Anon public key"
                htmlFor="supabase-anon-key"
                hint="Run supabase/schema.sql first: it creates the projects table with public read and owner-only write policies."
              >
                <TextInput
                  id="supabase-anon-key"
                  value={anonKey}
                  onChange={(event) => setAnonKey(event.target.value)}
                  placeholder="eyJhbGciOi…"
                  autoComplete="off"
                  spellCheck={false}
                />
              </Field>
              {connError && (
                <p role="alert" className="font-label text-label-sm text-error">
                  {connError}
                </p>
              )}
              <Button
                size="sm"
                variant="secondary"
                onClick={() => void connect()}
                leading={<Plug size={15} aria-hidden />}
                className="self-start"
              >
                Connect Supabase
              </Button>
            </div>
          )}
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
                {repositoryKind === 'supabase' ? 'Clear device data?' : 'Delete your uploads?'}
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
              Reset device data
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}