import { useRef, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Globe, Link2, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Field, SelectInput, TextArea, TextInput } from '@/components/ui/Field';
import { PROJECT_CATEGORIES } from '@/data/samples';
import { safeUrl } from '@/lib/sanitize';
import { useShowcase } from '@/store/ShowcaseContext';
import type { ProjectCategory, ShowcaseProject } from '@/types';

interface WebsiteFormProps {
  editing?: ShowcaseProject | null;
  onDone: () => void;
}

export function WebsiteForm({ editing, onDone }: WebsiteFormProps) {
  const { addProject, updateProject, notify, requiresAuth, session } = useShowcase();
  const [title, setTitle] = useState(editing?.title ?? '');
  const [category, setCategory] = useState<ProjectCategory>(editing?.category ?? 'Webs');
  const [url, setUrl] = useState(editing?.url ?? '');
  const [description, setDescription] = useState(editing?.description ?? '');
  const [summary, setSummary] = useState(editing?.summary ?? '');
  const [thumbnail, setThumbnail] = useState(editing?.thumbnail ?? '');
  const [tags, setTags] = useState(editing?.tags.join(', ') ?? '');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const busyRef = useRef(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busyRef.current) return;
    const cleanTitle = title.trim();
    const resolvedUrl = safeUrl(url);
    if (!cleanTitle) return setError('Give the project a title.');
    if (!resolvedUrl) return setError('Enter a live URL starting with http(s):// — e.g. figma.com/proto/…');

    const cleanDescription = description.trim() || `${cleanTitle} — featured live showcase.`;
    const tagList = tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean)
      .slice(0, 6);

    const payload = {
      title: cleanTitle,
      category,
      url: resolvedUrl,
      description: cleanDescription,
      summary: summary.trim() || cleanDescription.slice(0, 92),
      thumbnail: safeUrl(thumbnail),
      tags: tagList.length ? tagList : [category],
    };

    busyRef.current = true;
    setPending(true);
    setError('');
    if (editing) {
      const saved = await updateProject({ ...editing, ...payload });
      busyRef.current = false;
      setPending(false);
      if (!saved) return;
      notify(`Updated “${cleanTitle}”.`);
    } else {
      const created = await addProject(payload);
      busyRef.current = false;
      setPending(false);
      if (!created) return;
      notify(`“${cleanTitle}” is now featured on the hero stage.`);
    }
    onDone();
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-gutter-md">
      <Field label="Live URL or Figma embed URL" htmlFor="project-url" hint="Figma /proto/ and /design/ links convert to an embeddable preview automatically.">
        <div className="relative flex items-center">
          <Link2 size={17} className="pointer-events-none absolute left-3.5 text-on-surface-variant" aria-hidden />
          <TextInput
            id="project-url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://figma.com/proto/…"
            className="pl-10"
            autoComplete="off"
            spellCheck={false}
            invalid={Boolean(error) && !safeUrl(url)}
          />
        </div>
      </Field>

      <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
        <Field label="Project title" htmlFor="project-title">
          <TextInput
            id="project-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. GritCo Analytics"
            autoComplete="off"
          />
        </Field>
        <Field label="Category" htmlFor="project-category">
          <SelectInput
            id="project-category"
            value={category}
            onChange={(event) => setCategory(event.target.value as ProjectCategory)}
          >
            {PROJECT_CATEGORIES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </SelectInput>
        </Field>
      </div>

      <Field label="Hero description" htmlFor="project-description">
        <TextArea
          id="project-description"
          rows={3}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="What it does, who it is for, and what you built end-to-end."
        />
      </Field>

      <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
        <Field label="Card summary" htmlFor="project-summary" hint="Optional — one line for the grid card.">
          <TextInput
            id="project-summary"
            value={summary}
            onChange={(event) => setSummary(event.target.value)}
            placeholder="Booking portal with live courier tracking."
            maxLength={120}
          />
        </Field>
        <Field label="Thumbnail URL" htmlFor="project-thumbnail" hint="Optional screenshot; leave blank for the branded placeholder.">
          <TextInput
            id="project-thumbnail"
            value={thumbnail}
            onChange={(event) => setThumbnail(event.target.value)}
            placeholder="https://…/screenshot.jpg"
            autoComplete="off"
            spellCheck={false}
          />
        </Field>
      </div>

      <Field label="Stack tags" htmlFor="project-tags" hint="Comma separated — shown as chips under the hero title.">
        <TextInput
          id="project-tags"
          value={tags}
          onChange={(event) => setTags(event.target.value)}
          placeholder="Next.js, Tailwind CSS, Stripe"
          autoComplete="off"
        />
      </Field>

      {error && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          role="alert"
          className="font-label text-label-sm text-error"
        >
          {error}
        </motion.p>
      )}

      <footer className="mt-gutter-xs flex flex-col gap-gutter-md border-t border-secondary/15 pt-gutter-md sm:flex-row sm:items-center sm:justify-between">
        <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-on-surface-variant">
          <ShieldCheck size={14} className="text-secondary" aria-hidden />
          {requiresAuth
            ? `Publishing to Supabase as ${session?.user.email ?? 'you'}`
            : 'Saved on this device'}
        </span>
        <div className="flex items-center gap-gutter-sm">
          <Button type="button" variant="ghost" size="sm" onClick={onDone}>
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={pending} leading={<Globe size={15} aria-hidden />}>
            {pending ? 'Saving…' : editing ? 'Save changes' : 'Feature on hero'}
          </Button>
        </div>
      </footer>
    </form>
  );
}
