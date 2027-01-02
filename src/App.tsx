import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AboutServicesSection } from './components/AboutServicesSection';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminGate } from './components/admin/AdminGate';
import { CartDrawer } from './components/CartDrawer';
import { ContactSection } from './components/ContactSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { GalleryLightbox } from './components/GalleryLightbox';
import { GallerySection } from './components/GallerySection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProductModal } from './components/ProductModal';
import { ProductsSection } from './components/ProductsSection';
import { QuickChatModal } from './components/QuickChatModal';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { SiteDataProvider, useSiteData } from './contexts/SiteDataContext';
import {
  CartItem,
  FilterCategory,
  GALLERY_ITEMS,
  PRODUCT_MAP,
} from './data/catalog';
import { QuickChatContext } from './data/quickChat';

const CART_STORAGE_KEY = 'real-and-random-cart-v1';
const VALID_SECTIONS = new Set([
  'home',
  'products',
  'about',
  'services',
  'gallery',
  'contact',
]);

interface NavState {
  __rrNav: true;
  depth: number;
  section: string;
  filter: FilterCategory;
  cartOpen: boolean;
  productId: string | null;
  galleryIndex: number | null;
  quickChatOpen: boolean;
  adminOpen: boolean;
}

function isNavState(value: unknown): value is NavState {
  return (
    typeof value === 'object' &&
    value !== null &&
    '__rrNav' in value &&
    (value as { __rrNav?: unknown }).__rrNav === true
  );
}

function statesMatch(a: NavState, b: NavState): boolean {
  return (
    a.section === b.section &&
    a.filter === b.filter &&
    a.cartOpen === b.cartOpen &&
    a.productId === b.productId &&
    a.galleryIndex === b.galleryIndex &&
    a.quickChatOpen === b.quickChatOpen &&
    a.adminOpen === b.adminOpen
  );
}

function buildUrlForState(state: NavState): string {
  const basePath = window.location.pathname.replace(/\/admin\/?$/, '/') || '/';
  const base = basePath + window.location.search;
  if (state.adminOpen) return `${base}#admin`;
  if (state.quickChatOpen) return `${base}#quick-chat`;
  if (state.cartOpen) return `${base}#cart`;
  if (state.productId) return `${base}#product-${state.productId}`;
  if (state.galleryIndex !== null) return `${base}#gallery-${state.galleryIndex + 1}`;
  if (state.section && state.section !== 'home') return `${base}#${state.section}`;
  return base;
}

function parseInitialNavState(): NavState {
  const existing = window.history.state;
  const pathIsAdmin = /\/admin\/?$/.test(window.location.pathname);

  if (isNavState(existing)) {
    return {
      __rrNav: true,
      depth: typeof existing.depth === 'number' && existing.depth >= 0 ? existing.depth : 0,
      section: VALID_SECTIONS.has(existing.section) ? existing.section : 'home',
      filter: existing.filter ?? 'all',
      cartOpen: Boolean(existing.cartOpen),
      productId: typeof existing.productId === 'string' && existing.productId ? existing.productId : null,
      galleryIndex:
        typeof existing.galleryIndex === 'number' && existing.galleryIndex >= 0
          ? existing.galleryIndex
          : null,
      quickChatOpen: Boolean(existing.quickChatOpen),
      adminOpen: Boolean(existing.adminOpen) || pathIsAdmin,
    };
  }

  const rawHash = window.location.hash.replace(/^#/, '');
  let section = 'home';
  let cartOpen = false;
  let productId: string | null = null;
  let galleryIndex: number | null = null;
  let quickChatOpen = false;
  let adminOpen = pathIsAdmin;

  if (rawHash === 'admin') {
    adminOpen = true;
  } else if (rawHash === 'quick-chat') {
    quickChatOpen = true;
  } else if (rawHash === 'cart') {
    cartOpen = true;
  } else if (rawHash.startsWith('product-')) {
    const id = rawHash.slice('product-'.length);
    if (PRODUCT_MAP[id]) productId = id;
  } else if (rawHash.startsWith('gallery-')) {
    const idx = Number.parseInt(rawHash.slice('gallery-'.length), 10) - 1;
    if (!Number.isNaN(idx) && idx >= 0 && idx < GALLERY_ITEMS.length) {
      galleryIndex = idx;
      section = 'gallery';
    }
  } else if (VALID_SECTIONS.has(rawHash)) {
    section = rawHash;
  }

  return {
    __rrNav: true,
    depth: 0,
    section,
    filter: 'all',
    cartOpen,
    productId,
    galleryIndex,
    quickChatOpen,
    adminOpen,
  };
}

function scrollToSectionId(sectionId: string): void {
  if (sectionId === 'home') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  const el = document.getElementById(sectionId);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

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
          entry.productId.length > 0 &&
          typeof entry?.qty === 'number' &&
          entry.qty > 0
      );
    }
  } catch {
    // Fallback to default seeded item
  }
  return [{ productId: 'autumn-card', qty: 1 }];
}

