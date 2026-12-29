import { useState } from 'react';
import { Palette } from 'lucide-react';

interface StudioImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  isBanner?: boolean;
  loading?: 'eager' | 'lazy';
}

export function StudioImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  isBanner = false,
  loading = 'eager',
}: StudioImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    if (isBanner) {
      return (
        <div
          className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-b from-light-surface-container-low to-light-surface-container py-14 px-6 text-center ${className}`}
          role="img"
          aria-label={alt}
        >
          <span className="font-display text-3xl sm:text-4xl font-semibold text-light-primary tracking-tight">
            Real and Random
          </span>
          <span className="font-body text-body-md text-light-on-surface-variant italic">
            a little art, a little wonder.
          </span>
        </div>
      );
    }

    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-light-surface-container-low via-light-surface-container to-light-surface-variant/60 p-4 text-center text-light-on-surface-variant ${className}`}
        role="img"
        aria-label={alt}
      >
        <Palette className="w-6 h-6 text-light-primary/70" aria-hidden="true" />
        <span className="font-headline text-sm text-light-primary leading-snug">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
