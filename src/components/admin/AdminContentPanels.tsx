import { FormEvent, useEffect, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { useSiteData } from '../../contexts/SiteDataContext';
import { formatAdminErrorMessage } from '../../lib/firebase';
import { AdminImageField } from './AdminImageField';

interface PanelProps {
  onNotify: (type: 'success' | 'error', message: string) => void;
}

export function AdminAboutPanel({ onNotify }: PanelProps) {
  const { aboutContent, saveAboutContent } = useSiteData();
  const [form, setForm] = useState(aboutContent);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(aboutContent);
  }, [aboutContent]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveAboutContent(form);
      onNotify('success', 'About Us section updated.');
    } catch (err) {
      onNotify('error', formatAdminErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 max-w-3xl">
      <div>
        <h2 className="font-headline text-headline-md text-light-on-surface">
          About Us
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Update the studio story heading, description, and optional photo.
        </p>
      </div>

      <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 sm:p-6 flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-light-on-surface">Section Label</span>
          <input
            type="text"
            maxLength={80}
            value={form.kicker}
            onChange={(e) => setForm((prev) => ({ ...prev, kicker: e.target.value }))}
            className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-md focus:border-light-primary outline-none"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-light-on-surface">Heading *</span>
          <input
            type="text"
            required
            maxLength={160}
            value={form.heading}
            onChange={(e) => setForm((prev) => ({ ...prev, heading: e.target.value }))}
            className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-md focus:border-light-primary outline-none"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-light-on-surface">Story Description</span>
          <textarea
            rows={5}
            maxLength={1500}
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-md focus:border-light-primary outline-none resize-y"
          />
        </label>

        <AdminImageField
          label="Optional Studio Image"
          value={form.image}
          onChange={(url) => setForm((prev) => ({ ...prev, image: url }))}
          folder="about"
          required={false}
          aspectClass="aspect-[4/3] max-w-[220px]"
          onNotify={onNotify}
        />

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-light-on-surface">Image Alt Text</span>
          <input
            type="text"
            maxLength={240}
            value={form.imageAlt}
            onChange={(e) => setForm((prev) => ({ ...prev, imageAlt: e.target.value }))}
            className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-md focus:border-light-primary outline-none"
          />
        </label>

        <div className="pt-3 border-t border-light-outline-variant flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Check className="w-4 h-4" aria-hidden="true" />
            )}
            <span>Save About Us</span>
          </button>
        </div>
      </div>
    </form>
  );
}

export function AdminAppearancePanel({ onNotify }: PanelProps) {
  const { homeContent, products, saveHomeContent } = useSiteData();
  const [form, setForm] = useState(homeContent);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(homeContent);
  }, [homeContent]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveHomeContent(form);
      onNotify('success', 'Homepage banner & content updated.');
    } catch (err) {
      onNotify('error', formatAdminErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 max-w-3xl">
      <div>
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Homepage &amp; Banners
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Control the top banner, hero copy, featured product, and section headings without altering the site layout.
        </p>
      </div>

      <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 sm:p-6 flex flex-col gap-5">
        <AdminImageField
          label="Top Studio Banner"
          value={form.bannerUrl}
          onChange={(url) => setForm((prev) => ({ ...prev, bannerUrl: url }))}
          folder="banners"
          aspectClass="aspect-[8/3] max-w-[320px]"
          onNotify={onNotify}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">Banner Alt Text</span>
            <input
              type="text"
              maxLength={240}
              value={form.bannerAlt}
              onChange={(e) => setForm((prev) => ({ ...prev, bannerAlt: e.target.value }))}
              className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-md focus:border-light-primary outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">Hero Location Line</span>
            <input
              type="text"
              maxLength={120}
              value={form.locationShort}
              onChange={(e) => setForm((prev) => ({ ...prev, locationShort: e.target.value }))}
              className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-md focus:border-light-primary outline-none"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-light-on-surface">Hero Heading *</span>
          <input
            type="text"
            required
            maxLength={160}
            value={form.heroHeading}
            onChange={(e) => setForm((prev) => ({ ...prev, heroHeading: e.target.value }))}
            className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-md focus:border-light-primary outline-none"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-light-on-surface">Hero Description</span>
          <textarea
            rows={3}
            maxLength={800}
            value={form.heroDescription}
            onChange={(e) => setForm((prev) => ({ ...prev, heroDescription: e.target.value }))}
            className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-md focus:border-light-primary outline-none resize-y"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-light-on-surface">Featured Hero Product</span>
          <select
            value={form.featuredProductId}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, featuredProductId: e.target.value }))
            }
            className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-md focus:border-light-primary outline-none"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-light-outline-variant">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">Products Kicker</span>
            <input
              type="text"
              maxLength={80}
              value={form.productsKicker}
              onChange={(e) => setForm((prev) => ({ ...prev, productsKicker: e.target.value }))}
              className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-md focus:border-light-primary outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">Products Heading</span>
            <input
              type="text"
              maxLength={120}
              value={form.productsHeading}
              onChange={(e) => setForm((prev) => ({ ...prev, productsHeading: e.target.value }))}
              className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-md focus:border-light-primary outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">Gallery Kicker</span>
            <input
              type="text"
              maxLength={80}
              value={form.galleryKicker}
              onChange={(e) => setForm((prev) => ({ ...prev, galleryKicker: e.target.value }))}
              className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-md focus:border-light-primary outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">Gallery Heading</span>
            <input
              type="text"
              maxLength={120}
              value={form.galleryHeading}
              onChange={(e) => setForm((prev) => ({ ...prev, galleryHeading: e.target.value }))}
              className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-md focus:border-light-primary outline-none"
            />
          </label>
        </div>

        <div className="pt-3 border-t border-light-outline-variant flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Check className="w-4 h-4" aria-hidden="true" />
            )}
            <span>Save Homepage</span>
          </button>
        </div>
      </div>
    </form>
  );
}