function AppShell() {
  const { authReady, isAuthorizedAdmin } = useAuth();
  const { productMap } = useSiteData();

  const initialNavRef = useRef<NavState | null>(null);
  if (initialNavRef.current === null) {
    initialNavRef.current = parseInitialNavState();
  }

  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(
    initialNavRef.current.cartOpen
  );
  const [activeFilter, setActiveFilter] = useState<FilterCategory>(
    initialNavRef.current.filter
  );
  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    initialNavRef.current.productId
  );
  const [galleryIndex, setGalleryIndex] = useState<number | null>(
    initialNavRef.current.galleryIndex
  );
  const [isQuickChatOpen, setIsQuickChatOpen] = useState<boolean>(
    initialNavRef.current.quickChatOpen
  );
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(
    initialNavRef.current.adminOpen
  );
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const navRef = useRef<NavState>(initialNavRef.current);
  const addedTimerRef = useRef<number | null>(null);
  const pendingBackTimerRef = useRef<number | null>(null);

  const clearPendingBackTimer = useCallback(() => {
    if (pendingBackTimerRef.current !== null) {
      window.clearTimeout(pendingBackTimerRef.current);
      pendingBackTimerRef.current = null;
    }
  }, []);

  const applyNavStateToUI = useCallback((state: NavState) => {
    setIsCartOpen(state.cartOpen);
    setActiveFilter(state.filter);
    setSelectedProductId(state.productId);
    setGalleryIndex(state.galleryIndex);
    setIsQuickChatOpen(state.quickChatOpen);
    setIsAdminOpen(state.adminOpen);
  }, []);

  const pushNavState = useCallback(
    (
      patch: Partial<Omit<NavState, '__rrNav' | 'depth'>>,
      options?: { replace?: boolean; scrollToSection?: boolean }
    ) => {
      const current = navRef.current;
      const next: NavState = {
        __rrNav: true,
        depth: options?.replace ? current.depth : current.depth + 1,
        section: patch.section ?? current.section,
        filter: patch.filter ?? current.filter,
        cartOpen: patch.cartOpen ?? current.cartOpen,
        productId: patch.productId !== undefined ? patch.productId : current.productId,
        galleryIndex:
          patch.galleryIndex !== undefined ? patch.galleryIndex : current.galleryIndex,
        quickChatOpen: patch.quickChatOpen ?? current.quickChatOpen,
        adminOpen: patch.adminOpen ?? current.adminOpen,
      };

      if (statesMatch(current, next)) {
        if (options?.scrollToSection && patch.section) {
          scrollToSectionId(patch.section);
        }
        return;
      }

      clearPendingBackTimer();

      const nextUrl = buildUrlForState(next);
      let didPush = false;

      try {
        if (options?.replace) {
          window.history.replaceState(next, '', nextUrl);
        } else {
          window.history.pushState(next, '', nextUrl);
          didPush = true;
        }
      } catch {
        // Fallback if History API is restricted in an embedded frame
      }

      if (!options?.replace && !didPush) {
        next.depth = current.depth;
      }

      navRef.current = next;
      applyNavStateToUI(next);

      if (options?.scrollToSection && patch.section) {
        window.setTimeout(() => scrollToSectionId(patch.section!), 0);
      }
    },
    [applyNavStateToUI, clearPendingBackTimer]
  );

  useEffect(() => {
    const initial = navRef.current;
    try {
      window.history.replaceState(initial, '', buildUrlForState(initial));
    } catch {
      // Ignore if sandboxed
    }

    const handlePopState = (event: PopStateEvent) => {
      clearPendingBackTimer();
      const previous = navRef.current;
      const incoming = event.state;

      if (isNavState(incoming)) {
        const sanitized: NavState = {
          __rrNav: true,
          depth: typeof incoming.depth === 'number' && incoming.depth >= 0 ? incoming.depth : 0,
          section: VALID_SECTIONS.has(incoming.section) ? incoming.section : 'home',
          filter: incoming.filter ?? 'all',
          cartOpen: Boolean(incoming.cartOpen),
          productId:
            typeof incoming.productId === 'string' && incoming.productId
              ? incoming.productId
              : null,
          galleryIndex:
            typeof incoming.galleryIndex === 'number' && incoming.galleryIndex >= 0
              ? incoming.galleryIndex
              : null,
          quickChatOpen: Boolean(incoming.quickChatOpen),
          adminOpen: Boolean(incoming.adminOpen),
        };

        navRef.current = sanitized;
        applyNavStateToUI(sanitized);

        const noOverlayOpen =
          !sanitized.cartOpen &&
          !sanitized.productId &&
          sanitized.galleryIndex === null &&
          !sanitized.quickChatOpen &&
          !sanitized.adminOpen;
        const cameFromOverlay =
          previous.cartOpen ||
          Boolean(previous.productId) ||
          previous.galleryIndex !== null ||
          previous.quickChatOpen ||
          previous.adminOpen;

        if (noOverlayOpen && !cameFromOverlay && sanitized.section !== previous.section) {
          scrollToSectionId(sanitized.section);
        }
        return;
      }

      const hash = window.location.hash.replace(/^#/, '');
      const fallback: NavState = {
        __rrNav: true,
        depth: 0,
        section: 'home',
        filter: previous.filter,
        cartOpen: false,
        productId: null,
        galleryIndex: null,
        quickChatOpen: false,
        adminOpen: hash === 'admin',
      };
      navRef.current = fallback;
      applyNavStateToUI(fallback);
    };

    const handleHashChange = () => {
      const hash = window.location.hash.replace(/^#/, '');
      if (hash === 'admin' && !navRef.current.adminOpen) {
        const next: NavState = {
          ...navRef.current,
          adminOpen: true,
          cartOpen: false,
          productId: null,
          galleryIndex: null,
          quickChatOpen: false,
        };
        navRef.current = next;
        try {
          window.history.replaceState(next, '', buildUrlForState(next));
        } catch {
          // Ignore if sandboxed
        }
        applyNavStateToUI(next);
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handleHashChange);
      clearPendingBackTimer();
      if (addedTimerRef.current !== null) {
        window.clearTimeout(addedTimerRef.current);
      }
    };
  }, [applyNavStateToUI, clearPendingBackTimer]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);

  const closeActiveOverlay = useCallback(
    (overlay: 'cart' | 'product' | 'gallery' | 'quick-chat' | 'admin') => {
      if (pendingBackTimerRef.current !== null) {
        return;
      }

      const current = navRef.current;
      const closedPatch: Partial<Omit<NavState, '__rrNav' | 'depth'>> =
        overlay === 'quick-chat'
          ? { quickChatOpen: false }
          : overlay === 'cart'
            ? { cartOpen: false, quickChatOpen: false }
            : overlay === 'product'
              ? { productId: null, quickChatOpen: false }
              : overlay === 'admin'
                ? { adminOpen: false }
                : { galleryIndex: null };

      const closeInPlace = (decrementDepth: boolean) => {
        const latest = navRef.current;
        const fallbackNext: NavState = {
          ...latest,
          ...closedPatch,
          depth: decrementDepth ? Math.max(0, latest.depth - 1) : latest.depth,
        };
        navRef.current = fallbackNext;
        try {
          window.history.replaceState(
            fallbackNext,
            '',
            buildUrlForState(fallbackNext)
          );
        } catch {
          // Ignore if sandboxed
        }
        applyNavStateToUI(fallbackNext);
      };

      const canGoBackInHistory =
        current.depth > 0 &&
        isNavState(window.history.state) &&
        window.history.state.depth > 0;

      if (canGoBackInHistory) {
        const beforeState = current;
        try {
          window.history.back();
        } catch {
          closeInPlace(true);
          return;
        }

        pendingBackTimerRef.current = window.setTimeout(() => {
          pendingBackTimerRef.current = null;
          if (statesMatch(navRef.current, beforeState)) {
            closeInPlace(true);
          }
        }, 120);
        return;
      }

      closeInPlace(false);
    },
    [applyNavStateToUI]
  );

  const handleNavigateSection = useCallback(
    (sectionId: string) => {
      const target = VALID_SECTIONS.has(sectionId) ? sectionId : 'home';
      pushNavState(
        {
          section: target,
          cartOpen: false,
          productId: null,
          galleryIndex: null,
          quickChatOpen: false,
          adminOpen: false,
        },
        { scrollToSection: true }
      );
    },
    [pushNavState]
  );

  const handleOpenAdmin = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    pushNavState({
      adminOpen: true,
      cartOpen: false,
      productId: null,
      galleryIndex: null,
      quickChatOpen: false,
    });
  }, [pushNavState]);

  const handleCloseAdmin = useCallback(() => {
    closeActiveOverlay('admin');
  }, [closeActiveOverlay]);

  const handleOpenCart = useCallback(() => {
    pushNavState({
      cartOpen: true,
      productId: null,
      galleryIndex: null,
      quickChatOpen: false,
    });
  }, [pushNavState]);

  const handleCloseCart = useCallback(() => {
    closeActiveOverlay('cart');
  }, [closeActiveOverlay]);

  const handleOpenQuickChat = useCallback(() => {
    pushNavState({ quickChatOpen: true });
  }, [pushNavState]);

  const handleCloseQuickChat = useCallback(() => {
    closeActiveOverlay('quick-chat');
  }, [closeActiveOverlay]);

  const handleSelectProduct = useCallback(
    (productId: string | null) => {
      if (productId === null) {
        closeActiveOverlay('product');
        return;
      }
      if (!productMap[productId]) return;
      pushNavState({
        productId,
        cartOpen: false,
        galleryIndex: null,
        quickChatOpen: false,
      });
    },
    [closeActiveOverlay, productMap, pushNavState]
  );

  const handleGalleryIndexChange = useCallback(
    (nextIndex: number | null) => {
      if (nextIndex === null) {
        closeActiveOverlay('gallery');
        return;
      }
      const alreadyOpen = navRef.current.galleryIndex !== null;
      pushNavState(
        {
          section: 'gallery',
          galleryIndex: nextIndex,
          cartOpen: false,
          productId: null,
          quickChatOpen: false,
        },
        { replace: alreadyOpen }
      );
    },
    [closeActiveOverlay, pushNavState]
  );

  const handleFilterChange = useCallback(
    (filter: FilterCategory) => {
      pushNavState({ section: 'products', filter });
    },
    [pushNavState]
  );

  const handleAddToCart = useCallback(
    (productId: string, qtyToAdd = 1) => {
      const target = productMap[productId];
      if (!target || target.available === false) return;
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
      if (addedTimerRef.current !== null) {
        window.clearTimeout(addedTimerRef.current);
      }
      addedTimerRef.current = window.setTimeout(() => {
        setJustAddedId((curr) => (curr === productId ? null : curr));
      }, 1200);

      pushNavState({
        cartOpen: true,
        productId: null,
        galleryIndex: null,
        quickChatOpen: false,
      });
    },
    [productMap, pushNavState]
  );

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

  if (isAdminOpen) {
    if (!authReady) {
      return (
        <div className="min-h-screen bg-light-surface text-light-on-surface flex items-center justify-center p-6">
          <div className="flex items-center gap-3 font-body text-body-md text-light-on-surface-variant">
            <Loader2 className="w-5 h-5 animate-spin text-light-primary" aria-hidden="true" />
            <span>Verifying access…</span>
          </div>
        </div>
      );
    }

    if (!isAuthorizedAdmin) {
      return <AdminGate onBackToSite={handleCloseAdmin} />;
    }

    return <AdminDashboard onBackToSite={handleCloseAdmin} />;
  }

  const selectedProduct = selectedProductId
    ? productMap[selectedProductId] ?? null
    : null;

  const quickChatContext: QuickChatContext = selectedProduct
    ? { kind: 'product', product: selectedProduct }
    : isCartOpen && cart.length > 0
      ? { kind: 'cart', items: cart }
      : { kind: 'general' };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header
        cartCount={totalItems}
        onOpenCart={handleOpenCart}
        onNavigateSection={handleNavigateSection}
      />

      <main className="flex-1">
        <HeroSection
          onAddToCart={(id) => handleAddToCart(id, 1)}
          onSelectProduct={handleSelectProduct}
          onNavigateSection={handleNavigateSection}
        />

        <GallerySection
          onSelectGalleryIndex={handleGalleryIndexChange}
          onAddToCart={(id) => handleAddToCart(id, 1)}
        />

        <ProductsSection
          activeFilter={activeFilter}
          onFilterChange={handleFilterChange}
          onAddToCart={(id) => handleAddToCart(id, 1)}
          onSelectProduct={handleSelectProduct}
          justAddedId={justAddedId}
        />

        <AboutServicesSection />

        <ContactSection />
      </main>

      <Footer onOpenAdmin={handleOpenAdmin} />

      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        onClose={handleCloseCart}
        onOpenQuickChat={handleOpenQuickChat}
        onBrowseCollection={() => handleNavigateSection('products')}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        isTopOverlay={!isQuickChatOpen}
      />

      <ProductModal
        product={selectedProduct}
        onClose={() => handleSelectProduct(null)}
        onAddToCart={handleAddToCart}
        onOpenQuickChat={handleOpenQuickChat}
        isTopOverlay={!isQuickChatOpen}
      />

      <GalleryLightbox
        activeIndex={galleryIndex}
        onChangeIndex={handleGalleryIndexChange}
        onAddToCart={(id) => handleAddToCart(id, 1)}
      />

      <QuickChatModal
        isOpen={isQuickChatOpen}
        context={quickChatContext}
        onClose={handleCloseQuickChat}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SiteDataProvider>
          <AppShell />
        </SiteDataProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
