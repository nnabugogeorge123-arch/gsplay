import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Menu, Settings, X } from 'lucide-react';
import { NAV_ITEMS } from '@/data/nav';
import { cn } from '@/lib/cn';
import { useShowcase } from '@/store/ShowcaseContext';

export function Sidebar({ onOpenSettings }: { onOpenSettings: () => void }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { openUpload } = useShowcase();
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 768px)');
    const onChange = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener('change', onChange);
    return () => desktop.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      root.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const activate = (item: (typeof NAV_ITEMS)[number]) => {
    setOpen(false);
    if (item.opensUpload) {
      openUpload('website');
      return;
    }
    if (!item.to) return;
    navigate(item.to);
    if (item.to === '/' && location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <>
      <button
        type="button"
        aria-label="Open navigation"
        aria-expanded={open}
        aria-controls="primary-drawer"
        onClick={() => setOpen(true)}
        className="fixed left-4 top-4 z-40 flex h-11 w-11 cursor-pointer touch-manipulation select-none items-center justify-center rounded-md border border-white/15 bg-surface-container text-white shadow-lg shadow-black/40 transition-colors duration-state-change hover:border-secondary/60 md:hidden"
      >
        <Menu size={20} strokeWidth={2} aria-hidden />
      </button>

      {open && (
        <div
          aria-hidden
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
        />
      )}

      <aside
        id="primary-drawer"
        aria-label="Primary navigation"
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col justify-between overflow-y-auto border-r border-secondary/25 bg-surface py-gutter-lg transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)]',
          'md:w-20 md:translate-x-0 md:items-center md:overflow-visible md:border-secondary/20 md:bg-surface-container-low/95 md:backdrop-blur',
          open ? 'translate-x-0 shadow-2xl shadow-black/60' : '-translate-x-full md:shadow-none',
        )}
      >
        <div className="flex w-full flex-col gap-gutter-lg md:items-center md:gap-gutter-xl">
          <div className="flex items-center justify-between gap-gutter-sm px-gutter-md md:justify-center md:px-0">
            <NavLink
              to="/"
              aria-label="G'splay home"
              onClick={() => setOpen(false)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-secondary/40 bg-primary font-headline text-headline-md tracking-tight text-on-primary shadow-lg shadow-primary/35 transition-transform duration-state-change hover:scale-105"
            >
              G'
            </NavLink>
            <div className="mr-auto flex min-w-0 flex-col md:hidden">
              <span className="truncate font-headline text-title-md text-on-surface">G'splay</span>
              <span className="truncate font-label text-label-sm text-on-surface-variant">
                Showcase studio
              </span>
            </div>
            <button
              ref={closeRef}
              type="button"
              aria-label="Close navigation"
              onClick={() => setOpen(false)}
              className="flex h-9 w-9 shrink-0 cursor-pointer touch-manipulation select-none items-center justify-center rounded-md border border-white/15 bg-surface-container text-white transition-colors duration-state-change hover:border-secondary/60 md:hidden"
            >
              <X size={18} strokeWidth={2} aria-hidden />
            </button>
          </div>

          <nav className="flex w-full flex-col gap-gutter-xs px-gutter-md md:items-center md:gap-gutter-md md:px-3">
            {NAV_ITEMS.map((item) => {
              const isActive = item.to ? location.pathname === item.to : false;
              const Glyph = item.icon;

              return (
                <button
                  key={item.key}
                  type="button"
                  aria-label={item.label}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'group relative flex h-12 w-full cursor-pointer touch-manipulation select-none items-center gap-gutter-md rounded-md px-gutter-md transition-colors duration-state-change md:w-12 md:justify-center md:gap-0 md:px-0',
                    isActive
                      ? 'border border-secondary/50 bg-primary/20 text-on-surface shadow-md shadow-primary/25'
                      : 'border border-transparent text-on-surface-variant hover:bg-surface-container hover:text-on-surface',
                  )}
                  onClick={() => activate(item)}
                >
                  {isActive && (
                    <motion.span
                      layoutId="rail-active-bar"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute bottom-2.5 left-0 top-2.5 w-1 rounded-r bg-secondary md:-left-3"
                    />
                  )}
                  <Glyph
                    size={22}
                    strokeWidth={isActive ? 2.1 : 1.75}
                    fill={isActive && item.filled ? 'currentColor' : 'none'}
                    fillOpacity={isActive && item.filled ? 0.22 : 0}
                    className="shrink-0"
                    aria-hidden
                  />
                  <span className="truncate font-label text-label-lg md:hidden">{item.label}</span>
                  <span className="rail-tooltip hidden md:block">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex w-full flex-col gap-gutter-xs px-gutter-md md:items-center md:gap-gutter-md md:px-3">
          <button
            type="button"
            aria-label="Settings and admin"
            onClick={() => {
              setOpen(false);
              onOpenSettings();
            }}
            className="group relative flex h-12 w-full cursor-pointer touch-manipulation select-none items-center gap-gutter-md rounded-md border border-transparent px-gutter-md text-on-surface-variant transition-colors duration-state-change hover:bg-surface-container hover:text-on-surface md:w-12 md:justify-center md:gap-0 md:px-0"
          >
            <Settings size={22} strokeWidth={1.75} className="shrink-0" aria-hidden />
            <span className="truncate font-label text-label-lg md:hidden">Settings / Admin</span>
            <span className="rail-tooltip hidden md:block">Settings / Admin</span>
          </button>
        </div>
      </aside>
    </>
  );
}