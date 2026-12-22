import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type Tone = 'accent' | 'neutral' | 'outline' | 'success';

const TONES: Record<Tone, string> = {
  accent: 'bg-primary/25 border-secondary/40 text-on-surface',
  neutral: 'bg-surface-container-high/90 border-secondary/25 text-on-surface-variant',
  outline: 'bg-transparent border-secondary/30 text-secondary',
  success: 'bg-success/20 border-success/40 text-success',
};

export function Chip({
  tone = 'neutral',
  icon,
  children,
  className,
}: {
  tone?: Tone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-gutter-xs rounded-full border px-3 py-1 font-label text-label-sm',
        TONES[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}
