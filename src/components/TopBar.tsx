import { Database, HardDrive, LogIn, UserRound } from 'lucide-react';
import { Chip } from '@/components/ui/Chip';
import { useShowcase } from '@/store/ShowcaseContext';

export function TopBar({ onOpenAuth }: { onOpenAuth: () => void }) {
  const { profile, settings, repositoryKind, requiresAuth, session } = useShowcase();
  const isRemote = repositoryKind === 'supabase';

  return (
    <header className="flex flex-wrap items-center justify-between gap-gutter-sm md:gap-gutter-md">
      <div className="flex flex-wrap items-center gap-gutter-sm md:gap-gutter-md">
        <span className="font-headline text-title-md tracking-tight text-on-surface md:text-headline-md">
          {profile.name}
        </span>
        <span className="hidden h-4 w-px bg-secondary/30 md:block" />
        <span className="hidden font-label text-label-sm text-on-surface-variant sm:inline">
          For Product Designers &amp; Developers
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-gutter-xs md:gap-gutter-sm">
        <Chip
          tone={isRemote ? 'success' : 'neutral'}
          className="px-2.5 py-0.5 text-[11px] md:px-3 md:py-1 md:text-label-sm"
          icon={
            isRemote ? (
              <Database size={13} strokeWidth={2} aria-hidden />
            ) : (
              <HardDrive size={13} strokeWidth={2} aria-hidden />
            )
          }
        >
          {isRemote ? 'Live on Supabase' : 'Saved on this device'}
        </Chip>

        {requiresAuth &&
          (session ? (
            <span className="inline-flex items-center gap-gutter-xs rounded-full border border-secondary/30 bg-surface-container px-2.5 py-0.5 md:py-1">
              <button
                type="button"
                onClick={onOpenAuth}
                className="inline-flex max-w-[150px] cursor-pointer touch-manipulation select-none items-center gap-gutter-xs font-label text-[11px] text-on-surface transition-colors duration-state-change hover:text-secondary md:text-label-sm"
              >
                <UserRound size={13} strokeWidth={2} aria-hidden />
                <span className="truncate">{session.user.email}</span>
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex cursor-pointer touch-manipulation select-none items-center gap-gutter-xs rounded-full border border-secondary/40 bg-primary/20 px-2.5 py-0.5 font-label text-[11px] text-on-surface transition-colors duration-state-change hover:bg-primary/35 md:px-3 md:py-1 md:text-label-sm"
            >
              <LogIn size={13} strokeWidth={2} aria-hidden />
              Sign in
            </button>
          ))}

        {settings.availabilityBadge && (
          <span className="inline-flex items-center gap-gutter-xs rounded-full border border-secondary/20 bg-surface-container px-2.5 py-0.5 font-label text-[11px] text-on-surface-variant md:px-3 md:py-1 md:text-label-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-success/70" />
              <span className="relative h-2 w-2 rounded-full bg-success" />
            </span>
            {profile.availability}
          </span>
        )}
      </div>
    </header>
  );
}