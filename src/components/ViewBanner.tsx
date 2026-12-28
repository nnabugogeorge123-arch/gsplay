import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Chip } from '@/components/ui/Chip';
import { Icon } from '@/components/ui/Icon';

interface ViewBannerProps {
  id?: string;
  eyebrow: string;
  icon: string;
  title: string;
  description: string;
  actions?: ReactNode;
}

export function ViewBanner({ id, eyebrow, icon, title, description, actions }: ViewBannerProps) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 28 }}
      className="relative overflow-hidden rounded-lg border border-secondary/25 bg-surface-container p-5 shadow-2xl shadow-primary/10 md:p-gutter-xl"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-primary/15 blur-3xl"
      />
      <div className="relative z-10 flex flex-col justify-between gap-gutter-xl lg:flex-row lg:items-end">
        <div className="flex max-w-2xl flex-col gap-gutter-md">
          <div>
            <Chip tone="accent" icon={<Icon name={icon} size={14} strokeWidth={2} className="text-secondary" />}>
              {eyebrow}
            </Chip>
          </div>
          <h1 className="text-display-lg-mobile font-display text-on-surface text-balance lg:text-display-lg">
            {title}
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant text-pretty">{description}</p>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-gutter-md">{actions}</div>}
      </div>
    </motion.section>
  );
}
