import { Check } from 'lucide-react';
import {
  FILTER_TABS,
  FilterCategory,
  formatINR,
} from '../data/catalog';
import { useSiteData } from '../contexts/SiteDataContext';
import { StudioImage } from './StudioImage';

interface ProductsSectionProps {
  activeFilter: FilterCategory;
  onFilterChange: (filter: FilterCategory) => void;
  onAddToCart: (productId: string) => void;
  onSelectProduct: (productId: string) => void;
  justAddedId: string | null;
}

export function ProductsSection({
  activeFilter,
  onFilterChange,
  onAddToCart,
  onSelectProduct,
  justAddedId,
}: ProductsSectionProps) {
  const { products, homeContent } = useSiteData();
  const filteredProducts =
    activeFilter === 'all'
      ? products
      : products.filter((product) => product.category === activeFilter);

  return (
    <section
      id="products"
      className="border-b border-light-outline-variant bg-light-surface-container-low"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 flex flex-col gap-8">
        {/* Heading + Horizontal Filter Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-col gap-2">
            <p className="font-label text-label-sm text-light-tertiary">
              {homeContent.productsKicker}
            </p>
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              {homeContent.productsHeading}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter products by category"
            className="flex items-center gap-5 sm:gap-6 border-b border-light-outline-variant overflow-x-auto pb-px"
          >
            {FILTER_TABS.map((tab) => {
              const isSelected = activeFilter === tab.id;
              const count =
                tab.id === 'all'
                  ? products.length
                  : products.filter((p) => p.category === tab.id).length;

              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => onFilterChange(tab.id)}
                  className={`pb-3 border-b-2 font-label text-label-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                    isSelected
                      ? 'border-light-primary text-light-primary'
                      : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="font-mono text-mono-sm text-light-outline tabular-nums">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-10 text-center">
            <p className="font-body text-body-md text-light-on-surface-variant">
              No pieces found in this category right now.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {filteredProducts.map((product) => {
              const isJustAdded = justAddedId === product.id;

              return (
                <article
                  key={product.id}
                  className="h-full rounded border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col justify-between gap-4 transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="flex flex-col gap-4">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product.id)}
                      aria-label={`Preview ${product.name}`}
                      className="group aspect-[3/4] w-full overflow-hidden rounded border border-light-outline-variant bg-light-surface-container-low text-left cursor-pointer"
                    >
                      <StudioImage
                        src={product.image}
                        alt={product.alt}
                        fallbackLabel={product.name}
                        loading="eager"
                        allowRetryButton={false}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </button>

                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-label text-label-sm text-light-on-surface-variant">
                          {product.categoryLabel}
                        </p>
                        <h3 className="font-title text-title-md text-light-on-surface">
                          <button
                            type="button"
                            onClick={() => onSelectProduct(product.id)}
                            className="hover:text-light-primary transition-colors text-left cursor-pointer"
                          >
                            {product.name}
                          </button>
                        </h3>
                        <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums mt-0.5">
                          {product.size}
                        </p>
                      </div>
                      <span className="font-mono text-mono-md text-light-primary tabular-nums shrink-0 pt-4">
                        {formatINR(product.price)}
                      </span>
                    </div>

                    <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                      {product.shortDescription}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-light-outline-variant flex items-center gap-2">
                    <button
                      type="button"
                      disabled={product.available === false}
                      onClick={() => onAddToCart(product.id)}
                      className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded font-label text-label-lg transition-colors whitespace-nowrap min-h-[40px] ${
                        product.available === false
                          ? 'bg-light-surface-container text-light-outline cursor-not-allowed'
                          : isJustAdded
                            ? 'bg-whatsapp text-on-whatsapp cursor-pointer'
                            : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container cursor-pointer'
                      }`}
                    >
                      {product.available === false ? (
                        <span>Unavailable</span>
                      ) : isJustAdded ? (
                        <>
                          <Check className="w-4 h-4" aria-hidden="true" />
                          <span>Added</span>
                        </>
                      ) : (
                        <span>Add to Cart</span>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
