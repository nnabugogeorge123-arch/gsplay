import { cn } from '@/lib/cn';

export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        'flex w-full cursor-pointer touch-manipulation items-center justify-between gap-gutter-md rounded border p-gutter-md text-left transition-colors duration-state-change',
        checked
          ? 'border-secondary/45 bg-primary/10'
          : 'border-secondary/20 bg-surface-container-low hover:border-secondary/40',
      )}
    >
      <span>
        <span className="block font-body text-body-md text-on-surface">{label}</span>
        {description && (
          <span className="mt-0.5 block font-label text-label-sm text-on-surface-variant">
            {description}
          </span>
        )}
      </span>
      <span
        className={cn(
          'relative h-6 w-11 shrink-0 rounded-full transition-colors duration-state-change',
          checked ? 'bg-primary' : 'bg-outline-variant',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 h-5 w-5 rounded-full bg-on-surface shadow transition-all duration-state-change',
            checked ? 'left-[22px]' : 'left-0.5',
          )}
        />
      </span>
    </button>
  );
}
