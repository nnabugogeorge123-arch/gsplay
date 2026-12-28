import { useLocation, useNavigate } from 'react-router-dom';
import { Settings } from 'lucide-react';
import { NAV_ITEMS } from '@/data/nav';
import { cn } from '@/lib/cn';
import { useShowcase } from '@/store/ShowcaseContext';

const SHORT_LABEL: Record<string, string> = {
  home: 'Home',
  upload: 'Upload',
  services: 'Services',
  certifications: 'Certs',
  profile: 'Profile',
};

export function BottomNav({ onOpenSettings }: { onOpenSettings: () => void }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { openUpload } = useShowcase();

  const itemClass = (isActive: boolean) =>
    cn(
      'relative flex min-h-[56px] flex-1 cursor-pointer touch-manipulation select-none flex-col items-center justify-center gap-1 px-1 py-2.5 font-label text-[10px] tracking-wide transition-colors duration-state-change',
      isActive ? 'text-secondary' : 'text-on-surface-variant',
    );

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed inset-x-0 bottom-0 z-50 flex items-stretch justify-around border-t border-secondary/20 bg-surface/90 pb-safe-bottom backdrop-blur-md md:hidden"
    >
      {NAV_ITEMS.map((item) => {
        const isActive = item.to ? location.pathname === item.to : false;
        const Glyph = item.icon;

        return (
          <button
            key={item.key}
            type="button"
            aria-label={item.label}
            aria-current={isActive ? 'page' : undefined}
            onClick={() => {
              if (item.opensUpload) {
                openUpload('website');
                return;
              }
              if (item.to) navigate(item.to);
            }}
            className={itemClass(isActive)}
          >
            {isActive && (
              <span
                aria-hidden
                className="absolute inset-x-3 top-0 h-0.5 rounded-b bg-secondary shadow-glow-soft"
              />
            )}
            <Glyph size={20} strokeWidth={isActive ? 2.2 : 1.8} aria-hidden />
            <span className="leading-none">{SHORT_LABEL[item.key]}</span>
          </button>
        );
      })}

      <button
        type="button"
        aria-label="Settings and admin"
        onClick={onOpenSettings}
        className={itemClass(false)}
      >
        <Settings size={20} strokeWidth={1.8} aria-hidden />
        <span className="leading-none">Settings</span>
      </button>
    </nav>
  );
}
