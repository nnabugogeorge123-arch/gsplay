import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Settings } from 'lucide-react';
import { NAV_ITEMS } from '@/data/nav';
import { cn } from '@/lib/cn';
import { useShowcase } from '@/store/ShowcaseContext';

export function Sidebar({ onOpenSettings }: { onOpenSettings: () => void }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { openUpload } = useShowcase();

  return (
    <aside
      aria-label="Primary navigation"
      className="fixed inset-y-0 left-0 z-40 hidden w-rail-width flex-col items-center justify-between border-r border-secondary/20 bg-surface-container-low/95 py-gutter-lg backdrop-blur md:flex"
    >
      <div className="flex w-full flex-col items-center gap-gutter-xl">
        <NavLink
          to="/"
          aria-label="G'splay home"
          className="flex h-11 w-11 items-center justify-center rounded-md border border-secondary/40 bg-primary font-headline text-headline-md tracking-tight text-on-primary shadow-lg shadow-primary/35 transition-transform duration-state-change hover:scale-105"
        >
          G'
        </NavLink>

        <nav className="flex w-full flex-col items-center gap-gutter-md px-3">
          {NAV_ITEMS.map((item) => {
            const isActive = item.to ? location.pathname === item.to : false;
            const Glyph = item.icon;

            const shell = cn(
              'group relative flex h-12 w-12 cursor-pointer touch-manipulation select-none items-center justify-center rounded-md transition-colors duration-state-change',
              isActive
                ? 'border border-secondary/50 bg-primary/20 text-on-surface shadow-md shadow-primary/25'
                : 'border border-transparent text-on-surface-variant hover:bg-surface-container hover:text-on-surface',
            );

            return (
              <button
                key={item.key}
                type="button"
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                className={shell}
                onClick={() => {
                  if (item.opensUpload) {
                    openUpload('website');
                    return;
                  }
                  if (item.to) {
                    navigate(item.to);
                    if (item.to === '/' && location.pathname === '/') {
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  }
                }}
              >
                {isActive && (
                  <motion.span
                    layoutId="rail-active-bar"
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    className="absolute -left-3 bottom-2.5 top-2.5 w-1 rounded-r bg-secondary"
                  />
                )}
                <Glyph
                  size={22}
                  strokeWidth={isActive ? 2.1 : 1.75}
                  fill={isActive && item.filled ? 'currentColor' : 'none'}
                  fillOpacity={isActive && item.filled ? 0.22 : 0}
                  aria-hidden
                />
                <span className="rail-tooltip">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex w-full flex-col items-center gap-gutter-md px-3">
        <button
          type="button"
          aria-label="Settings and admin"
          onClick={onOpenSettings}
          className="group relative flex h-12 w-12 cursor-pointer touch-manipulation select-none items-center justify-center rounded-md border border-transparent text-on-surface-variant transition-colors duration-state-change hover:bg-surface-container hover:text-on-surface"
        >
          <Settings size={22} strokeWidth={1.75} aria-hidden />
          <span className="rail-tooltip">Settings / Admin</span>
        </button>
      </div>
    </aside>
  );
}
