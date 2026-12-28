import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { ProjectCard } from '@/components/ProjectCard';
import { Button } from '@/components/ui/Button';
import type { ShowcaseProject } from '@/types';

interface ProjectGridProps {
  title: string;
  projects: ShowcaseProject[];
  totalCount: number;
  featuredId: string | null;
  filterLabel: string;
  onFeature: (id: string) => void;
  onEdit: (id: string) => void;
  onRemove: (id: string) => void;
  onAdd: () => void;
}

export function ProjectGrid({
  title,
  projects,
  totalCount,
  featuredId,
  filterLabel,
  onFeature,
  onEdit,
  onRemove,
  onAdd,
}: ProjectGridProps) {
  return (
    <section aria-labelledby="recent-heading" className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div className="flex flex-wrap items-baseline gap-gutter-md">
          <h2 id="recent-heading" className="font-headline text-headline-lg text-on-surface">
            {title}
          </h2>
          <span className="font-label text-label-sm text-secondary">
            {filterLabel} ({projects.length}
            {projects.length !== totalCount ? ` of ${totalCount}` : ''})
          </span>
        </div>
        <div className="flex items-center gap-gutter-md">
          <span className="hidden font-body text-body-md text-on-surface-variant md:inline">
            Click any card to feature it on the hero stage
          </span>
          <Button size="sm" variant="secondary" onClick={onAdd} leading={<Plus size={15} aria-hidden />}>
            Add project
          </Button>
        </div>
      </div>

      {projects.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center gap-gutter-md rounded-lg border border-dashed border-secondary/30 bg-surface-container/50 p-gutter-xl text-center"
        >
          <p className="font-body text-body-lg text-on-surface-variant">
            Nothing in this category yet. Feature a live URL to fill the stage.
          </p>
          <Button size="sm" onClick={onAdd} leading={<Plus size={15} aria-hidden />}>
            Upload website
          </Button>
        </motion.div>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 items-stretch gap-gutter-md sm:grid-cols-2 md:gap-gutter-lg xl:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                isFeatured={project.id === featuredId}
                onFeature={onFeature}
                onEdit={onEdit}
                onRemove={onRemove}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}
