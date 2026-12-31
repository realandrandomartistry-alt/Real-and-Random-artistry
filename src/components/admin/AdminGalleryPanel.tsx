import { FormEvent, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { GalleryItem } from '../../data/catalog';
import { useSiteData } from '../../contexts/SiteDataContext';
import { formatAdminErrorMessage } from '../../lib/firebase';
import { slugifyId } from '../../lib/validation';
import { StudioImage } from '../StudioImage';
import { AdminImageField } from './AdminImageField';
import { ConfirmModal } from './ConfirmModal';

interface AdminGalleryPanelProps {
  onNotify: (type: 'success' | 'error', message: string) => void;
}

const TINT_PRESETS = [
  { label: 'Warm Sand', hex: '#EFE6DA', glow: 'rgba(194, 125, 56, 0.28)' },
  { label: 'Botanical Sage', hex: '#E6EFE0', glow: 'rgba(112, 162, 82, 0.26)' },
  { label: 'Soft Rose', hex: '#F2E0DE', glow: 'rgba(186, 56, 52, 0.25)' },
  { label: 'Mist Blue', hex: '#E2EBE7', glow: 'rgba(72, 118, 138, 0.25)' },
  { label: 'Lavender Haze', hex: '#EAE4EC', glow: 'rgba(142, 108, 152, 0.24)' },
];

const EMPTY_GALLERY: GalleryItem = {
  id: '',
  productId: '',
  title: '',
  caption: '',
  image: '',
  alt: '',
  tintColor: '#EFE6DA',
  accentGlow: 'rgba(194, 125, 56, 0.28)',
  visible: true,
  featured: false,
  sortOrder: 0,
};

export function AdminGalleryPanel({ onNotify }: AdminGalleryPanelProps) {
  const {
    allGalleryItems,
    products,
    saveGalleryItem,
    deleteGalleryItem,
    swapGalleryOrder,
  } = useSiteData();

  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<GalleryItem>(EMPTY_GALLERY);
  const [saving, setSaving] = useState(false);
  const [reorderingId, setReorderingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GalleryItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openCreate = () => {
    setIsCreating(true);
    setEditingId(null);
    setForm({ ...EMPTY_GALLERY, sortOrder: allGalleryItems.length });
  };

  const openEdit = (item: GalleryItem) => {
    setIsCreating(false);
    setEditingId(item.id);
    setForm({
      ...item,
      visible: item.visible !== false,
      featured: Boolean(item.featured),
      sortOrder: item.sortOrder ?? 0,
    });
  };

  const closeEditor = () => {
    setIsCreating(false);
    setEditingId(null);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const id = isCreating ? slugifyId(form.id || form.title, 'gal') : form.id;
      await saveGalleryItem({ ...form, id }, isCreating);
      onNotify(
        'success',
        isCreating ? `Added gallery image "${form.title}".` : `Updated "${form.title}".`
      );
      closeEditor();
    } catch (err) {
      onNotify('error', formatAdminErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleVisible = async (item: GalleryItem) => {
    try {
      await saveGalleryItem({ ...item, visible: item.visible === false }, false);
      onNotify(
        'success',
        `"${item.title}" is now ${item.visible === false ? 'visible' : 'hidden'} on the public website.`
      );
    } catch (err) {
      onNotify('error', formatAdminErrorMessage(err));
    }
  };

  const handleMove = async (index: number, delta: -1 | 1) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= allGalleryItems.length) return;
    const itemA = allGalleryItems[index];
    const itemB = allGalleryItems[targetIdx];
    setReorderingId(itemA.id);
    try {
      await swapGalleryOrder(itemA.id, itemB.id);
      onNotify('success', `Moved "${itemA.title}" ${delta === -1 ? 'up' : 'down'}.`);
    } catch (err) {
      onNotify('error', formatAdminErrorMessage(err));
    } finally {
      setReorderingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteGalleryItem(deleteTarget);
      onNotify('success', `Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
    } catch (err) {
      onNotify('error', formatAdminErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Gallery
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Upload images, reorder carousel slides, and control public visibility.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer min-h-[42px]"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Image</span>
        </button>
      </div>

      {(isCreating || editingId) && (
        <form
          onSubmit={handleSave}
          className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 sm:p-6 flex flex-col gap-5"
        >
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
            <h3 className="font-headline text-title-lg text-light-on-surface">
              {isCreating ? 'New Gallery Image' : `Edit ${form.title}`}
            </h3>
            <button
              type="button"
              onClick={closeEditor}
              aria-label="Close gallery editor"
              className="p-1.5 rounded border border-light-outline-variant hover:bg-light-surface-container-low cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <AdminImageField
            label="Gallery Photo"
            value={form.image}
            onChange={(url) => setForm((prev) => ({ ...prev, image: url }))}
            folder="gallery"
            onNotify={onNotify}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface">Title *</span>
              <input
                type="text"
                required
                maxLength={120}
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md focus:border-light-primary outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface">Caption / Description</span>
              <input
                type="text"
                maxLength={240}
                value={form.caption}
                onChange={(e) => setForm((prev) => ({ ...prev, caption: e.target.value }))}
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md focus:border-light-primary outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface">Linked Product (Optional)</span>
              <select
                value={form.productId}
                onChange={(e) => setForm((prev) => ({ ...prev, productId: e.target.value }))}
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md focus:border-light-primary outline-none"
              >
                <option value="">None</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface">Alt Text</span>
              <input
                type="text"
                maxLength={240}
                value={form.alt}
                onChange={(e) => setForm((prev) => ({ ...prev, alt: e.target.value }))}
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md focus:border-light-primary outline-none"
              />
            </label>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-sm text-light-on-surface">
              Slide Backdrop Tint
            </span>
            <div className="flex flex-wrap gap-2">
              {TINT_PRESETS.map((preset) => (
                <button
                  key={preset.hex}
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      tintColor: preset.hex,
                      accentGlow: preset.glow,
                    }))
                  }
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded border font-label text-label-sm cursor-pointer ${
                    form.tintColor.toLowerCase() === preset.hex.toLowerCase()
                      ? 'border-light-primary text-light-primary'
                      : 'border-light-outline-variant text-light-on-surface-variant'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-sm border border-black/15"
                    style={{ backgroundColor: preset.hex }}
                  />
                  <span>{preset.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 cursor-pointer font-label text-label-lg text-light-on-surface">
              <input
                type="checkbox"
                checked={form.visible !== false}
                onChange={(e) => setForm((prev) => ({ ...prev, visible: e.target.checked }))}
                className="w-4 h-4 accent-light-primary"
              />
              <span>Visible on public website</span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer font-label text-label-lg text-light-on-surface">
              <input
                type="checkbox"
                checked={Boolean(form.featured)}
                onChange={(e) => setForm((prev) => ({ ...prev, featured: e.target.checked }))}
                className="w-4 h-4 accent-light-primary"
              />
              <span>Featured in gallery</span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
            <button
              type="button"
              onClick={closeEditor}
              disabled={saving}
              className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Check className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{isCreating ? 'Add to Gallery' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {allGalleryItems.map((item, idx) => {
          const isVisible = item.visible !== false;
          const isBusy = reorderingId === item.id;
          return (
            <div
              key={item.id}
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-3.5 flex items-center gap-3.5"
            >
              <div className="w-16 h-20 shrink-0 rounded-sm overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
                <StudioImage
                  src={item.image}
                  alt={item.alt}
                  allowRetryButton={false}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-mono text-mono-sm text-light-outline tabular-nums">
                  Slide {idx + 1} · {isVisible ? 'Public' : 'Hidden'}
                  {item.featured ? ' · Featured' : ''}
                </p>
                <h3 className="font-title text-body-md font-semibold text-light-on-surface truncate">
                  {item.title}
                </h3>
                <p className="font-body text-label-sm text-light-on-surface-variant truncate">
                  {item.caption}
                </p>
              </div>

              <div className="flex flex-col gap-1 shrink-0">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0 || isBusy}
                    onClick={() => void handleMove(idx, -1)}
                    aria-label={`Move ${item.title} earlier`}
                    className="p-1.5 rounded border border-light-outline-variant hover:bg-light-surface-container-low disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === allGalleryItems.length - 1 || isBusy}
                    onClick={() => void handleMove(idx, 1)}
                    aria-label={`Move ${item.title} later`}
                    className="p-1.5 rounded border border-light-outline-variant hover:bg-light-surface-container-low disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => void handleToggleVisible(item)}
                    aria-label={isVisible ? `Hide ${item.title}` : `Show ${item.title}`}
                    title={isVisible ? 'Hide from website' : 'Show on website'}
                    className="p-1.5 rounded border border-light-outline-variant hover:bg-light-surface-container-low cursor-pointer"
                  >
                    {isVisible ? (
                      <Eye className="w-3.5 h-3.5 text-whatsapp" aria-hidden="true" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5 text-light-outline" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    aria-label={`Edit ${item.title}`}
                    className="p-1.5 rounded border border-light-outline-variant hover:bg-light-surface-container-low cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    aria-label={`Delete ${item.title}`}
                    className="p-1.5 rounded border border-light-outline-variant text-light-error hover:bg-light-error-container/40 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete gallery image?"
        description={
          deleteTarget
            ? `Are you sure you want to permanently remove "${deleteTarget.title}" from the gallery?`
            : ''
        }
        busy={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
