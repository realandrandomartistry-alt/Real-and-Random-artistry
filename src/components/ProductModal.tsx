import { useEffect, useState } from 'react';
import {
  MessageCircle,
  MessageSquareText,
  Minus,
  Plus,
  ShoppingCart,
  X,
} from 'lucide-react';
import {
  Product,
  buildWhatsAppUrl,
  formatINR,
} from '../data/catalog';
import { useSiteData } from '../contexts/SiteDataContext';
import { StudioImage } from './StudioImage';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (productId: string, qty: number) => void;
  onOpenQuickChat?: () => void;
  isTopOverlay?: boolean;
}

export function ProductModal({
  product,
  onClose,
  onAddToCart,
  onOpenQuickChat,
  isTopOverlay = true,
}: ProductModalProps) {
  const { contactContent } = useSiteData();
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setQty(1);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isTopOverlay && event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [product, isTopOverlay, onClose]);

  if (!product) return null;

  const enquiryUrl = buildWhatsAppUrl(
    `Hi ${contactContent.name}, I would like to enquire about ${qty}x ${product.name} (${product.size}, ${formatINR(product.price * qty)}).`,
    contactContent.phoneRaw
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <button
        type="button"
        aria-label="Close product preview backdrop"
        onClick={onClose}
        className="fixed inset-0 bg-light-on-surface/50 animate-fade-in cursor-default"
      />

      <div className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded border border-light-outline-variant bg-light-surface-container-lowest grid grid-cols-1 md:grid-cols-12 animate-scale-in">
        {/* Image Column */}
        <div className="md:col-span-6 bg-light-surface-container-low border-b md:border-b-0 md:border-r border-light-outline-variant p-4 sm:p-5 flex items-center justify-center">
          <div className="aspect-[3/4] w-full overflow-hidden rounded border border-light-outline-variant bg-light-surface-container-lowest">
            <StudioImage
              src={product.image}
              alt={product.alt}
              fallbackLabel={product.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Details Column */}
        <div className="md:col-span-6 p-5 sm:p-7 flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-label text-label-sm text-light-tertiary">
                  {product.categoryLabel}
                </p>
                <h2
                  id="product-modal-title"
                  className="font-headline text-headline-md text-light-on-surface mt-0.5"
                >
                  {product.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close product preview"
                className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-light-outline-variant">
              <span className="font-mono text-title-lg text-light-primary tabular-nums">
                {formatINR(product.price)}
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {product.size}
              </span>
            </div>

            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              {product.description}
            </p>

            <dl className="flex flex-col gap-2 pt-1 text-body-md">
              <div className="flex justify-between gap-4">
                <dt className="font-label text-label-sm text-light-on-surface-variant">
                  Medium
                </dt>
                <dd className="text-right text-light-on-surface font-body text-body-md">
                  {product.medium}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="font-label text-label-sm text-light-on-surface-variant">
                  Paper
                </dt>
                <dd className="text-right text-light-on-surface font-body text-body-md">
                  {product.paper}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="font-label text-label-sm text-light-on-surface-variant">
                  Studio Note
                </dt>
                <dd className="text-right text-light-on-surface-variant font-body text-body-md">
                  {product.editionNote}
                </dd>
              </div>
            </dl>
          </div>

          <div className="flex flex-col gap-3 pt-4 border-t border-light-outline-variant">
            <div className="flex items-center justify-between gap-3">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Quantity
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                  aria-label="Decrease quantity"
                  className="w-8 h-8 inline-flex items-center justify-center rounded border border-light-outline-variant hover:bg-light-surface-container-low transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <span className="font-mono text-mono-md tabular-nums min-w-[1.5rem] text-center">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((prev) => prev + 1)}
                  aria-label="Increase quantity"
                  className="w-8 h-8 inline-flex items-center justify-center rounded border border-light-outline-variant hover:bg-light-surface-container-low transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={product.available === false}
              onClick={() => {
                onAddToCart(product.id, qty);
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors min-h-[42px] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ShoppingCart className="w-4 h-4" aria-hidden="true" />
              <span>
                {product.available === false
                  ? 'Currently Unavailable'
                  : `Add to Cart · ${formatINR(product.price * qty)}`}
              </span>
            </button>

            <div className="flex items-center gap-2">
              <a
                href={enquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-light-outline-variant text-whatsapp font-label text-label-lg hover:bg-light-surface-container-low transition-colors min-h-[42px] whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>

              {onOpenQuickChat && (
                <button
                  type="button"
                  onClick={onOpenQuickChat}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary font-label text-label-lg hover:bg-light-surface-container-low transition-colors min-h-[42px] whitespace-nowrap cursor-pointer"
                >
                  <MessageSquareText className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Quick Chat</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
