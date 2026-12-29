import { useState } from 'react';
import { Check, Copy, MessageCircle } from 'lucide-react';
import { STUDIO_INFO, buildWhatsAppUrl } from '../data/catalog';

export function ContactSection() {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const enquiryUrl = buildWhatsAppUrl(
    'Hi Real and Random, I have an enquiry about your handmade products.'
  );

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(STUDIO_INFO.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  return (
    <section id="contact">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-6 flex flex-col gap-4 sm:gap-5">
          <p className="font-label text-label-sm text-light-tertiary">
            Contact &amp; Orders
          </p>
          <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
            Commission a piece or order directly.
          </h2>
          <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
            Have a special occasion in mind? Reach out on WhatsApp for custom
            greeting cards, bulk bookmarks, or original paintings. We are open
            24 hours for online enquiries.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <a
              href={enquiryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-whatsapp text-on-whatsapp font-label text-label-lg hover:opacity-90 transition-opacity whitespace-nowrap min-h-[44px]"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Chat on WhatsApp ({STUDIO_INFO.phoneShort})</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-6 rounded border border-light-outline-variant bg-light-surface-container-lowest p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Studio Address
            </span>
            <p className="font-body text-body-md text-light-on-surface">
              {STUDIO_INFO.address}
            </p>
            <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              Service Area: {STUDIO_INFO.serviceArea}
            </p>
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Phone &amp; WhatsApp
            </span>
            <a
              href={`tel:${STUDIO_INFO.phoneRaw}`}
              className="font-mono text-mono-md text-light-on-surface tabular-nums hover:text-light-primary transition-colors w-fit"
            >
              {STUDIO_INFO.phoneDisplay}
            </a>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {STUDIO_INFO.hours}
            </p>
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Email Enquiries
            </span>
            <div className="flex items-start gap-2">
              <a
                href={`mailto:${STUDIO_INFO.email}`}
                className="font-body text-body-md text-light-on-surface break-all hover:text-light-primary transition-colors"
              >
                {STUDIO_INFO.email}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="Copy email address"
                title={copiedEmail ? 'Copied' : 'Copy email'}
                className="shrink-0 mt-0.5 p-1 rounded text-light-on-surface-variant hover:text-light-primary hover:bg-light-surface-container-low transition-colors cursor-pointer"
              >
                {copiedEmail ? (
                  <Check className="w-3.5 h-3.5 text-whatsapp" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
            {copiedEmail && (
              <span className="font-label text-label-sm text-whatsapp">
                Email copied
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Instagram
            </span>
            <a
              href={STUDIO_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-body text-body-md text-light-on-surface hover:text-light-primary transition-colors w-fit"
            >
              {STUDIO_INFO.instagramHandle}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
