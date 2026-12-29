import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { GALLERY_ITEMS, STUDIO_INFO } from '../data/catalog';
import { GradientCarousel } from './GradientCarousel';

interface GallerySectionProps {
  onSelectGalleryIndex: (index: number) => void;
  onAddToCart?: (productId: string) => void;
}

export function GallerySection({
  onSelectGalleryIndex,
  onAddToCart,
}: GallerySectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeItem = GALLERY_ITEMS[activeIndex] ?? GALLERY_ITEMS[0];

  return (
    <section
      id="gallery"
      className="relative overflow-hidden border-b border-light-outline-variant transition-colors duration-500 ease-out"
      style={{
        backgroundColor: activeItem.tintColor,
        backgroundImage: `radial-gradient(ellipse at 50% 42%, ${activeItem.accentGlow} 0%, transparent 68%)`,
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p className="font-label text-label-sm text-light-tertiary">
              Studio Gallery
            </p>
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              Recent Pieces from the Desk
            </h2>
          </div>

          <a
            href={STUDIO_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-label text-label-lg text-light-primary hover:underline whitespace-nowrap"
          >
            <span>{STUDIO_INFO.instagramHandle} on Instagram</span>
            <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
          </a>
        </div>

        <GradientCarousel
          items={GALLERY_ITEMS}
          activeIndex={activeIndex}
          onActiveIndexChange={setActiveIndex}
          onInspect={onSelectGalleryIndex}
          onAddToCart={onAddToCart}
        />
      </div>
    </section>
  );
}
