import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Link as LinkIcon, Mail, MapPin, PencilLine, Plus, Save, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Field, TextArea, TextInput } from '@/components/ui/Field';
import { createId } from '@/lib/format';
import { safeUrl } from '@/lib/sanitize';
import { useShowcase } from '@/store/ShowcaseContext';
import type { ProfileLink } from '@/types';

/** safeUrl coerces a bare address to https://host/, which would leave a trailing slash on mailto links. */
const mailtoHref = (value: string) => `mailto:${value.replace(/^https?:\/\//, '').replace(/\/$/, '')}`;

export function ProfileSection() {
  const { profile, updateProfile, notify, settings } = useShowcase();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(profile);

  const startEditing = () => {
    setDraft(profile);
    setEditing(true);
  };

  const save = () => {
    updateProfile({
      ...draft,
      name: draft.name.trim() || profile.name,
      links: draft.links
        .filter((link) => link.label.trim())
        .map((link) => ({ ...link, url: link.url.trim() ? safeUrl(link.url) : '' })),
    });
    setEditing(false);
    notify('Profile updated.');
  };

  const patchLink = (id: string, patch: Partial<ProfileLink>) => {
    setDraft((current) => ({
      ...current,
      links: current.links.map((link) => (link.id === id ? { ...link, ...patch } : link)),
    }));
  };

  const links = editing ? draft.links : profile.links;
  const emailLink = links.find((link) => link.label.toLowerCase() === 'email' && link.url);

  return (
    <section aria-labelledby="profile-heading" className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <h2 id="profile-heading" className="font-headline text-headline-lg text-on-surface">
            Profile
          </h2>
          <p className="mt-1 font-body text-body-md text-on-surface-variant">
            Bio and quick links shown across the showcase.
          </p>
        </div>
        {editing ? (
          <div className="flex items-center gap-gutter-sm">
            <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>
              Discard
            </Button>
            <Button size="sm" onClick={save} leading={<Save size={15} aria-hidden />}>
              Save profile
            </Button>
          </div>
        ) : (
          <Button
            size="sm"
            variant="secondary"
            onClick={startEditing}
            leading={<PencilLine size={15} aria-hidden />}
          >
            Edit profile
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-[1.4fr_1fr]">
        <motion.div
          layout
          className="flex flex-col gap-gutter-lg rounded-lg border border-secondary/25 bg-surface-container p-gutter-xl"
        >
          <div className="flex flex-wrap items-center gap-gutter-lg">
            <div className="flex h-16 w-16 items-center justify-center rounded-md border border-secondary/40 bg-primary font-headline text-headline-lg text-on-primary shadow-lg shadow-primary/35">
              {(editing ? draft.initials : profile.initials) || "G'"}
            </div>
            <div className="flex flex-col gap-gutter-xs">
              {editing ? (
                <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
                  <TextInput
                    aria-label="Display name"
                    value={draft.name}
                    onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                  />
                  <TextInput
                    aria-label="Role"
                    value={draft.role}
                    onChange={(event) => setDraft({ ...draft, role: event.target.value })}
                  />
                </div>
              ) : (
                <>
                  <h3 className="font-headline text-headline-md text-on-surface">{profile.name}</h3>
                  <p className="font-label text-label-sm text-secondary">{profile.role}</p>
                </>
              )}
              <div className="mt-gutter-xs flex flex-wrap items-center gap-gutter-sm">
                <Chip tone="neutral" icon={<MapPin size={12} strokeWidth={2} aria-hidden />}>
                  {editing ? draft.location : profile.location}
                </Chip>
                {settings.availabilityBadge && (
                  <Chip tone="success">{editing ? draft.availability : profile.availability}</Chip>
                )}
              </div>
            </div>
          </div>

          {editing ? (
            <div className="flex flex-col gap-gutter-md">
              <Field label="Bio" htmlFor="profile-bio">
                <TextArea
                  id="profile-bio"
                  rows={5}
                  value={draft.bio}
                  onChange={(event) => setDraft({ ...draft, bio: event.target.value })}
                />
              </Field>
              <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-3">
                <Field label="Monogram" htmlFor="profile-initials">
                  <TextInput
                    id="profile-initials"
                    value={draft.initials}
                    maxLength={3}
                    onChange={(event) => setDraft({ ...draft, initials: event.target.value })}
                  />
                </Field>
                <Field label="Location" htmlFor="profile-location">
                  <TextInput
                    id="profile-location"
                    value={draft.location}
                    onChange={(event) => setDraft({ ...draft, location: event.target.value })}
                  />
                </Field>
                <Field label="Availability" htmlFor="profile-availability">
                  <TextInput
                    id="profile-availability"
                    value={draft.availability}
                    onChange={(event) => setDraft({ ...draft, availability: event.target.value })}
                  />
                </Field>
              </div>
            </div>
          ) : (
            <p className="max-w-2xl font-body text-body-lg text-on-surface-variant text-pretty">
              {profile.bio}
            </p>
          )}
        </motion.div>

        <div className="flex flex-col gap-gutter-md rounded-lg border border-secondary/20 bg-surface-container-low p-gutter-lg">
          <header className="flex items-center justify-between">
            <h3 className="font-title text-title-md text-on-surface">Quick links</h3>
            <span className="font-label text-label-sm text-on-surface-variant">
              {links.filter((link) => link.url).length} live
            </span>
          </header>

          <ul className="flex flex-col gap-gutter-sm">
            {links.map((link) => {
              const resolved = safeUrl(link.url);
              return (
                <li key={link.id}>
                  {editing ? (
                    <div className="flex items-center gap-gutter-sm">
                      <TextInput
                        aria-label="Link label"
                        value={link.label}
                        onChange={(event) => patchLink(link.id, { label: event.target.value })}
                        className="max-w-[120px]"
                      />
                      <TextInput
                        aria-label={`${link.label} URL`}
                        value={link.url}
                        placeholder="https://…"
                        onChange={(event) => patchLink(link.id, { url: event.target.value })}
                      />
                      <button
                        type="button"
                        aria-label={`Remove ${link.label} link`}
                        onClick={() =>
                          setDraft((current) => ({
                            ...current,
                            links: current.links.filter((row) => row.id !== link.id),
                          }))
                        }
                        className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded border border-secondary/20 text-on-surface-variant transition-colors duration-state-change hover:border-error/60 hover:text-error"
                      >
                        <Trash2 size={15} aria-hidden />
                      </button>
                    </div>
                  ) : resolved ? (
                    <a
                      href={link.label.toLowerCase() === 'email' && !resolved.includes('mailto')
                        ? mailtoHref(resolved)
                        : resolved}
                      target={link.label.toLowerCase() === 'email' ? undefined : '_blank'}
                      rel="noreferrer noopener"
                      className="group/link flex cursor-pointer items-center justify-between gap-gutter-sm rounded border border-secondary/20 bg-surface-container px-gutter-md py-gutter-sm transition-colors duration-state-change hover:border-secondary"
                    >
                      <span className="inline-flex items-center gap-gutter-sm font-body text-body-md text-on-surface">
                        {link.label.toLowerCase() === 'email' ? (
                          <Mail size={15} className="text-secondary" aria-hidden />
                        ) : (
                          <LinkIcon size={15} className="text-secondary" aria-hidden />
                        )}
                        {link.label}
                      </span>
                      <ArrowUpRight
                        size={15}
                        className="text-on-surface-variant transition-colors group-hover/link:text-on-surface"
                        aria-hidden
                      />
                    </a>
                  ) : (
                    <span className="flex items-center justify-between gap-gutter-sm rounded border border-dashed border-secondary/25 px-gutter-md py-gutter-sm font-body text-body-md text-on-surface-variant/70">
                      {link.label}
                      <span className="font-label text-label-sm">not set</span>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>

          {editing ? (
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                setDraft((current) => ({
                  ...current,
                  links: [...current.links, { id: createId('link'), label: 'Link', url: '' }],
                }))
              }
              leading={<Plus size={15} aria-hidden />}
            >
              Add link
            </Button>
          ) : (
            emailLink && (
              <a
                href={mailtoHref(emailLink.url)}
                className="mt-auto inline-flex items-center justify-center gap-gutter-sm rounded border border-secondary/30 bg-surface-container px-gutter-lg py-3 font-label text-label-lg text-on-surface transition-colors duration-state-change hover:border-secondary"
              >
                <Mail size={16} className="text-secondary" aria-hidden />
                Email me directly
              </a>
            )
          )}
        </div>
      </div>
    </section>
  );
}
