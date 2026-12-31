import { useEffect } from 'react';
import {
  MessageCircle,
  MessageSquareText,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  CartItem,
  buildWhatsAppUrl,
  formatINR,
} from '../data/catalog';
import { useSiteData } from '../contexts/SiteDataContext';
import { StudioImage } from './StudioImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onOpenQuickChat?: () => void;
  onBrowseCollection?: () => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  isTopOverlay?: boolean;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onOpenQuickChat,
  onBrowseCollection,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  isTopOverlay = true,
}: CartDrawerProps) {
  const { productMap, contactContent } = useSiteData();
  useEffect(() => {
    if (!isOpen) return;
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
  }, [isOpen, isTopOverlay, onClose]);

  if (!isOpen) return null;

  const resolvedItems = items
    .map((item) => {
      const product = productMap[item.productId];
      return product ? { ...item, product } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotal = resolvedItems.reduce(
    (sum, entry) => sum + entry.product.price * entry.qty,
    0
  );

  const whatsappSummary =
    resolvedItems.length === 0
      ? `Hi ${contactContent.name}, I would like to enquire about your products.`
      : `Hi ${contactContent.name}, I would like to order: ${resolvedItems
          .map(
            (entry) =>
              `${entry.qty}x ${entry.product.name} (${formatINR(
                entry.product.price * entry.qty
              )})`
          )
          .join(', ')}. Total: ${formatINR(subtotal)}.`;

  const whatsappHref = buildWhatsAppUrl(whatsappSummary, contactContent.phoneRaw);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close shopping cart backdrop"
        onClick={onClose}
        className="fixed inset-0 bg-light-on-surface/40 animate-fade-in cursor-default"
      />

      {/* Slide-over Panel */}
      <aside className="relative z-10 w-full max-w-md h-full bg-light-surface-container-lowest text-light-on-surface border-l border-light-outline-variant p-5 sm:p-6 flex flex-col justify-between animate-slide-in-right">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-light-outline-variant pb-4">
          <div className="flex items-baseline gap-2.5">
            <h2
              id="cart-drawer-title"
              className="font-headline text-headline-md text-light-on-surface"
            >
              Your Cart
            </h2>
            {resolvedItems.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="font-label text-label-sm text-light-on-surface-variant hover:text-light-error transition-colors cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label="Close shopping cart"
            className="relative z-10 shrink-0 inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer touch-manipulation"
          >
            <X className="w-4 h-4 pointer-events-none" aria-hidden="true" />
          </button>
        </div>

        {/* Cart Item List */}
        <div className="py-4 flex-1 overflow-y-auto flex flex-col gap-3">
          {resolvedItems.length === 0 ? (
            <div className="my-auto py-12 flex flex-col items-center justify-center gap-3 text-center">
              <ShoppingBag
                className="w-8 h-8 text-light-outline"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <p className="font-body text-body-md text-light-on-surface-variant max-w-xs">
                Your cart is empty. Add a handmade piece to get started.
              </p>
              <a
                href="#products"
                onClick={(e) => {
                  if (onBrowseCollection) {
                    e.preventDefault();
                    onBrowseCollection();
                  } else {
                    onClose();
                  }
                }}
                className="mt-1 inline-flex items-center justify-center px-5 py-2 rounded border border-light-outline-variant font-label text-label-lg text-light-primary hover:bg-light-surface-container-low transition-colors"
              >
                Browse Collection
              </a>
            </div>
          ) : (
            resolvedItems.map(({ product, qty }) => (
              <div
                key={product.id}
                className="flex items-center gap-3.5 rounded border border-light-outline-variant p-2.5 bg-light-surface-container-lowest"
              >
                <div className="w-16 h-20 shrink-0 rounded-sm overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
                  <StudioImage
                    src={product.image}
                    alt={product.name}
                    fallbackLabel={product.name}
                    allowRetryButton={false}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-title text-title-md text-light-on-surface truncate">
                      {product.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(product.id)}
                      aria-label={`Remove ${product.name} from cart`}
                      className="p-1 text-light-outline hover:text-light-error transition-colors shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {product.size} · {formatINR(product.price)}
                  </p>
                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, -1)}
                        aria-label={`Decrease quantity of ${product.name}`}
                        className="w-7 h-7 inline-flex items-center justify-center rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer"
                      >
                        <Minus className="w-3 h-3" aria-hidden="true" />
                      </button>
                      <span className="font-mono text-mono-sm tabular-nums min-w-[1.25rem] text-center">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, 1)}
                        aria-label={`Increase quantity of ${product.name}`}
                        className="w-7 h-7 inline-flex items-center justify-center rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer"
                      >
                        <Plus className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                    <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                      {formatINR(product.price * qty)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Drawer Footer */}
        <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="font-title text-title-md text-light-on-surface">
              Subtotal
            </span>
            <span className="font-mono text-title-lg text-light-primary tabular-nums">
              {formatINR(subtotal)}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-whatsapp text-on-whatsapp font-label text-label-lg hover:opacity-90 transition-opacity min-h-[44px]"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>
                {resolvedItems.length === 0
                  ? 'Enquire on WhatsApp'
                  : 'Order via WhatsApp'}
              </span>
            </a>

            {onOpenQuickChat && (
              <button
                type="button"
                onClick={onOpenQuickChat}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary font-label text-label-sm hover:bg-light-surface-container-low transition-colors min-h-[40px] cursor-pointer"
              >
                <MessageSquareText className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Quick Chat · Ask Questions</span>
              </button>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
