import { FormEvent, useMemo, useState } from 'react';
import {
  Check,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  Product,
  ProductCategory,
  formatINR,
} from '../../data/catalog';
import { useSiteData } from '../../contexts/SiteDataContext';
import { formatAdminErrorMessage } from '../../lib/firebase';
import { slugifyId } from '../../lib/validation';
import { StudioImage } from '../StudioImage';
import { AdminImageField } from './AdminImageField';
import { ConfirmModal } from './ConfirmModal';

interface AdminProductsPanelProps {
  onNotify: (type: 'success' | 'error', message: string) => void;
}

const EMPTY_FORM = {
  id: '',
  name: '',
  category: 'cards' as ProductCategory,
  price: 0,
  size: '15cm × 20cm',
  shortDescription: '',
  description: '',
  medium: 'Hand-painted watercolor & ink',
  paper: '300gsm textured cotton card stock',
  editionNote: 'Made to order · Includes matching envelope',
  image: '',
  alt: '',
  available: true,
  featured: false,
  sortOrder: 0,
};

export function AdminProductsPanel({ onNotify }: AdminProductsPanelProps) {
  const { products, saveProduct, deleteProduct } = useSiteData();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ProductCategory>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q)
      );
    });
  }, [products, search, categoryFilter]);

  const openCreate = () => {
    setIsCreating(true);
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sortOrder: products.length });
  };

  const openEdit = (product: Product) => {
    setIsCreating(false);
    setEditingId(product.id);
    setForm({
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      size: product.size,
      shortDescription: product.shortDescription,
      description: product.description,
      medium: product.medium,
      paper: product.paper,
      editionNote: product.editionNote,
      image: product.image,
      alt: product.alt,
      available: product.available !== false,
      featured: Boolean(product.featured),
      sortOrder: product.sortOrder ?? 0,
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
      const id = isCreating ? slugifyId(form.id || form.name, 'product') : form.id;
      await saveProduct(
        {
          ...form,
          id,
          price: Number(form.price),
          sortOrder: Number(form.sortOrder),
        },
        isCreating
      );
      onNotify(
        'success',
        isCreating ? `Added "${form.name}".` : `Saved changes to "${form.name}".`
      );
      closeEditor();
    } catch (err) {
      onNotify('error', formatAdminErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAvailable = async (product: Product) => {
    try {
      await saveProduct(
        {
          ...product,
          available: product.available === false,
        },
        false
      );
      onNotify(
        'success',
        `"${product.name}" marked ${product.available === false ? 'available' : 'unavailable'}.`
      );
    } catch (err) {
      onNotify('error', formatAdminErrorMessage(err));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteProduct(deleteTarget);
      onNotify('success', `Deleted "${deleteTarget.name}".`);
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
            Products
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Manage cards, bookmarks, gift sets, pricing, images, and availability.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer min-h-[42px]"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-light-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products…"
            className="w-full pl-9 pr-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface focus:border-light-primary outline-none min-h-[40px]"
          />
        </div>

        <div className="flex items-center gap-1 p-1 rounded border border-light-outline-variant bg-light-surface-container-low w-fit">
          {(['all', 'cards', 'bookmarks', 'sets'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-light-surface-container-lowest text-light-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {cat === 'all' ? 'All' : cat === 'cards' ? 'Cards' : cat === 'bookmarks' ? 'Bookmarks' : 'Sets'}
            </button>
          ))}
        </div>
      </div>

      {/* Create / Edit Form */}
      {(isCreating || editingId) && (
        <form
          onSubmit={handleSave}
          className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 sm:p-6 flex flex-col gap-5"
        >
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
            <h3 className="font-headline text-title-lg text-light-on-surface">
              {isCreating ? 'New Product' : `Edit ${form.name}`}
            </h3>
            <button
              type="button"
              onClick={closeEditor}
              aria-label="Close product editor"
              className="p-1.5 rounded border border-light-outline-variant hover:bg-light-surface-container-low cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <AdminImageField
            label="Product Image"
            value={form.image}
            onChange={(url) => setForm((prev) => ({ ...prev, image: url }))}
            folder="products"
            onNotify={onNotify}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface">Name *</span>
              <input
                type="text"
                required
                maxLength={120}
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md focus:border-light-primary outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface">Category *</span>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, category: e.target.value as ProductCategory }))
                }
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md focus:border-light-primary outline-none"
              >
                <option value="cards">Greeting Cards</option>
                <option value="bookmarks">Bookmarks</option>
                <option value="sets">Gift Sets</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface">Price (INR) *</span>
              <input
                type="number"
                required
                min={0}
                max={1000000}
                step={1}
                value={form.price}
                onChange={(e) => setForm((prev) => ({ ...prev, price: Number(e.target.value) }))}
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md tabular-nums focus:border-light-primary outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface">Dimensions / Size *</span>
              <input
                type="text"
                required
                maxLength={60}
                value={form.size}
                onChange={(e) => setForm((prev) => ({ ...prev, size: e.target.value }))}
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md focus:border-light-primary outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface">Medium</span>
              <input
                type="text"
                maxLength={160}
                value={form.medium}
                onChange={(e) => setForm((prev) => ({ ...prev, medium: e.target.value }))}
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md focus:border-light-primary outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface">Paper</span>
              <input
                type="text"
                maxLength={160}
                value={form.paper}
                onChange={(e) => setForm((prev) => ({ ...prev, paper: e.target.value }))}
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md focus:border-light-primary outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface">Short Description</span>
              <input
                type="text"
                maxLength={240}
                value={form.shortDescription}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, shortDescription: e.target.value }))
                }
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md focus:border-light-primary outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface">Studio / Edition Note</span>
              <input
                type="text"
                maxLength={200}
                value={form.editionNote}
                onChange={(e) => setForm((prev) => ({ ...prev, editionNote: e.target.value }))}
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md focus:border-light-primary outline-none"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">Full Description</span>
            <textarea
              rows={3}
              maxLength={2000}
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md focus:border-light-primary outline-none resize-y"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface">Image Alt Text</span>
              <input
                type="text"
                maxLength={240}
                value={form.alt}
                onChange={(e) => setForm((prev) => ({ ...prev, alt: e.target.value }))}
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md focus:border-light-primary outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface">Sort Order</span>
              <input
                type="number"
                min={0}
                max={10000}
                value={form.sortOrder}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, sortOrder: Number(e.target.value) }))
                }
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md tabular-nums focus:border-light-primary outline-none"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 cursor-pointer font-label text-label-lg text-light-on-surface">
              <input
                type="checkbox"
                checked={form.available}
                onChange={(e) => setForm((prev) => ({ ...prev, available: e.target.checked }))}
                className="w-4 h-4 accent-light-primary"
              />
              <span>Available for order</span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer font-label text-label-lg text-light-on-surface">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm((prev) => ({ ...prev, featured: e.target.checked }))}
                className="w-4 h-4 accent-light-primary"
              />
              <span>Featured piece</span>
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
              <span>{isCreating ? 'Create Product' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Product Table */}
      <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest overflow-x-auto">
        {filtered.length === 0 ? (
          <div className="p-10 text-center font-body text-body-md text-light-on-surface-variant">
            No products match your search.
          </div>
        ) : (
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low font-label text-label-sm text-light-on-surface-variant">
                <th className="py-3 px-4 font-medium">Product</th>
                <th className="py-3 px-4 font-medium">Category</th>
                <th className="py-3 px-4 font-medium text-right">Price</th>
                <th className="py-3 px-4 font-medium">Availability</th>
                <th className="py-3 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filtered.map((product) => {
                const isAvailable = product.available !== false;
                return (
                  <tr
                    key={product.id}
                    className="hover:bg-light-surface-container-low/50 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-12 shrink-0 rounded-sm overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
                          <StudioImage
                            src={product.image}
                            alt={product.alt}
                            allowRetryButton={false}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-title text-body-md font-medium text-light-on-surface truncate">
                            {product.name}
                          </p>
                          <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                            {product.size}
                            {product.featured ? ' · Featured' : ''}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-body text-body-md text-light-on-surface-variant whitespace-nowrap">
                      {product.categoryLabel}
                    </td>
                    <td className="py-3 px-4 font-mono text-mono-md text-light-primary tabular-nums text-right whitespace-nowrap">
                      {formatINR(product.price)}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => void handleToggleAvailable(product)}
                        className={`font-label text-label-sm hover:underline cursor-pointer ${
                          isAvailable ? 'text-whatsapp' : 'text-light-error'
                        }`}
                      >
                        {isAvailable ? 'Available' : 'Unavailable'}
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          aria-label={`Edit ${product.name}`}
                          className="p-2 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(product)}
                          aria-label={`Delete ${product.name}`}
                          className="p-2 rounded border border-light-outline-variant text-light-error hover:bg-light-error-container/40 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete product?"
        description={
          deleteTarget
            ? `Are you sure you want to permanently remove "${deleteTarget.name}" from the catalog?`
            : ''
        }
        busy={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
