import { useEffect, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  size?: 'md' | 'lg';
}

const EXIT_MS = 200;

export function Modal({ open, onClose, title, description, children, size = 'md' }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(open);

  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    const timer = window.setTimeout(() => setMounted(false), EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    const focusTarget = panelRef.current?.querySelector<HTMLElement>(
      'input:not([type="hidden"]), select, textarea, button',
    );
    focusTarget?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!mounted) return null;

  return (
    <div
      className={`fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-surface/85 p-gutter-lg backdrop-blur-sm duration-150 ease-out motion-safe:animate-[gsplay-backdrop-in_180ms_ease-out] motion-safe:transition-opacity sm:items-center ${
        open ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative my-auto w-full ${
          size === 'lg' ? 'max-w-3xl' : 'max-w-xl'
        } rounded-lg border border-secondary/30 bg-surface-container p-gutter-xl shadow-2xl shadow-primary/25 duration-150 ease-out motion-safe:animate-[gsplay-modal-in_220ms_cubic-bezier(0.2,0,0,1)] motion-safe:transition-[opacity,transform] ${
          open ? 'opacity-100' : 'scale-[0.97] opacity-0'
        }`}
      >
        <header className="mb-gutter-lg flex items-start justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">{title}</h2>
            {description && (
              <p className="mt-1 font-body text-body-md text-on-surface-variant">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md border border-secondary/20 bg-surface-container-high text-on-surface-variant transition-colors duration-state-change hover:text-on-surface"
          >
            <X size={18} strokeWidth={2} aria-hidden />
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}
