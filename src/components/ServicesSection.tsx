import { motion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { Icon } from '@/components/ui/Icon';
import { SKILL_GROUPS, SERVICE_TRACKS } from '@/data/samples';
import type { EnquiryType } from '@/types';

export function ServicesSection({ onTrackSelect }: { onTrackSelect: (type: EnquiryType) => void }) {
  return (
    <section aria-labelledby="services-heading" className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <h2 id="services-heading" className="font-headline text-headline-lg text-on-surface">
            How we can work together
          </h2>
          <p className="mt-1 max-w-2xl font-body text-body-md text-on-surface-variant">
            Built for non-technical founders and engineering teams that need a product-minded
            collaborator who can design the system and ship the interface.
          </p>
        </div>
        <span className="font-label text-label-sm text-on-surface-variant">3 engagement tracks</span>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-gutter-md md:grid-cols-3 md:gap-gutter-lg">
        {SERVICE_TRACKS.map((track, index) => (
          <motion.article
            key={track.title}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.06, type: 'spring', stiffness: 300, damping: 30 }}
            whileHover={{ y: -4 }}
            className="flex h-full flex-col justify-between gap-gutter-lg rounded-md border border-secondary/20 bg-surface-container p-gutter-lg transition-colors duration-state-change hover:border-secondary/70 hover:shadow-glow-soft"
          >
            <div className="flex flex-col gap-gutter-md">
              <header className="flex flex-col gap-gutter-xs">
                <div className="mb-gutter-xs flex h-11 w-11 items-center justify-center rounded bg-primary/20 text-secondary">
                  <Icon name={track.icon} size={22} />
                </div>
                <h3 className="font-title text-title-md text-on-surface">{track.title}</h3>
                <p className="font-label text-label-sm text-secondary">{track.eyebrow}</p>
              </header>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">{track.blurb}</p>
              <ul className="flex flex-col gap-gutter-xs">
                {track.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex items-start gap-gutter-sm font-body text-body-md text-on-surface-variant"
                  >
                    <Check size={15} className="mt-1 shrink-0 text-secondary" aria-hidden />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            <footer className="flex items-center justify-between gap-gutter-sm border-t border-secondary/15 pt-gutter-md">
              <span className="font-label text-label-sm text-on-surface-variant">
                {track.engagement}
              </span>
              <button
                type="button"
                onClick={() => onTrackSelect(track.key)}
                className="inline-flex cursor-pointer items-center gap-1 font-label text-label-lg text-secondary transition-colors duration-state-change hover:text-on-surface"
              >
                Select track
                <ArrowRight size={15} aria-hidden />
              </button>
            </footer>
          </motion.article>
        ))}
      </div>

      <div className="flex flex-col gap-gutter-md rounded-lg border border-secondary/20 bg-surface-container-low p-gutter-lg">
        <h3 className="font-title text-title-md text-on-surface">Skills &amp; stack</h3>
        <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-4 md:gap-gutter-lg">
          {SKILL_GROUPS.map((group) => (
            <div key={group.label} className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-sm text-secondary">{group.label}</span>
              <div className="flex flex-wrap gap-gutter-xs">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-secondary/25 bg-surface-container-high px-3 py-1 font-label text-label-sm text-on-surface-variant transition-colors duration-state-change hover:border-secondary/60 hover:text-on-surface"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
