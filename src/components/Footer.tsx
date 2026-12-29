import { STUDIO_INFO } from '../data/catalog';

export function Footer() {
  return (
    <footer className="border-t border-light-outline-variant bg-light-surface-container-low">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="font-body text-body-md text-light-on-surface-variant text-center sm:text-left">
          {STUDIO_INFO.name} — {STUDIO_INFO.tagline}
        </p>
        <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
          Jabalpur · {STUDIO_INFO.serviceArea} · {STUDIO_INFO.phoneShort}
        </p>
      </div>
    </footer>
  );
}
