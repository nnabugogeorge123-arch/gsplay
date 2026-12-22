import { forwardRef, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md';

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-primary text-on-primary border border-transparent hover:bg-secondary shadow-glow-soft hover:shadow-glow',
  secondary:
    'bg-surface-container/90 text-on-surface border border-secondary/30 hover:bg-surface-container-high hover:border-secondary',
  ghost:
    'bg-transparent text-on-surface-variant border border-transparent hover:text-on-surface hover:bg-surface-container',
  danger: 'bg-transparent text-error border border-error/40 hover:bg-error/15 hover:text-on-surface',
};

const SIZES: Record<Size, string> = {
  sm: 'px-gutter-md py-2 font-label text-label-sm rounded',
  md: 'px-gutter-lg py-3 font-label text-label-lg rounded',
};

interface BaseProps {
  variant?: Variant;
  size?: Size;
  leading?: ReactNode;
  trailing?: ReactNode;
  className?: string;
  children?: ReactNode;
}

const BASE =
  'inline-flex items-center justify-center gap-gutter-sm transition-colors duration-state-change ease-state-change select-none touch-manipulation cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

function classesOf(base: BaseProps & { variant?: Variant }) {
  const { variant = 'primary', size = 'md', className = '' } = base;
  return `${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${className}`.trim();
}

export type ButtonProps = BaseProps & Omit<HTMLMotionProps<'button'>, keyof BaseProps>;

/** Native <button> keeps keyboard and touch behaviour platform-correct. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, size, leading, trailing, className, children, ...rest },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.975 }}
      transition={{ type: 'spring', stiffness: 430, damping: 30 }}
      className={classesOf({ variant, size, className })}
      {...rest}
    >
      {leading}
      {children}
      {trailing}
    </motion.button>
  );
});

export function LinkButton({
  variant,
  size,
  leading,
  trailing,
  className,
  children,
  ...rest
}: BaseProps & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={classesOf({ variant, size, className })} {...rest}>
      {leading}
      {children}
      {trailing}
    </a>
  );
}
