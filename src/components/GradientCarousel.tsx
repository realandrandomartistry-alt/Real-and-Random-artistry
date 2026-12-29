import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, ShoppingBag } from 'lucide-react';
import { GalleryItem, PRODUCT_MAP, formatINR } from '../data/catalog';
import { StudioImage } from './StudioImage';

interface GradientCarouselProps {
  items: GalleryItem[];
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
  onInspect: (index: number) => void;
  onAddToCart?: (productId: string) => void;
}

function getCircularOffset(index: number, activeIndex: number, total: number): number {
  let diff = index - activeIndex;
  const half = total / 2;
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
}

export function GradientCarousel({
  items,
  activeIndex,
  onActiveIndexChange,
  onInspect,
  onAddToCart,
}: GradientCarouselProps) {
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const startXRef = useRef<number | null>(null);
  const startYRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const lockHorizontalRef = useRef<boolean>(false);
  const movedRef = useRef<boolean>(false);

  const total = items.length;
  const activeItem = items[activeIndex];
  const activeProduct = PRODUCT_MAP[activeItem.productId];

  const goTo = (nextIndex: number) => {
    const normalized = ((nextIndex % total) + total) % total;
    onActiveIndexChange(normalized);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    startXRef.current = event.clientX;
    startYRef.current = event.clientY;
    startTimeRef.current = performance.now();
    lockHorizontalRef.current = false;
    movedRef.current = false;
    setIsDragging(true);
    setDragOffset(0);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || startXRef.current === null || startYRef.current === null) {
      return;
    }

    const dx = event.clientX - startXRef.current;
    const dy = event.clientY - startYRef.current;

    if (!lockHorizontalRef.current) {
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) {
        // Yield to vertical scroll on touch devices
        setIsDragging(false);
        setDragOffset(0);
        startXRef.current = null;
        startYRef.current = null;
        return;
      }
      if (Math.abs(dx) > 6) {
        lockHorizontalRef.current = true;
        movedRef.current = true;
        event.currentTarget.setPointerCapture?.(event.pointerId);
      }
    }

    if (lockHorizontalRef.current) {
      setDragOffset(dx);
    }
  };

  const finishDrag = () => {
    if (!isDragging) return;
    const elapsed = Math.max(1, performance.now() - startTimeRef.current);
    const velocity = dragOffset / elapsed; // px per ms

    if (dragOffset < -48 || velocity < -0.35) {
      goTo(activeIndex + 1);
    } else if (dragOffset > 48 || velocity > 0.35) {
      goTo(activeIndex - 1);
    }

    setIsDragging(false);
    setDragOffset(0);
    startXRef.current = null;
    startYRef.current = null;
    lockHorizontalRef.current = false;

    window.setTimeout(() => {
      movedRef.current = false;
    }, 60);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goTo(activeIndex + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goTo(activeIndex - 1);
    }
  };

  const dragProgress = Math.max(-1, Math.min(1, dragOffset / 240));

  return (
    <div
      className="flex flex-col items-center gap-6 select-none"
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Handmade gallery carousel"
    >
      {/* 3D Perspective Stage */}
      <div
        className="relative w-full h-[360px] sm:h-[430px] md:h-[460px] flex items-center justify-center touch-pan-y cursor-grab active:cursor-grabbing overflow-x-clip"
        style={{ perspective: '1100px' }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
      >
        {/* Subtle ambient radial glow tied to active card */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute w-[290px] h-[290px] sm:w-[420px] sm:h-[420px] rounded-full blur-3xl transition-colors duration-500"
          style={{
            background: `radial-gradient(circle, ${activeItem.accentGlow} 0%, transparent 72%)`,
          }}
        />

        {items.map((item, idx) => {
          const baseOffset = getCircularOffset(idx, activeIndex, total);
          const effectiveOffset = baseOffset + dragProgress;
          const absOffset = Math.abs(effectiveOffset);
          const isCenter = idx === activeIndex;
          const isVisible = absOffset <= 1.85;

          const translateXPercent = effectiveOffset * 68;
          const translateZ = -absOffset * 120;
          const rotateY = Math.max(-32, Math.min(32, -effectiveOffset * 22));
          const scale = Math.max(0.72, 1 - absOffset * 0.16);
          const opacity = isVisible ? Math.max(0.32, 1 - absOffset * 0.45) : 0;
          const zIndex = Math.round(30 - absOffset * 10);

          return (
            <article
              key={item.id}
              aria-hidden={!isCenter}
              onClick={() => {
                if (movedRef.current) return;
                if (isCenter) {
                  onInspect(idx);
                } else {
                  goTo(idx);
                }
              }}
              className={`absolute w-[236px] sm:w-[276px] md:w-[296px] rounded-lg border bg-light-surface-container-lowest p-2.5 shadow-lg ${
                isCenter
                  ? 'border-light-outline-variant shadow-light-on-surface/12'
                  : 'border-light-outline-variant/70 shadow-light-on-surface/5'
              } ${isDragging ? '' : 'transition-[transform,opacity,box-shadow] duration-500 ease-out'} cursor-pointer`}
              style={{
                transform: `translate3d(${translateXPercent}%, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                opacity,
                zIndex,
                pointerEvents: isVisible ? 'auto' : 'none',
                transformStyle: 'preserve-3d',
              }}
            >
              <div className="aspect-[3/4] w-full overflow-hidden rounded-md bg-light-surface-container-low">
                <StudioImage
                  src={item.image}
                  alt={item.alt}
                  fallbackLabel={item.title}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  className="w-full h-full object-cover pointer-events-none"
                />
              </div>

              <div className="pt-2.5 px-0.5 flex items-baseline justify-between gap-2">
                <span className="font-headline text-sm sm:text-base font-semibold text-light-on-surface truncate">
                  {item.title}
                </span>
                {PRODUCT_MAP[item.productId] && (
                  <span className="font-mono text-mono-sm text-light-primary tabular-nums shrink-0">
                    {formatINR(PRODUCT_MAP[item.productId].price)}
                  </span>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Active Item Details + Controls */}
      <div className="w-full max-w-md flex flex-col items-center gap-4 text-center px-2">
        <div className="flex flex-col items-center gap-0.5">
          <p className="font-label text-label-sm text-light-tertiary">
            {activeProduct?.categoryLabel ?? 'Studio Piece'}
          </p>
          <h3 className="font-headline text-headline-md text-light-on-surface">
            {activeItem.title}
          </h3>
          <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            {activeItem.caption}
          </p>
        </div>

        {/* Navigation Row */}
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => goTo(activeIndex - 1)}
            aria-label="Previous piece"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant bg-light-surface-container-lowest/90 text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>

          {/* Slide Indicators */}
          <div className="flex items-center gap-2" role="tablist" aria-label="Select gallery piece">
            {items.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-label={`Show ${item.title}`}
                  onClick={() => goTo(idx)}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    isSelected
                      ? 'w-7 bg-light-primary'
                      : 'w-2 bg-light-outline-variant hover:bg-light-outline'
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => goTo(activeIndex + 1)}
            aria-label="Next piece"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant bg-light-surface-container-lowest/90 text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => onInspect(activeIndex)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low transition-colors whitespace-nowrap min-h-[40px] cursor-pointer"
          >
            <Eye className="w-4 h-4" aria-hidden="true" />
            <span>View Piece</span>
          </button>

          {activeProduct && onAddToCart && (
            <button
              type="button"
              onClick={() => onAddToCart(activeProduct.id)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors whitespace-nowrap min-h-[40px] cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>Add to Cart · {formatINR(activeProduct.price)}</span>
            </button>
          )}
        </div>

        <p className="font-label text-label-sm text-light-on-surface-variant">
          Swipe left or right to explore all pieces
        </p>
      </div>
    </div>
  );
}
