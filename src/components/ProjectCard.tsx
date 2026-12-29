import { forwardRef, useState, type KeyboardEvent } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Check, Star, Trash2, PencilLine } from 'lucide-react';
import { Thumbnail } from '@/components/ui/Thumbnail';
import { formatRelative, initialsOf } from '@/lib/format';
import { safeUrl } from '@/lib/sanitize';
import { cn } from '@/lib/cn';
import { useShowcase } from '@/store/ShowcaseContext';
import type { ShowcaseProject } from '@/types';

interface ProjectCardProps {
  project: ShowcaseProject;
  isFeatured: boolean;
  onFeature: (id: string) => void;
  onEdit: (id: string) => void;
  onRemove: (id: string) => void;
}

const ACTION_BUTTON =
  'flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-secondary/30 bg-surface-container-high/90 text-on-surface-variant backdrop-blur transition-colors duration-state-change hover:border-secondary hover:text-on-surface';

export const ProjectCard = forwardRef<HTMLElement, ProjectCardProps>(function ProjectCard(
  { project, isFeatured, onFeature, onEdit, onRemove },
  ref,
) {
  const [confirmingRemoval, setConfirmingRemoval] = useState(false);
  const { canManage, requiresAuth } = useShowcase();
  const isOwner = canManage(project);
  const outbound = safeUrl(project.url);

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onFeature(project.id);
    }
  };

  return (
    <motion.article
      ref={ref}
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8, scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 340, damping: 32 }}
      whileHover={{ scale: 1.025, y: -2 }}
      role="button"
      tabIndex={0}
      aria-label={`Feature ${project.title} on the hero stage`}
      aria-pressed={isFeatured}
      onClick={() => onFeature(project.id)}
      onKeyDown={onKeyDown}
      className={cn(
        'group relative flex h-full cursor-pointer touch-manipulation select-none flex-col overflow-hidden rounded-md bg-surface-container transition-shadow duration-state-change hover:shadow-xl hover:shadow-primary/25',
        isFeatured
          ? 'border-2 border-secondary shadow-glow-soft'
          : 'border border-secondary/20 hover:border-secondary',
      )}
    >
      <div className="relative aspect-video w-full overflow-hidden bg-surface-container-low">
        <Thumbnail
          src={project.thumbnail}
          alt={project.title}
          monogram={initialsOf(project.title)}
          imgClassName="transition-transform duration-surface-enter group-hover:scale-[1.06]"
        />
        {isFeatured && (
          <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full border border-secondary/40 bg-primary/85 px-2.5 py-0.5 font-label text-label-sm text-on-primary">
            <Star size={11} strokeWidth={2.4} fill="currentColor" aria-hidden />
            Featured
          </span>
        )}

        <div className="absolute right-2 top-2 flex gap-gutter-xs opacity-0 transition-opacity duration-state-change group-hover:opacity-100 group-focus-within:opacity-100">
          {confirmingRemoval ? (
            <>
              <button
                type="button"
                aria-label={`Confirm remove ${project.title}`}
                className={ACTION_BUTTON}
                onClick={(event) => {
                  event.stopPropagation();
                  onRemove(project.id);
                }}
              >
                <Check size={15} aria-hidden />
              </button>
              <button
                type="button"
                aria-label="Cancel removal"
                className={ACTION_BUTTON}
                onClick={(event) => {
                  event.stopPropagation();
                  setConfirmingRemoval(false);
                }}
              >
                <span className="font-label text-label-sm">no</span>
              </button>
            </>
          ) : (
            <>
              {outbound && (
                <a
                  href={outbound}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={`Open ${project.title} in a new tab`}
                  className={ACTION_BUTTON}
                  onClick={(event) => event.stopPropagation()}
                >
                  <ArrowUpRight size={15} aria-hidden />
                </a>
              )}
              {isOwner && (
                <>
                  <button
                    type="button"
                    aria-label={`Edit ${project.title}`}
                    className={ACTION_BUTTON}
                    onClick={(event) => {
                      event.stopPropagation();
                      onEdit(project.id);
                    }}
                  >
                    <PencilLine size={15} aria-hidden />
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${project.title}`}
                    className={cn(ACTION_BUTTON, 'hover:border-error/60 hover:text-error')}
                    onClick={(event) => {
                      event.stopPropagation();
                      setConfirmingRemoval(true);
                    }}
                  >
                    <Trash2 size={15} aria-hidden />
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-gutter-xs p-gutter-md">
        <header className="flex items-start justify-between gap-gutter-sm">
          <h3 className="font-title text-title-md text-on-surface">{project.title}</h3>
          <span className="shrink-0 font-label text-label-sm text-secondary">{project.category}</span>
        </header>
        <p className="font-body text-body-md text-on-surface-variant text-pretty">{project.summary}</p>
        <footer className="mt-auto flex items-center gap-gutter-sm pt-gutter-sm font-label text-label-sm text-on-surface-variant/70">
          <span>{project.tags[0] ?? 'Web build'}</span>
          <span className="h-1 w-1 rounded-full bg-on-surface-variant/40" />
          <span>{formatRelative(project.createdAt)}</span>
          {requiresAuth && isOwner && (
            <span className="ml-auto rounded-full border border-secondary/40 bg-primary/20 px-2 py-0.5 text-secondary">
              Yours
            </span>
          )}
        </footer>
      </div>
    </motion.article>
  );
});
