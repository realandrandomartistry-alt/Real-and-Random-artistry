import { useSiteData } from '../contexts/SiteDataContext';

interface FooterProps {
  onOpenAdmin?: () => void;
}

export function Footer({ onOpenAdmin }: FooterProps) {
  const { contactContent } = useSiteData();

  return (
    <footer className="border-t border-light-outline-variant bg-light-surface-container-low">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="font-body text-body-md text-light-on-surface-variant text-center sm:text-left">
          {contactContent.name} — {contactContent.tagline}
        </p>
        <div className="flex items-center gap-3 flex-wrap justify-center sm:justify-end">
          <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            Jabalpur · {contactContent.serviceArea} · {contactContent.phoneShort}
          </p>
          <span aria-hidden="true" className="text-light-outline-variant text-xs">
            ·
          </span>
          <a
            href="#admin"
            onClick={(e) => {
              if (onOpenAdmin) {
                e.preventDefault();
                onOpenAdmin();
              }
            }}
            className="font-label text-[11px] text-light-outline hover:text-light-primary transition-colors whitespace-nowrap"
          >
            Admin
          </a>
        </div>
      </div>
    </footer>
  );
}
