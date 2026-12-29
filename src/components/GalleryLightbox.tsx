import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, ShoppingBag, X } from 'lucide-react';
import { GALLERY_ITEMS, PRODUCT_MAP, formatINR } from '../data/catalog';
import { StudioImage } from './StudioImage';

interface GalleryLightboxProps {
  activeIndex: number | null;
  onChangeIndex: (index: number | null) => void;
  onAddToCart: (productId: string) => void;
}

export function GalleryLightbox({
  activeIndex,
  onChangeIndex,
  onAddToCart,
}: GalleryLightboxProps) {
  useEffect(() => {
    if (activeIndex === null) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onChangeIndex(null);
      } else if (event.key === 'ArrowRight') {
        onChangeIndex((activeIndex + 1) % GALLERY_ITEMS.length);
      } else if (event.key === 'ArrowLeft') {
        onChangeIndex(
          (activeIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
        );
      }
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeIndex, onChangeIndex]);

  if (activeIndex === null) return null;

  const item = GALLERY_ITEMS[activeIndex];
  const product = PRODUCT_MAP[item.productId];

  const handlePrev = () => {
    onChangeIndex(
      (activeIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
    );
  };

  const handleNext = () => {
    onChangeIndex((activeIndex + 1) % GALLERY_ITEMS.length);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Gallery view: ${item.title}`}
    >
      <button
        type="button"
        aria-label="Close gallery preview backdrop"
        onClick={() => onChangeIndex(null)}
        className="fixed inset-0 bg-light-on-surface/70 animate-fade-in cursor-default"
      />

      <div className="relative z-10 w-full max-w-2xl rounded border border-light-outline-variant bg-light-surface-container-lowest p-4 sm:p-5 flex flex-col gap-4 animate-scale-in">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-baseline gap-2.5">
            <h3 className="font-headline text-title-lg text-light-on-surface">
              {item.title}
            </h3>
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              {activeIndex + 1} / {GALLERY_ITEMS.length}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous piece"
              className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant hover:bg-light-surface-container-low transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next piece"
              className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant hover:bg-light-surface-container-low transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onChangeIndex(null)}
              aria-label="Close gallery view"
              className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant hover:bg-light-surface-container-low transition-colors ml-1 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="aspect-[4/3] w-full overflow-hidden rounded border border-light-outline-variant bg-light-surface-container-low">
          <StudioImage
            src={item.image}
            alt={item.alt}
            fallbackLabel={item.title}
            className="w-full h-full object-contain"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="font-body text-body-md text-light-on-surface-variant">
            {item.caption}
            {product && (
              <span className="font-mono text-mono-sm text-light-primary tabular-nums ml-2">
                {formatINR(product.price)}
              </span>
            )}
          </div>
          {product && (
            <button
              type="button"
              onClick={() => {
                onAddToCart(product.id);
                onChangeIndex(null);
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors whitespace-nowrap cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>Add to Cart</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