export function AdminContactPanel({ onNotify }: PanelProps) {
  const { contactContent, saveContactContent } = useSiteData();
  const [form, setForm] = useState(contactContent);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(contactContent);
  }, [contactContent]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveContactContent(form);
      onNotify('success', 'Contact & business information updated.');
    } catch (err) {
      onNotify('error', formatAdminErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 max-w-3xl">
      <div>
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Contact Information
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Update business details, WhatsApp number, email address, and social links used across the website.
        </p>
      </div>

      <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 sm:p-6 flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">Business Name *</span>
            <input
              type="text"
              required
              maxLength={80}
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-md focus:border-light-primary outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">Tagline</span>
            <input
              type="text"
              maxLength={160}
              value={form.tagline}
              onChange={(e) => setForm((prev) => ({ ...prev, tagline: e.target.value }))}
              className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-md focus:border-light-primary outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">Studio Address</span>
            <input
              type="text"
              maxLength={200}
              value={form.address}
              onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
              className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-md focus:border-light-primary outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">Service Area / Pincode</span>
            <input
              type="text"
              maxLength={60}
              value={form.serviceArea}
              onChange={(e) => setForm((prev) => ({ ...prev, serviceArea: e.target.value }))}
              className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-md focus:border-light-primary outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">Phone Display</span>
            <input
              type="text"
              maxLength={40}
              value={form.phoneDisplay}
              onChange={(e) => setForm((prev) => ({ ...prev, phoneDisplay: e.target.value }))}
              className="px-3 py-2 rounded border border-light-outline-variant font-mono text-mono-md focus:border-light-primary outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">WhatsApp Digits (with country code) *</span>
            <input
              type="text"
              required
              maxLength={20}
              value={form.phoneRaw}
              onChange={(e) => setForm((prev) => ({ ...prev, phoneRaw: e.target.value }))}
              className="px-3 py-2 rounded border border-light-outline-variant font-mono text-mono-md focus:border-light-primary outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">Phone Short Label</span>
            <input
              type="text"
              maxLength={20}
              value={form.phoneShort}
              onChange={(e) => setForm((prev) => ({ ...prev, phoneShort: e.target.value }))}
              className="px-3 py-2 rounded border border-light-outline-variant font-mono text-mono-md focus:border-light-primary outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">Business Hours</span>
            <input
              type="text"
              maxLength={80}
              value={form.hours}
              onChange={(e) => setForm((prev) => ({ ...prev, hours: e.target.value }))}
              className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-md focus:border-light-primary outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="font-label text-label-sm text-light-on-surface">Public Email Address</span>
            <input
              type="email"
              maxLength={160}
              value={form.email}
              onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
              className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-md focus:border-light-primary outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">Instagram Handle</span>
            <input
              type="text"
              maxLength={80}
              value={form.instagramHandle}
              onChange={(e) => setForm((prev) => ({ ...prev, instagramHandle: e.target.value }))}
              className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-md focus:border-light-primary outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">Instagram URL (https://) *</span>
            <input
              type="url"
              required
              maxLength={300}
              value={form.instagramUrl}
              onChange={(e) => setForm((prev) => ({ ...prev, instagramUrl: e.target.value }))}
              className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-md focus:border-light-primary outline-none"
            />
          </label>
        </div>

        <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">Contact Section Label</span>
            <input
              type="text"
              maxLength={80}
              value={form.contactKicker}
              onChange={(e) => setForm((prev) => ({ ...prev, contactKicker: e.target.value }))}
              className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-md focus:border-light-primary outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">Contact Heading</span>
            <input
              type="text"
              maxLength={160}
              value={form.contactHeading}
              onChange={(e) => setForm((prev) => ({ ...prev, contactHeading: e.target.value }))}
              className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-md focus:border-light-primary outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">Contact Description</span>
            <textarea
              rows={3}
              maxLength={800}
              value={form.contactDescription}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, contactDescription: e.target.value }))
              }
              className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-md focus:border-light-primary outline-none resize-y"
            />
          </label>
        </div>

        <div className="pt-3 border-t border-light-outline-variant flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Check className="w-4 h-4" aria-hidden="true" />
            )}
            <span>Save Contact Info</span>
          </button>
        </div>
      </div>
    </form>
  );
}
