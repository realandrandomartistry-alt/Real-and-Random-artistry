import { Bookmark, Gift, Mail, Palette, Sparkles } from 'lucide-react';
import { useSiteData } from '../contexts/SiteDataContext';
import { StudioImage } from './StudioImage';

const ICON_MAP = {
  mail: Mail,
  bookmark: Bookmark,
  palette: Palette,
  gift: Gift,
  sparkles: Sparkles,
} as const;

export function AboutServicesSection() {
  const { aboutContent, services } = useSiteData();

  return (
    <section id="about" className="border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <div className="lg:col-span-5 flex flex-col gap-4">
          <p className="font-label text-label-sm text-light-tertiary">
            {aboutContent.kicker}
          </p>
          <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
            {aboutContent.heading}
          </h2>
          <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
            {aboutContent.description}
          </p>
          {aboutContent.image && (
            <div className="mt-2 rounded border border-light-outline-variant overflow-hidden aspect-[4/3] bg-light-surface-container-low">
              <StudioImage
                src={aboutContent.image}
                alt={aboutContent.imageAlt || aboutContent.heading}
                fallbackLabel={aboutContent.heading}
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>

        <div
          id="services"
          className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 items-stretch scroll-mt-24"
        >
          {services.map((service) => {
            const Icon = ICON_MAP[service.icon] ?? Palette;
            return (
              <article
                key={service.id}
                className="h-full rounded border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col gap-3"
              >
                {service.image ? (
                  <div className="aspect-[16/9] w-full rounded overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
                    <StudioImage
                      src={service.image}
                      alt={service.title}
                      fallbackLabel={service.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <Icon
                    className="w-6 h-6 text-light-primary shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                )}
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
