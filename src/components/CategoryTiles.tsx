import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CATEGORY_TILES } from '@/data/samples';
import { Icon } from '@/components/ui/Icon';
import { cn } from '@/lib/cn';
import type { FilterKey } from '@/types';

const ROUTE_FOR_TILE: Partial<Record<FilterKey, string>> = {
  Services: '/services',
  Certifications: '/certifications',
};

interface CategoryTilesProps {
  active: FilterKey;
  counts: Record<FilterKey, number>;
  onSelect: (key: FilterKey) => void;
}

export function CategoryTiles({ active, counts, onSelect }: CategoryTilesProps) {
  const navigate = useNavigate();

  return (
    <div
      role="group"
      aria-label="Filter showcase by category"
      className="no-scrollbar flex snap-x gap-gutter-md overflow-x-auto pb-2 md:grid md:snap-none md:grid-cols-3 md:overflow-visible md:pb-0 lg:grid-cols-6"
    >
      {CATEGORY_TILES.map((tile) => {
        const isActive = active === tile.key;
        const route = ROUTE_FOR_TILE[tile.key];

        return (
          <motion.button
            key={tile.key}
            type="button"
            aria-pressed={isActive}
            onClick={() => (route ? navigate(route) : onSelect(tile.key))}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className={cn(
              'tile-glow-border group relative flex min-w-[132px] shrink-0 cursor-pointer touch-manipulation select-none snap-start items-center justify-center gap-gutter-sm rounded-md p-gutter-md transition-shadow duration-state-change md:min-w-0 md:shrink',
              isActive
                ? 'border border-secondary shadow-glow'
                : 'border border-secondary/25 hover:border-secondary/70 hover:shadow-glow-soft',
            )}
          >
            <Icon
              name={tile.icon}
              className={cn(
                'transition-colors duration-state-change',
                isActive ? 'text-secondary' : 'text-on-surface-variant group-hover:text-secondary',
              )}
            />
            <span className="font-title text-title-md text-on-surface">{tile.label}</span>
            <span
              className={cn(
                'absolute right-2.5 top-2 font-label text-label-sm transition-colors duration-state-change',
                isActive ? 'text-secondary' : 'text-on-surface-variant/60',
              )}
            >
              {counts[tile.key] ?? 0}
            </span>
            {isActive && (
              <motion.span
                layoutId="tile-underline"
                transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                className="absolute inset-x-4 bottom-1 h-0.5 rounded-full bg-secondary/80"
              />
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
