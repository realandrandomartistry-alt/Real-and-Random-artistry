import { useEffect, useState } from 'react';
import { Menu, MessageCircle, ShoppingBag, X } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/catalog';
import { useSiteData } from '../contexts/SiteDataContext';

const NAV_LINKS = [
  { href: '#home', id: 'home', label: 'Home' },
  { href: '#products', id: 'products', label: 'Products' },
  { href: '#gallery', id: 'gallery', label: 'Gallery' },
  { href: '#about', id: 'about', label: 'About Us' },
  { href: '#services', id: 'services', label: 'Services' },
  { href: '#contact', id: 'contact', label: 'Contact' },
] as const;

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
  onNavigateSection?: (sectionId: string) => void;
}

export function Header({
  cartCount,
  onOpenCart,
  onNavigateSection,
}: HeaderProps) {
  const { contactContent } = useSiteData();
  const [activeSection, setActiveSection] = useState<string>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const sectionIds = NAV_LINKS.map((link) => link.id);
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 120;
      let current = 'home';
      let currentTop = -Infinity;

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY;
          if (scrollPosition >= top && top >= currentTop) {
            currentTop = top;
            current = id;
          }
        }
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const whatsappHref = buildWhatsAppUrl(
    `Hi ${contactContent.name}, I would like to enquire about a handmade piece.`,
    contactContent.phoneRaw
  );

  return (
    <header className="sticky top-0 z-30 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-4 lg:gap-8">
        {/* Brand Logo & Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            if (onNavigateSection) {
              e.preventDefault();
              onNavigateSection('home');
            }
          }}
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 hover:opacity-85 transition-opacity"
        >
          <img
            src="/apple-touch-icon.png"
            alt="Real and Random logo"
            width={40}
            height={40}
            loading="eager"
            decoding="async"
            draggable={false}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-contain shrink-0"
          />
          <span className="font-headline text-xl sm:text-headline-md text-light-primary">
            {contactContent.name}
          </span>
        </a>

        {/* Primary Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => {
                  if (onNavigateSection) {
                    e.preventDefault();
                    onNavigateSection(link.id);
                  }
                }}
                className={`font-label text-label-lg pb-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-light-primary border-light-primary'
                    : 'text-light-on-surface-variant border-transparent hover:text-light-on-surface hover:border-light-outline-variant'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center justify-center gap-2 px-3.5 md:px-4 py-2 rounded bg-whatsapp text-on-whatsapp font-label text-label-lg hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping cart with ${cartCount} item${cartCount === 1 ? '' : 's'}`}
            className="inline-flex items-center justify-center gap-2 px-3.5 md:px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Cart</span>
            <span className="font-mono text-mono-sm px-2 py-0.5 rounded bg-light-primary text-light-on-primary tabular-nums leading-none">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low transition-colors shrink-0 cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-light-outline-variant bg-light-surface-container-lowest animate-fade-in">
          <nav
            aria-label="Mobile navigation"
            className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col gap-1"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={(e) => {
                    setMobileMenuOpen(false);
                    if (onNavigateSection) {
                      e.preventDefault();
                      onNavigateSection(link.id);
                    }
                  }}
                  className={`px-3 py-2.5 rounded font-label text-label-lg transition-colors ${
                    isActive
                      ? 'bg-light-surface-container text-light-primary'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-2 sm:hidden inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-whatsapp text-on-whatsapp font-label text-label-lg hover:opacity-90 transition-opacity"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Chat on WhatsApp</span>
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
