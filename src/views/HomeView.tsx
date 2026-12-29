import { useMemo, useState } from 'react';
import { CategoryTiles } from '@/components/CategoryTiles';
import { HeroBanner } from '@/components/HeroBanner';
import { ProjectGrid } from '@/components/ProjectGrid';
import { useShowcase } from '@/store/ShowcaseContext';
import type { FilterKey } from '@/types';

export function HomeView() {
  const { projects, certifications, settings, featureProject, removeProject, openUpload, notify } =
    useShowcase();
  const [filter, setFilter] = useState<FilterKey>('All');

  const counts = useMemo<Record<FilterKey, number>>(
    () => ({
      All: projects.length,
      Services: 3,
      Webs: projects.filter((project) => project.category === 'Webs').length,
      APP: projects.filter((project) => project.category === 'APP').length,
      'Figma Prototypes': projects.filter((project) => project.category === 'Figma Prototypes').length,
      Certifications: certifications.length,
    }),
    [projects, certifications.length],
  );

  const visible = useMemo(
    () => (filter === 'All' ? projects : projects.filter((project) => project.category === filter)),
    [projects, filter],
  );

  return (
    <div className="flex flex-col gap-gutter-lg">
      <HeroBanner />
      <CategoryTiles active={filter} counts={counts} onSelect={setFilter} />
      <ProjectGrid
        title="Recent"
        projects={visible}
        totalCount={projects.length}
        featuredId={settings.featuredProjectId ?? projects[0]?.id ?? null}
        filterLabel={`Showing ${filter}`}
        onFeature={(id) => {
          featureProject(id);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onEdit={(id) => openUpload('website', id)}
        onRemove={(id) => {
          void removeProject(id).then((removed) => {
            if (removed) notify('Project removed from the showcase.');
          });
        }}
        onAdd={() => openUpload('website')}
      />
    </div>
  );
}
