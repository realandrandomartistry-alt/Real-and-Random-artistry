import { ArrowRight, MessageCircle, ShoppingCart } from 'lucide-react';
import {
  PRODUCT_MAP,
  STUDIO_INFO,
  buildWhatsAppUrl,
  formatINR,
} from '../data/catalog';
import { StudioImage } from './StudioImage';

interface HeroSectionProps {
  onAddToCart: (productId: string) => void;
  onSelectProduct: (productId: string) => void;
  onNavigateSection?: (sectionId: string) => void;
}

export function HeroSection({
  onAddToCart,
  onSelectProduct,
  onNavigateSection,
}: HeroSectionProps) {
  const featured = PRODUCT_MAP['autumn-card'];
  const customEnquiryHref = buildWhatsAppUrl(
    'Hi Real and Random, I would like to order a custom handmade piece.'
  );
  const featuredEnquiryHref = buildWhatsAppUrl(
    `Hi Real and Random, I would like to order the ${featured.name} (${featured.size}, ${formatINR(featured.price)}).`
  );

  return (
    <section id="home" className="border-b border-light-outline-variant">
      {/* Studio Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <div className="rounded border border-light-outline-variant bg-[#F9F6EE] overflow-hidden aspect-[8/3] w-full">
          <StudioImage
            src={STUDIO_INFO.logoUrl}
            alt="Real and Random — a little art, a little wonder."
            className="w-full h-full object-cover block"
            isBanner
          />
        </div>
      </div>

      {/* Split Editorial Hero */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-7 flex flex-col gap-5 sm:gap-6">
          <p className="font-label text-label-sm text-light-tertiary">
            {STUDIO_INFO.locationShort}
          </p>

          <h1 className="font-display text-display-lg text-light-on-surface text-balance">
            Thoughtfully crafted cards, bookmarks &amp; paintings.
          </h1>

          <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
            We are a home-based creative business specializing in handmade
            greeting cards, bookmarks, and paintings. Each piece is painted and
            assembled by hand to bring a personal touch to every occasion.
          </p>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1">
            <a
              href="#products"
              onClick={(e) => {
                if (onNavigateSection) {
                  e.preventDefault();
                  onNavigateSection('products');
                }
              }}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors whitespace-nowrap min-h-[44px]"
            >
              <span>Browse Collection</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>

            <a
              href={customEnquiryHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low transition-colors whitespace-nowrap min-h-[44px]"
            >
              <MessageCircle
                className="w-4 h-4 text-whatsapp"
                aria-hidden="true"
              />
              <span>Enquire on WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Featured Piece Card */}
        <div className="lg:col-span-5">
          <article className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 sm:p-6 flex flex-col gap-4 transition-transform duration-200 hover:-translate-y-0.5">
            <button
              type="button"
              onClick={() => onSelectProduct(featured.id)}
              aria-label={`View details for ${featured.name}`}
              className="group aspect-[3/4] w-full overflow-hidden rounded border border-light-outline-variant bg-light-surface-container-low text-left cursor-pointer"
            >
              <StudioImage
                src={featured.image}
                alt={featured.alt}
                fallbackLabel={featured.name}
                allowRetryButton={false}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </button>

            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-label text-label-sm text-light-tertiary">
                  Featured Greeting Card
                </p>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(featured.id)}
                    className="hover:text-light-primary transition-colors text-left cursor-pointer"
                  >
                    {featured.name}
                  </button>
                </h2>
                <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums mt-0.5">
                  {featured.size}
                </p>
              </div>
              <span className="font-mono text-title-lg text-light-primary tabular-nums shrink-0 pt-4">
                {formatINR(featured.price)}
              </span>
            </div>

            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              {featured.description.split('.')[0]}.
            </p>

            <div className="pt-4 border-t border-light-outline-variant flex items-center gap-2">
              <button
                type="button"
                onClick={() => onAddToCart(featured.id)}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors whitespace-nowrap min-h-[42px] cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                <span>Add to Cart</span>
              </button>
              <a
                href={featuredEnquiryHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Enquire about ${featured.name} on WhatsApp`}
                className="inline-flex items-center justify-center px-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-whatsapp hover:bg-light-surface-container-low transition-colors min-h-[42px] min-w-[42px]"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
