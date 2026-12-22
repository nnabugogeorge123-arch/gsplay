import { Database, HardDrive } from 'lucide-react';
import { Chip } from '@/components/ui/Chip';
import { useShowcase } from '@/store/ShowcaseContext';

export function TopBar() {
  const { profile, settings, repositoryKind } = useShowcase();
  const isRemote = repositoryKind === 'supabase';

  return (
    <header className="flex flex-wrap items-center justify-between gap-gutter-md">
      <div className="flex flex-wrap items-center gap-gutter-md">
        <span className="font-headline text-headline-md tracking-tight text-on-surface">
          {profile.name}
        </span>
        <span className="h-4 w-px bg-secondary/30" />
        <span className="font-label text-label-sm text-on-surface-variant">
          For Product Designers &amp; Developers
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-gutter-sm">
        <Chip
          tone="neutral"
          icon={
            isRemote ? (
              <Database size={13} strokeWidth={2} aria-hidden />
            ) : (
              <HardDrive size={13} strokeWidth={2} aria-hidden />
            )
          }
        >
          {isRemote ? 'Supabase connected' : 'Saved on this device'}
        </Chip>
        {settings.availabilityBadge && (
          <span className="inline-flex items-center gap-gutter-xs rounded-full border border-secondary/20 bg-surface-container px-3 py-1 font-label text-label-sm text-on-surface-variant">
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
