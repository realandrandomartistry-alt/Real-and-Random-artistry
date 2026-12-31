import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { useSiteData } from '../contexts/SiteDataContext';
import { GradientCarousel } from './GradientCarousel';

interface GallerySectionProps {
  onSelectGalleryIndex: (index: number) => void;
  onAddToCart?: (productId: string) => void;
}

export function GallerySection({
  onSelectGalleryIndex,
  onAddToCart,
}: GallerySectionProps) {
  const { galleryItems, homeContent, contactContent } = useSiteData();
  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = galleryItems.length > 0 ? activeIndex % galleryItems.length : 0;
  const activeItem = galleryItems[safeIndex];

  return (
    <section
      id="gallery"
      className="relative overflow-hidden border-b border-light-outline-variant transition-colors duration-500 ease-out"
      style={
        activeItem
          ? {
              backgroundColor: activeItem.tintColor,
              backgroundImage: `radial-gradient(ellipse at 50% 42%, ${activeItem.accentGlow} 0%, transparent 68%)`,
            }
          : undefined
      }
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p className="font-label text-label-sm text-light-tertiary">
              {homeContent.galleryKicker}
            </p>
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              {homeContent.galleryHeading}
            </h2>
          </div>

          <a
            href={contactContent.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-label text-label-lg text-light-primary hover:underline whitespace-nowrap"
          >
            <span>{contactContent.instagramHandle} on Instagram</span>
            <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
          </a>
        </div>

        {galleryItems.length === 0 ? (
          <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-10 text-center font-body text-body-md text-light-on-surface-variant">
            No gallery images are currently published.
          </div>
        ) : (
          <GradientCarousel
            items={galleryItems}
            activeIndex={safeIndex}
            onActiveIndexChange={setActiveIndex}
            onInspect={onSelectGalleryIndex}
            onAddToCart={onAddToCart}
          />
        )}
      </div>
    </section>
  );
}
