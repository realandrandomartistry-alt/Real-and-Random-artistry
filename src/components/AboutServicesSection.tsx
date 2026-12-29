import { Bookmark, Mail, Palette } from 'lucide-react';
import { SERVICES } from '../data/catalog';

const ICON_MAP = {
  mail: Mail,
  bookmark: Bookmark,
  palette: Palette,
} as const;

export function AboutServicesSection() {
  return (
    <section id="about" className="border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <div className="lg:col-span-5 flex flex-col gap-4">
          <p className="font-label text-label-sm text-light-tertiary">
            About Us
          </p>
          <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
            A quiet studio in Jabalpur, crafted by hand.
          </h2>
          <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
            Real and Random began with a simple love for paper, pigments, and
            personal keepsakes. From our home studio at H.I.G.-D-19, we create
            one-of-a-kind greeting cards, bookmarks, and paintings meant to be
            held, gifted, and treasured.
          </p>
        </div>

        <div
          id="services"
          className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 items-stretch scroll-mt-24"
        >
          {SERVICES.map((service) => {
            const Icon = ICON_MAP[service.icon];
            return (
              <article
                key={service.id}
                className="h-full rounded border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col gap-3"
              >
                <Icon
                  className="w-6 h-6 text-light-primary shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <h3 className="font-title text-title-md text-light-on-surface">
                  {service.title}
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  {service.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
