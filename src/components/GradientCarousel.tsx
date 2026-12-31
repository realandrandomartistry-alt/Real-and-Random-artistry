import { useCallback, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Eye, ShoppingBag } from 'lucide-react';
import { GalleryItem, formatINR } from '../data/catalog';
import { useSiteData } from '../contexts/SiteDataContext';
import { StudioImage } from './StudioImage';

interface GradientCarouselProps {
  items: GalleryItem[];
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
  onInspect: (index: number) => void;
  onAddToCart?: (productId: string) => void;
}

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

function getShortestOffset(index: number, continuousPos: number, total: number): number {
  const wrapped = mod(continuousPos, total);
  let diff = index - wrapped;
  const half = total / 2;
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
}

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

// Critically damped spring tuning for snappy, zero-bounce settling
const SPRING_STIFFNESS = 200;
const SPRING_DAMPING = 27;

export function GradientCarousel({
  items,
  activeIndex,
  onActiveIndexChange,
  onInspect,
  onAddToCart,
}: GradientCarouselProps) {
  const { productMap } = useSiteData();
  const total = items.length;
  const safeActiveIndex = total > 0 ? mod(activeIndex, total) : 0;
  const activeItem = items[safeActiveIndex];
  const activeProduct = activeItem ? productMap[activeItem.productId] : undefined;

  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  // Mutable animation & gesture state (zero React re-renders during drag/spring!)
  const posRef = useRef<number>(safeActiveIndex);
  const velRef = useRef<number>(0);
  const targetRef = useRef<number>(safeActiveIndex);
  const lastReportedIndexRef = useRef<number>(safeActiveIndex);
  const rafIdRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);

  // Gesture tracking refs
  const pointerIdRef = useRef<number | null>(null);
  const isPointerDownRef = useRef<boolean>(false);
  const lockAxisRef = useRef<'none' | 'x' | 'y'>('none');
  const startXRef = useRef<number>(0);
  const startYRef = useRef<number>(0);
  const dragStartPosRef = useRef<number>(0);
  const lastSampleXRef = useRef<number>(0);
  const lastSampleTimeRef = useRef<number>(0);
  const dragVelocityRef = useRef<number>(0); // cards per second
  const didDragMoveRef = useRef<boolean>(false);
  const clickedCardIndexRef = useRef<number | null>(null);
  const cardSpanRef = useRef<number>(210);

  const onActiveIndexChangeRef = useRef(onActiveIndexChange);
  onActiveIndexChangeRef.current = onActiveIndexChange;

  const applyCardTransforms = useCallback(
    (continuousPos: number) => {
      for (let i = 0; i < total; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const diff = getShortestOffset(i, continuousPos, total);
        const absDiff = Math.abs(diff);

        if (absDiff > 2.35) {
          if (el.style.visibility !== 'hidden') {
            el.style.opacity = '0';
            el.style.visibility = 'hidden';
            el.style.pointerEvents = 'none';
            el.style.transform = 'translate3d(0px, 0px, -320px) scale(0.68)';
          }
          continue;
        }

        const translateXPercent = diff * 68;
        const translateZ = -absDiff * 120;
        const rotateY = clamp(-diff * 22, -32, 32);
        const scale = Math.max(0.72, 1 - absDiff * 0.16);
        const opacity = clamp(1 - absDiff * 0.45, 0.28, 1);
        const zIndex = Math.round(40 - absDiff * 10);

        el.style.visibility = 'visible';
        el.style.pointerEvents = absDiff <= 1.5 ? 'auto' : 'none';
        el.style.zIndex = String(zIndex);
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(${translateXPercent.toFixed(2)}%, 0, ${translateZ.toFixed(1)}px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      }
    },
    [total]
  );

  const reportActiveIfNeeded = useCallback(
    (continuousPos: number) => {
      if (total <= 0) return;
      const nearest = mod(Math.round(continuousPos), total);
      if (nearest !== lastReportedIndexRef.current) {
        lastReportedIndexRef.current = nearest;
        onActiveIndexChangeRef.current(nearest);
      }
    },
    [total]
  );

  const stopAnimation = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
  }, []);

  const stepSpring = useCallback(
    (now: number) => {
      const last = lastFrameTimeRef.current || now;
      lastFrameTimeRef.current = now;
      const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000));

      const displacement = posRef.current - targetRef.current;
      const springForce = -SPRING_STIFFNESS * displacement;
      const dampingForce = -SPRING_DAMPING * velRef.current;
      const accel = springForce + dampingForce;

      velRef.current += accel * dt;
      posRef.current += velRef.current * dt;

      const settled =
        Math.abs(targetRef.current - posRef.current) < 0.0015 &&
        Math.abs(velRef.current) < 0.006;

      if (settled) {
        posRef.current = targetRef.current;
        velRef.current = 0;
        applyCardTransforms(posRef.current);
        reportActiveIfNeeded(posRef.current);
        rafIdRef.current = null;
        return;
      }

      applyCardTransforms(posRef.current);
      reportActiveIfNeeded(posRef.current);
      rafIdRef.current = requestAnimationFrame(stepSpring);
    },
    [applyCardTransforms, reportActiveIfNeeded]
  );

  const startSpring = useCallback(() => {
    if (rafIdRef.current !== null) return;
    lastFrameTimeRef.current = performance.now();
    rafIdRef.current = requestAnimationFrame(stepSpring);
  }, [stepSpring]);

  const animateToRelative = useCallback(
    (delta: number) => {
      if (total <= 0) return;
      // Accumulate cleanly from the current target so rapid taps never cancel or freeze
      targetRef.current = Math.round(targetRef.current) + delta;
      reportActiveIfNeeded(targetRef.current);
      startSpring();
    },
    [reportActiveIfNeeded, startSpring, total]
  );

  const animateToIndex = useCallback(
    (targetIdx: number) => {
      if (total <= 0) return;
      const normalized = mod(targetIdx, total);
      const diff = getShortestOffset(normalized, posRef.current, total);
      targetRef.current = posRef.current + diff;
      reportActiveIfNeeded(targetRef.current);
      startSpring();
    },
    [reportActiveIfNeeded, startSpring, total]
  );

  // Measure responsive card span for accurate 1:1 finger tracking
  useEffect(() => {
    const updateSpan = () => {
      const w = stageRef.current?.clientWidth ?? window.innerWidth;
      cardSpanRef.current = w < 640 ? 176 : w < 768 ? 204 : 220;
    };
    updateSpan();
    window.addEventListener('resize', updateSpan, { passive: true });
    return () => window.removeEventListener('resize', updateSpan);
  }, []);

  // Initial paint + sync when external activeIndex changes (without interrupting live drag)
  useEffect(() => {
    applyCardTransforms(posRef.current);
  }, [applyCardTransforms]);

  useEffect(() => {
    if (isPointerDownRef.current) return;
    const targetMod = mod(Math.round(targetRef.current), total);
    if (safeActiveIndex !== targetMod) {
      animateToIndex(safeActiveIndex);
    }
  }, [safeActiveIndex, total, animateToIndex]);

  // Prevent vertical scroll drift ONLY while an intentional horizontal swipe is locked
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const handleTouchMove = (event: TouchEvent) => {
      if (lockAxisRef.current === 'x') {
        event.preventDefault();
      }
    };

    stage.addEventListener('touchmove', handleTouchMove, { passive: false });
    return () => {
      stage.removeEventListener('touchmove', handleTouchMove);
    };
  }, []);

  // Cleanup any active animation frame on unmount
  useEffect(() => {
    return () => {
      stopAnimation();
    };
  }, [stopAnimation]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    if (isPointerDownRef.current) return;

    stopAnimation();
    velRef.current = 0;

    pointerIdRef.current = event.pointerId;
    isPointerDownRef.current = true;
    lockAxisRef.current = 'none';
    didDragMoveRef.current = false;

    startXRef.current = event.clientX;
    startYRef.current = event.clientY;
    dragStartPosRef.current = posRef.current;
    lastSampleXRef.current = event.clientX;
    lastSampleTimeRef.current = performance.now();
    dragVelocityRef.current = 0;

    const cardEl = (event.target as HTMLElement | null)?.closest('[data-card-index]');
    clickedCardIndexRef.current = cardEl
      ? Number(cardEl.getAttribute('data-card-index'))
      : null;
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isPointerDownRef.current || event.pointerId !== pointerIdRef.current) {
      return;
    }

    const dx = event.clientX - startXRef.current;
    const dy = event.clientY - startYRef.current;

    if (lockAxisRef.current === 'none') {
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);

      if (absY > 8 && absY > absX * 1.1) {
        // Yield immediately to vertical scrolling on mobile
        lockAxisRef.current = 'y';
        isPointerDownRef.current = false;
        pointerIdRef.current = null;
        startSpring();
        return;
      }

      if (absX > 6 && absX >= absY) {
        lockAxisRef.current = 'x';
        didDragMoveRef.current = true;
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // Ignore browsers that disallow capture for synthetic events
        }
      } else {
        return;
      }
    }

    if (lockAxisRef.current !== 'x') return;

    const now = performance.now();
    const span = cardSpanRef.current;
    const nextPos = dragStartPosRef.current - dx / span;
    const dt = (now - lastSampleTimeRef.current) / 1000;

    if (dt > 0.004) {
      const instVel = -(event.clientX - lastSampleXRef.current) / span / dt;
      // Exponential smoothing prevents noisy single-frame touch spikes
      dragVelocityRef.current = dragVelocityRef.current * 0.45 + instVel * 0.55;
      lastSampleXRef.current = event.clientX;
      lastSampleTimeRef.current = now;
    }

    posRef.current = nextPos;
    applyCardTransforms(nextPos);
    reportActiveIfNeeded(nextPos);
  };

  const finishDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isPointerDownRef.current || event.pointerId !== pointerIdRef.current) {
      return;
    }

    const wasHorizontal = lockAxisRef.current === 'x';
    const moved = didDragMoveRef.current;
    const clickedIdx = clickedCardIndexRef.current;
    const releaseVel = clamp(dragVelocityRef.current, -10, 10);
    const currentPos = posRef.current;
    const startPos = dragStartPosRef.current;
    const staleMs = performance.now() - lastSampleTimeRef.current;
    const effectiveVel = staleMs > 100 ? 0 : releaseVel;

    isPointerDownRef.current = false;
    pointerIdRef.current = null;
    lockAxisRef.current = 'none';
    clickedCardIndexRef.current = null;

    if (!moved && !wasHorizontal) {
      // Pure tap / click
      if (clickedIdx !== null && !Number.isNaN(clickedIdx)) {
        const currentNearest = mod(Math.round(currentPos), total);
        if (clickedIdx === currentNearest) {
          onInspect(clickedIdx);
        } else {
          animateToIndex(clickedIdx);
        }
      } else {
        targetRef.current = Math.round(currentPos);
        startSpring();
      }
      return;
    }

    // Natural momentum projection
    const dragDeltaCards = currentPos - startPos;
    let projected = currentPos + clamp(effectiveVel * 0.2, -2.5, 2.5);

    // Ensure crisp quick flicks always move at least 1 card
    if (
      Math.round(projected) === Math.round(startPos) &&
      (Math.abs(effectiveVel) > 1.2 || Math.abs(dragDeltaCards) > 0.24)
    ) {
      const dir = Math.abs(effectiveVel) > 1.2 ? Math.sign(effectiveVel) : Math.sign(dragDeltaCards);
      projected = Math.round(startPos) + dir;
    }

    targetRef.current = Math.round(projected);
    velRef.current = effectiveVel;
    reportActiveIfNeeded(targetRef.current);
    startSpring();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      animateToRelative(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      animateToRelative(-1);
    }
  };

  if (!activeItem) return null;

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
        ref={stageRef}
        className="relative w-full h-[360px] sm:h-[430px] md:h-[460px] flex items-center justify-center touch-pan-y cursor-grab active:cursor-grabbing overflow-x-clip"
        style={{ perspective: '1100px' }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onDragStart={(e) => e.preventDefault()}
      >
        {/* GPU-friendly ambient glow tied to active card */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute w-[260px] h-[260px] sm:w-[380px] sm:h-[380px] rounded-full opacity-55 transition-colors duration-500 ease-out"
          style={{
            backgroundColor: activeItem.accentGlow,
            filter: 'blur(72px)',
            transform: 'translate3d(0, 0, 0)',
          }}
        />

        {items.map((item, idx) => {
          const isCenter = idx === safeActiveIndex;

          return (
            <article
              key={item.id}
              data-card-index={idx}
              ref={(node) => {
                cardRefs.current[idx] = node;
              }}
              aria-hidden={!isCenter}
              className={`absolute w-[236px] sm:w-[276px] md:w-[296px] rounded-lg border bg-light-surface-container-lowest p-2.5 shadow-lg cursor-pointer ${
                isCenter
                  ? 'border-light-outline-variant shadow-light-on-surface/12'
                  : 'border-light-outline-variant/70 shadow-light-on-surface/5'
              }`}
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                willChange: 'transform, opacity',
              }}
            >
              <div className="aspect-[3/4] w-full overflow-hidden rounded-md bg-light-surface-container-low">
                <StudioImage
                  src={item.image}
                  alt={item.alt}
                  fallbackLabel={item.title}
                  loading="eager"
                  allowRetryButton={false}
                  className="w-full h-full object-cover pointer-events-none"
                />
              </div>

              <div className="pt-2.5 px-0.5 flex items-baseline justify-between gap-2">
                <span className="font-headline text-sm sm:text-base font-semibold text-light-on-surface truncate">
                  {item.title}
                </span>
                {productMap[item.productId] && (
                  <span className="font-mono text-mono-sm text-light-primary tabular-nums shrink-0">
                    {formatINR(productMap[item.productId].price)}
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
        <div className="flex items-center justify-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => animateToRelative(-1)}
            aria-label="Previous piece"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant bg-light-surface-container-lowest/90 text-light-on-surface hover:bg-light-surface-container-low transition-colors shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>

          {/* Compact Slide Counter & Dots */}
          <div className="flex flex-col items-center gap-1.5 min-w-0">
            <div
              className="flex items-center justify-center gap-1.5 max-w-[200px] sm:max-w-xs flex-wrap"
              role="tablist"
              aria-label="Select gallery piece"
            >
              {items.map((item, idx) => {
                const isSelected = idx === safeActiveIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-label={`Show ${item.title}`}
                    onClick={() => animateToIndex(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      isSelected
                        ? 'w-5 bg-light-primary'
                        : 'w-1.5 bg-light-outline-variant hover:bg-light-outline'
                    }`}
                  />
                );
              })}
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              {safeActiveIndex + 1} / {total}
            </span>
          </div>

          <button
            type="button"
            onClick={() => animateToRelative(1)}
            aria-label="Next piece"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant bg-light-surface-container-lowest/90 text-light-on-surface hover:bg-light-surface-container-low transition-colors shrink-0 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => onInspect(safeActiveIndex)}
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
