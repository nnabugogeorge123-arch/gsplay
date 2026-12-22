import { useEffect, useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

interface ThumbnailProps {
  src: string;
  alt: string;
  monogram?: string;
  className?: string;
  imgClassName?: string;
}

/**
 * Screenshots are owned by the portfolio owner, so a missing file degrades to a
 * branded GritCo Blue panel instead of a broken image.
 */
export function Thumbnail({ src, alt, monogram = "G'", className, imgClassName }: ThumbnailProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(!src);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        className={cn(
          'relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-surface-container-high via-surface-container to-surface-container-low',
          className,
        )}
        role="img"
        aria-label={`${alt} — preview pending`}
      >
        <div className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-primary/25 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-24 w-24 rounded-full bg-secondary/15 blur-2xl" />
        <span className="relative font-headline text-headline-lg text-secondary/70">{monogram}</span>
        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 font-label text-label-sm text-on-surface-variant/70">
          <ImageIcon size={12} strokeWidth={2} aria-hidden />
          preview
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={cn('h-full w-full object-cover', imgClassName)}
    />
  );
}
