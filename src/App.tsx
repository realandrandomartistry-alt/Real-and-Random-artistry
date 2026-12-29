import { useEffect, useState } from 'react';
import { AboutServicesSection } from './components/AboutServicesSection';
import { CartDrawer } from './components/CartDrawer';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { GalleryLightbox } from './components/GalleryLightbox';
import { GallerySection } from './components/GallerySection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProductModal } from './components/ProductModal';
import { ProductsSection } from './components/ProductsSection';
import { CartItem, FilterCategory, PRODUCT_MAP } from './data/catalog';

const CART_STORAGE_KEY = 'real-and-random-cart-v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) {
      return [{ productId: 'autumn-card', qty: 1 }];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (entry): entry is CartItem =>
          typeof entry?.productId === 'string' &&
          Boolean(PRODUCT_MAP[entry.productId]) &&
          typeof entry?.qty === 'number' &&
          entry.qty > 0
      );
    }
  } catch {
    // Fallback to default seeded item
  }
  return [{ productId: 'autumn-card', qty: 1 }];
}

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('all');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    null
  );
  const [galleryIndex, setGalleryIndex] = useState<number | null>(null);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);

  const handleAddToCart = (productId: string, qtyToAdd = 1) => {
    if (!PRODUCT_MAP[productId]) return;
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.productId === productId
      );
      if (existingIndex === -1) {
        return [...prev, { productId, qty: qtyToAdd }];
      }
      return prev.map((item, idx) =>
        idx === existingIndex ? { ...item, qty: item.qty + qtyToAdd } : item
      );
    });

    setJustAddedId(productId);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === productId ? null : curr));
    }, 1200);

    setIsCartOpen(true);
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? { ...item, qty: item.qty + delta }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const selectedProduct = selectedProductId
    ? PRODUCT_MAP[selectedProductId] ?? null
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header
        cartCount={totalItems}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-1">
        <HeroSection
          onAddToCart={(id) => handleAddToCart(id, 1)}
          onSelectProduct={setSelectedProductId}
        />

        <ProductsSection
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          onAddToCart={(id) => handleAddToCart(id, 1)}
          onSelectProduct={setSelectedProductId}
          justAddedId={justAddedId}
        />

        <AboutServicesSection />

        <GallerySection
          onSelectGalleryIndex={setGalleryIndex}
          onAddToCart={(id) => handleAddToCart(id, 1)}
        />

        <ContactSection />
      </main>

      <Footer />

      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProductId(null)}
        onAddToCart={handleAddToCart}
      />

      <GalleryLightbox
        activeIndex={galleryIndex}
        onChangeIndex={setGalleryIndex}
        onAddToCart={(id) => handleAddToCart(id, 1)}
      />
    </div>
  );
}
