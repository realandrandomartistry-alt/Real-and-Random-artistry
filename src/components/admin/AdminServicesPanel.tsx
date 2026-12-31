import { FormEvent, useState } from 'react';
import {
  Bookmark,
  Check,
  Gift,
  Loader2,
  Mail,
  Palette,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { ServiceIcon, ServiceItem } from '../../data/catalog';
import { useSiteData } from '../../contexts/SiteDataContext';
import { formatAdminErrorMessage } from '../../lib/firebase';
import { slugifyId } from '../../lib/validation';
import { StudioImage } from '../StudioImage';
import { AdminImageField } from './AdminImageField';
import { ConfirmModal } from './ConfirmModal';

interface AdminServicesPanelProps {
  onNotify: (type: 'success' | 'error', message: string) => void;
}

const ICON_OPTIONS: { value: ServiceIcon; label: string; Icon: typeof Mail }[] = [
  { value: 'mail', label: 'Card / Mail', Icon: Mail },
  { value: 'bookmark', label: 'Bookmark', Icon: Bookmark },
  { value: 'palette', label: 'Painting', Icon: Palette },
  { value: 'gift', label: 'Gift Set', Icon: Gift },
  { value: 'sparkles', label: 'Custom', Icon: Sparkles },
];

const EMPTY_SERVICE: ServiceItem = {
  id: '',
  icon: 'palette',
  title: '',
  description: '',
  image: '',
  sortOrder: 0,
};

export function AdminServicesPanel({ onNotify }: AdminServicesPanelProps) {
  const { services, saveServiceItem, deleteServiceItem } = useSiteData();
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ServiceItem>(EMPTY_SERVICE);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ServiceItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openCreate = () => {
    setIsCreating(true);
    setEditingId(null);
    setForm({ ...EMPTY_SERVICE, sortOrder: services.length });
  };

  const openEdit = (service: ServiceItem) => {
    setIsCreating(false);
    setEditingId(service.id);
    setForm({ ...service, image: service.image ?? '', sortOrder: service.sortOrder ?? 0 });
  };

  const closeEditor = () => {
    setIsCreating(false);
    setEditingId(null);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const id = isCreating ? slugifyId(form.id || form.title, 'service') : form.id;
      await saveServiceItem({ ...form, id }, isCreating);
      onNotify(
        'success',
        isCreating ? `Added service "${form.title}".` : `Updated "${form.title}".`
      );
      closeEditor();
    } catch (err) {
      onNotify('error', formatAdminErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteServiceItem(deleteTarget);
      onNotify('success', `Deleted service "${deleteTarget.title}".`);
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
            Services
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Manage the creative services displayed next to About Us.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer min-h-[42px]"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Service</span>
        </button>
      </div>

      {(isCreating || editingId) && (
        <form
          onSubmit={handleSave}
          className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 sm:p-6 flex flex-col gap-5"
        >
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
            <h3 className="font-headline text-title-lg text-light-on-surface">
              {isCreating ? 'New Service' : `Edit ${form.title}`}
            </h3>
            <button
              type="button"
              onClick={closeEditor}
              aria-label="Close service editor"
              className="p-1.5 rounded border border-light-outline-variant hover:bg-light-surface-container-low cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface">Service Title *</span>
              <input
                type="text"
                required
                maxLength={80}
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md focus:border-light-primary outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface">Icon</span>
              <select
                value={form.icon}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, icon: e.target.value as ServiceIcon }))
                }
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md focus:border-light-primary outline-none"
              >
                {ICON_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">Description</span>
            <textarea
              rows={3}
              maxLength={600}
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md focus:border-light-primary outline-none resize-y"
            />
          </label>

          <AdminImageField
            label="Optional Service Image"
            value={form.image ?? ''}
            onChange={(url) => setForm((prev) => ({ ...prev, image: url }))}
            folder="services"
            required={false}
            aspectClass="aspect-[4/3] max-w-[200px]"
            onNotify={onNotify}
          />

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
              <span>{isCreating ? 'Add Service' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {services.map((service) => {
          const IconComp =
            ICON_OPTIONS.find((opt) => opt.value === service.icon)?.Icon ?? Palette;
          return (
            <div
              key={service.id}
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex flex-col gap-3">
                {service.image ? (
                  <div className="aspect-[16/9] w-full rounded overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
                    <StudioImage
                      src={service.image}
                      alt={service.title}
                      allowRetryButton={false}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <IconComp className="w-6 h-6 text-light-primary" strokeWidth={1.75} aria-hidden="true" />
                )}
                <h3 className="font-title text-title-md text-light-on-surface">
                  {service.title}
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {service.description}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => openEdit(service)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container-low cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(service)}
                  aria-label={`Delete ${service.title}`}
                  className="p-2 rounded border border-light-outline-variant text-light-error hover:bg-light-error-container/40 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete service?"
        description={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}"?`
            : ''
        }
        busy={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
