import { useCallback, useEffect, useRef, useState } from 'react';
import { Palette, RotateCw } from 'lucide-react';

interface StudioImageProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  isBanner?: boolean;
  loading?: 'eager' | 'lazy';
  maxRetries?: number;
  allowRetryButton?: boolean;
}

function appendRetryParam(url: string, attempt: number): string {
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}img_retry=${attempt}`;
}

export function StudioImage({
  src,
  fallbackSrc,
  alt,
  className = '',
  fallbackLabel,
  isBanner = false,
  loading = 'eager',
  maxRetries = 2,
  allowRetryButton = true,
}: StudioImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const retryTimerRef = useRef<number | null>(null);

  const [baseSrc, setBaseSrc] = useState(src);
  const [currentSrc, setCurrentSrc] = useState(src);
  const [retryCount, setRetryCount] = useState(0);
  const [triedFallback, setTriedFallback] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  const clearRetryTimer = useCallback(() => {
    if (retryTimerRef.current !== null) {
      window.clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
  }, []);

  // Reset completely whenever the caller supplies a new src
  useEffect(() => {
    clearRetryTimer();
    setBaseSrc(src);
    setCurrentSrc(src);
    setRetryCount(0);
    setTriedFallback(false);
    setIsLoaded(false);
    setHasError(false);
  }, [src, clearRetryTimer]);

  // Immediately mark cached images as loaded & catch already-failed images
  useEffect(() => {
    const img = imgRef.current;
    if (!img || hasError) return;

    if (img.complete) {
      if (img.naturalWidth > 0) {
        setIsLoaded(true);
      } else if (retryCount === 0) {
        // Trigger retry path once if browser reports a broken cached response
        clearRetryTimer();
        retryTimerRef.current = window.setTimeout(() => {
          setRetryCount(1);
          setCurrentSrc(appendRetryParam(baseSrc, 1));
        }, 250);
      }
    }
  }, [currentSrc, baseSrc, hasError, retryCount, clearRetryTimer]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      clearRetryTimer();
    };
  }, [clearRetryTimer]);

  const handleLoad = () => {
    clearRetryTimer();
    setIsLoaded(true);
    setHasError(false);
  };

  const handleError = () => {
    clearRetryTimer();

    if (retryCount < maxRetries) {
      const nextAttempt = retryCount + 1;
      const delayMs = 350 * nextAttempt;
      retryTimerRef.current = window.setTimeout(() => {
        setRetryCount(nextAttempt);
        setCurrentSrc(appendRetryParam(baseSrc, nextAttempt));
      }, delayMs);
      return;
    }

    if (fallbackSrc && !triedFallback) {
      setTriedFallback(true);
      setBaseSrc(fallbackSrc);
      setRetryCount(0);
      setIsLoaded(false);
      setCurrentSrc(fallbackSrc);
      return;
    }

    setHasError(true);
    setIsLoaded(false);
  };

  const handleManualRetry = (event: React.MouseEvent | React.KeyboardEvent) => {
    event.stopPropagation();
    event.preventDefault();
    clearRetryTimer();
    const cacheBust = Date.now();
    setHasError(false);
    setIsLoaded(false);
    setRetryCount(0);
    setTriedFallback(false);
    setBaseSrc(src);
    setCurrentSrc(appendRetryParam(src, cacheBust));
  };

  if (hasError) {
    if (isBanner) {
      return (
        <div
          className={`flex flex-col items-center justify-center gap-2 bg-[#F9F6EE] py-14 px-6 text-center ${className}`}
          role="img"
          aria-label={alt}
        >
          <span className="font-display text-3xl sm:text-4xl font-semibold text-light-primary tracking-tight">
            Real and Random
          </span>
          <span className="font-body text-body-md text-light-on-surface-variant italic">
            a little art, a little wonder.
          </span>
          {allowRetryButton && (
            <button
              type="button"
              onClick={handleManualRetry}
              className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-primary hover:bg-light-surface-container-low transition-colors cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Retry image</span>
            </button>
          )}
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
        {allowRetryButton ? (
          <button
            type="button"
            onClick={handleManualRetry}
            className="mt-1 inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-primary hover:bg-light-surface-container-low transition-colors cursor-pointer"
          >
            <RotateCw className="w-3 h-3" aria-hidden="true" />
            <span>Retry</span>
          </button>
        ) : (
          <span
            role="button"
            tabIndex={0}
            onClick={handleManualRetry}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') handleManualRetry(e);
            }}
            className="mt-1 inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-primary hover:bg-light-surface-container-low transition-colors cursor-pointer"
          >
            <RotateCw className="w-3 h-3" aria-hidden="true" />
            <span>Retry</span>
          </span>
        )}
      </div>
    );
  }

  return (
    <span className="relative block w-full h-full">
      {!isLoaded && (
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-light-surface-container animate-pulse"
        />
      )}
      <img
        ref={imgRef}
        src={currentSrc}
        alt={alt}
        loading={loading}
        decoding="async"
        draggable={false}
        referrerPolicy="strict-origin-when-cross-origin"
        onLoad={handleLoad}
        onError={handleError}
        onDragStart={(e) => e.preventDefault()}
        className={`${className} transition-opacity duration-200 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </span>
  );
}
