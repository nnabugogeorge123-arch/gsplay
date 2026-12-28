import { AnimatePresence, motion } from 'framer-motion';
import { CircleAlert, CircleCheck } from 'lucide-react';
import { useShowcase } from '@/store/ShowcaseContext';

export function ToastHost() {
  const { toast } = useShowcase();
  if (!toast) return null;
  const isError = toast.tone === 'error';
  const Glyph = isError ? CircleAlert : CircleCheck;

  return (
    <div className="pointer-events-none fixed inset-x-gutter-md bottom-[calc(5.5rem+env(safe-area-inset-bottom,0px))] z-[70] flex justify-center md:inset-x-auto md:bottom-gutter-lg md:right-gutter-lg md:justify-end">
      <AnimatePresence mode="wait">
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: 16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 360, damping: 30 }}
          role="status"
          aria-live="polite"
          className={`pointer-events-auto flex max-w-sm items-start gap-gutter-sm rounded border px-gutter-lg py-gutter-md shadow-xl backdrop-blur ${
            isError
              ? 'border-error/40 bg-error/15 text-on-surface'
              : 'border-secondary/35 bg-surface-container-high/95 text-on-surface'
          }`}
        >
          <Glyph
            size={18}
            strokeWidth={2}
            className={isError ? 'mt-0.5 shrink-0 text-error' : 'mt-0.5 shrink-0 text-secondary'}
            aria-hidden
          />
          <span className="font-body text-body-md">{toast.message}</span>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
