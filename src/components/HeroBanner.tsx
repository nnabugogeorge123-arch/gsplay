import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, ExternalLink, MonitorPlay, Upload, X } from 'lucide-react';
import { Button, LinkButton } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Thumbnail } from '@/components/ui/Thumbnail';
import { embedSrc, likelyBlocksFraming, safeUrl } from '@/lib/sanitize';
import { hostOf, initialsOf } from '@/lib/format';
import { cn } from '@/lib/cn';
import { useShowcase } from '@/store/ShowcaseContext';

export function HeroBanner() {
  const { featuredProject, projects, featureProject, openUpload } = useShowcase();
  const [liveOpen, setLiveOpen] = useState(false);

  const featuredId = featuredProject?.id ?? '';
  useEffect(() => {
    setLiveOpen(false);
  }, [featuredId]);

  const frameSrc = useMemo(() => (featuredProject ? embedSrc(featuredProject.url) : ''), [featuredProject]);
  const outboundUrl = featuredProject ? safeUrl(featuredProject.url) : '';
  const framingBlocked = Boolean(frameSrc) && likelyBlocksFraming(frameSrc);

  const cycle = (delta: number) => {
    if (projects.length < 2 || !featuredProject) return;
    const index = projects.findIndex((row) => row.id === featuredProject.id);
    const next = (index + delta + projects.length) % projects.length;
    featureProject(projects[next].id);
  };

  if (!featuredProject) {
    return (
      <section
        aria-label="Featured project stage"
        className="flex min-h-[360px] flex-col items-center justify-center gap-gutter-md rounded-lg border border-dashed border-secondary/35 bg-surface-container/60 p-gutter-xl text-center"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-md border border-secondary/40 bg-primary/20 text-secondary">
          <MonitorPlay size={26} strokeWidth={1.9} aria-hidden />
        </div>
        <h2 className="font-headline text-headline-lg text-on-surface">The hero stage is empty</h2>
        <p className="max-w-md font-body text-body-lg text-on-surface-variant">
          Add a live website URL or a Figma prototype link and it becomes the featured showcase
          immediately.
        </p>
        <Button onClick={() => openUpload('website')} leading={<Upload size={18} aria-hidden />}>
          Feature a website
        </Button>
      </section>
    );
  }

  return (
    <section aria-label="Featured project stage" className="relative">
      <div className="relative min-h-[440px] overflow-hidden rounded-lg border border-secondary/25 bg-surface-container shadow-2xl shadow-primary/15 lg:min-h-[500px]">
        <AnimatePresence>
          <motion.div
            key={`${featuredProject.id}-${liveOpen ? 'live' : 'still'}`}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: [0.2, 0, 0, 1] }}
            className="absolute inset-0"
          >
            {liveOpen && frameSrc ? (
              framingBlocked ? (
                <div className="flex h-full w-full flex-col items-center justify-center gap-gutter-md bg-surface-container-low p-5 text-center md:p-gutter-xl">
                  <h3 className="font-headline text-headline-md text-on-surface">
                    {hostOf(frameSrc)} blocks embedding
                  </h3>
                  <p className="max-w-md font-body text-body-md text-on-surface-variant">
                    That host sends frame-ancestors headers, so the in-page stage stays blank. Open it
                    in a new tab, or feature a screenshot instead.
                  </p>
                  <LinkButton
                    size="sm"
                    variant="secondary"
                    href={outboundUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    trailing={<ArrowUpRight size={15} aria-hidden />}
                  >
                    Open in new tab
                  </LinkButton>
                </div>
              ) : (
                <iframe
                  title={`${featuredProject.title} live preview`}
                  src={frameSrc}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  allow="fullscreen; clipboard-read; clipboard-write; encrypted-media; autoplay"
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-downloads allow-presentation"
                  className="h-full w-full border-0 bg-surface"
                />
              )
            ) : (
              <Thumbnail
                src={featuredProject.thumbnail}
                alt={`${featuredProject.title} showcase`}
                monogram={initialsOf(featuredProject.title, "G'")}
                imgClassName="scale-[1.02]"
              />
            )}
          </motion.div>
        </AnimatePresence>

        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-surface via-surface/65 to-transparent"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-surface/95 via-surface/55 to-transparent"
        />

        <div className="relative z-10 flex min-h-[440px] flex-col gap-gutter-md p-5 md:p-gutter-xl lg:min-h-[500px]">
          <div
            className={cn(
              'relative z-20 flex flex-wrap items-center justify-between gap-2',
              liveOpen &&
                frameSrc &&
                'rounded-md border border-secondary/25 bg-surface-container/85 px-3 py-2 backdrop-blur',
            )}
          >
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <Chip tone="accent" icon={<span className="h-1.5 w-1.5 rounded-full bg-secondary" />}>
                Featured · {featuredProject.category}
              </Chip>
              {featuredProject.isSample && <Chip tone="outline">sample data</Chip>}
            </div>

            {liveOpen && frameSrc && (
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="hidden items-center gap-gutter-xs font-mono text-label-sm text-on-surface-variant sm:inline-flex">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-success" aria-hidden />
                  {hostOf(frameSrc)}
                </span>
                <LinkButton
                  size="sm"
                  variant="ghost"
                  href={outboundUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  trailing={<ExternalLink size={14} aria-hidden />}
                >
                  New tab
                </LinkButton>
                <button
                  type="button"
                  onClick={() => setLiveOpen(false)}
                  className="inline-flex cursor-pointer touch-manipulation select-none items-center gap-gutter-xs rounded border border-secondary/25 bg-surface-container-high px-3 py-2 font-label text-label-sm text-on-surface transition-colors duration-state-change hover:border-secondary"
                >
                  <X size={14} aria-hidden />
                  Exit live preview
                </button>
              </div>
            )}
          </div>

          <div className="flex max-w-3xl flex-1 flex-col justify-end gap-gutter-md">
            <h1 className="text-display-lg-mobile font-display text-on-surface text-balance lg:text-display-lg">
              {featuredProject.title}
            </h1>

            <p
              className={cn(
                'max-w-2xl font-body text-body-md text-on-surface-variant text-pretty md:text-body-lg',
                liveOpen && 'hidden md:block',
              )}
            >
              {featuredProject.description}
            </p>

            {featuredProject.tags.length > 0 && (
              <div
                className={cn(
                  'flex flex-wrap items-center gap-gutter-sm',
                  liveOpen && 'hidden md:flex',
                )}
              >
                {featuredProject.tags.map((tag) => (
                  <Chip key={tag} tone="neutral">
                    {tag}
                  </Chip>
                ))}
              </div>
            )}

            <div className="flex w-full flex-col gap-gutter-sm pt-gutter-xs sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-gutter-md">
              {frameSrc && !liveOpen && (
                <Button
                  className="w-full sm:w-auto"
                  onClick={() => setLiveOpen(true)}
                  leading={<MonitorPlay size={18} aria-hidden />}
                >
                  Preview Live
                </Button>
              )}
              {outboundUrl && (
                <LinkButton
                  className="w-full sm:w-auto"
                  variant={frameSrc ? 'secondary' : 'primary'}
                  href={outboundUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  leading={<ArrowUpRight size={18} aria-hidden />}
                >
                  Open Live Site
                </LinkButton>
              )}
              <Button
                className="w-full sm:w-auto"
                variant="ghost"
                onClick={() => openUpload('website')}
                leading={<Upload size={18} aria-hidden />}
              >
                Upload / Feature Website
              </Button>
            </div>
          </div>
        </div>

        {projects.length > 1 && (
          <div className="absolute bottom-gutter-xl right-gutter-xl z-20 hidden items-center gap-gutter-sm rounded border border-secondary/25 bg-surface-container/85 p-1.5 backdrop-blur lg:flex">
            <button
              type="button"
              onClick={() => cycle(-1)}
              aria-label="Previous featured project"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded text-on-surface-variant transition-colors duration-state-change hover:bg-surface-container-high hover:text-on-surface"
            >
              <ChevronLeft size={18} aria-hidden />
            </button>
            <span className="font-label text-label-sm text-on-surface-variant">
              {(projects.findIndex((row) => row.id === featuredProject.id) + 1).toString().padStart(2, '0')}
              <span className="mx-1 text-on-surface-variant/50">/</span>
              {projects.length.toString().padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => cycle(1)}
              aria-label="Next featured project"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded text-on-surface-variant transition-colors duration-state-change hover:bg-surface-container-high hover:text-on-surface"
            >
              <ChevronRight size={18} aria-hidden />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
