import { ExternalLink } from 'lucide-react';
import { GALLERY_ITEMS, STUDIO_INFO } from '../data/catalog';
import { StudioImage } from './StudioImage';

interface GallerySectionProps {
  onSelectGalleryIndex: (index: number) => void;
}

export function GallerySection({ onSelectGalleryIndex }: GallerySectionProps) {
  return (
    <section
      id="gallery"
      className="border-b border-light-outline-variant bg-light-surface-container-low"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 flex flex-col gap-6">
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

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {GALLERY_ITEMS.map((item, idx) => (
            <figure
              key={item.id}
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-2.5 flex flex-col"
            >
              <button
                type="button"
                onClick={() => onSelectGalleryIndex(idx)}
                aria-label={`Open larger view of ${item.title}`}
                className="group block w-full aspect-square overflow-hidden rounded-sm bg-light-surface-container-low cursor-pointer"
              >
                <StudioImage
                  src={item.image}
                  alt={item.alt}
                  fallbackLabel={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                />
              </button>
              <figcaption className="pt-2.5 font-label text-label-sm text-light-on-surface-variant">
                {item.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
