import { useEffect, useRef, useState } from 'react';
import { Palette } from 'lucide-react';

interface StudioImageProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  isBanner?: boolean;
  loading?: 'eager' | 'lazy';
}

export function StudioImage({
  src,
  fallbackSrc,
  alt,
  className = '',
  fallbackLabel,
  isBanner = false,
  loading = 'eager',
}: StudioImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [currentSrc, setCurrentSrc] = useState(src);
  const [triedFallback, setTriedFallback] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setCurrentSrc(src);
    setTriedFallback(false);
    setHasError(false);
  }, [src]);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      if (fallbackSrc && !triedFallback) {
        setTriedFallback(true);
        setCurrentSrc(fallbackSrc);
      } else {
        setHasError(true);
      }
    }
  }, [currentSrc, fallbackSrc, triedFallback]);

  const handleError = () => {
    if (fallbackSrc && !triedFallback) {
      setTriedFallback(true);
      setCurrentSrc(fallbackSrc);
      return;
    }
    setHasError(true);
  };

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
      ref={imgRef}
      src={currentSrc}
      alt={alt}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={handleError}
      className={className}
    />
  );
}
