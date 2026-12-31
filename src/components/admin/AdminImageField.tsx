import { useId, useRef, useState } from 'react';
import { Loader2, Trash2, Upload } from 'lucide-react';
import {
  MediaFolder,
  uploadStudioImage,
  validateImageFile,
} from '../../lib/imageUpload';
import { isOptionalSafeImageUrl, isSafeImageUrl } from '../../lib/validation';
import { StudioImage } from '../StudioImage';

interface AdminImageFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  folder: MediaFolder;
  required?: boolean;
  helperText?: string;
  aspectClass?: string;
  onNotify?: (type: 'success' | 'error', message: string) => void;
}

export function AdminImageField({
  label,
  value,
  onChange,
  folder,
  required = true,
  helperText = 'JPEG, PNG, or WebP (max 8 MB). Automatically optimized to cross-browser JPEG.',
  aspectClass = 'aspect-[3/4] max-w-[160px]',
  onNotify,
}: AdminImageFieldProps) {
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [previewObjectUrl, setPreviewObjectUrl] = useState<string | null>(null);

  const displayUrl = previewObjectUrl || value;
  const isUrlValid = required ? isSafeImageUrl(value) : isOptionalSafeImageUrl(value);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setLocalError(null);
    const validationErr = await validateImageFile(file);
    if (validationErr) {
      setLocalError(validationErr);
      onNotify?.('error', validationErr);
      return;
    }

    const tempPreview = URL.createObjectURL(file);
    setPreviewObjectUrl(tempPreview);
    setUploading(true);

    try {
      const result = await uploadStudioImage(file, folder);
      onChange(result.url);
      onNotify?.(
        'success',
        result.reused
          ? 'Existing identical image reused to avoid duplicate uploads.'
          : `Image optimized (${Math.round(result.sizeBytes / 1024)} KB) and uploaded.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upload failed.';
      setLocalError(msg);
      onNotify?.('error', msg);
    } finally {
      setUploading(false);
      URL.revokeObjectURL(tempPreview);
      setPreviewObjectUrl(null);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className="font-label text-label-sm text-light-on-surface">
        {label} {required && <span className="text-light-error">*</span>}
      </label>

      <div className="flex flex-col sm:flex-row items-start gap-4">
        <div
          className={`w-full ${aspectClass} shrink-0 rounded border border-light-outline-variant bg-light-surface-container-low overflow-hidden flex items-center justify-center`}
        >
          {displayUrl ? (
            <StudioImage
              src={displayUrl}
              alt={`${label} preview`}
              fallbackLabel="Preview"
              allowRetryButton={false}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="font-label text-label-sm text-light-outline px-3 text-center">
              No image selected
            </span>
          )}
        </div>

        <div className="flex-1 w-full flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-lg text-light-primary hover:bg-light-surface-container-low transition-colors cursor-pointer disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{uploading ? 'Optimizing & uploading…' : value ? 'Replace image' : 'Upload image'}</span>
            </button>

            {value && !required && (
              <button
                type="button"
                disabled={uploading}
                onClick={() => onChange('')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-light-outline-variant text-light-error font-label text-label-sm hover:bg-light-error-container/40 transition-colors cursor-pointer disabled:opacity-60"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Remove</span>
              </button>
            )}
          </div>

          <input
            id={inputId}
            type="text"
            value={value}
            onChange={(e) => {
              setLocalError(null);
              onChange(e.target.value);
            }}
            placeholder="/images/example.jpg or https://..."
            className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-sm text-light-on-surface focus:border-light-primary outline-none"
          />

          <p className="font-body text-label-sm text-light-on-surface-variant">
            {helperText}
          </p>

          {(localError || (value && !isUrlValid)) && (
            <p className="font-body text-label-sm text-light-error">
              {localError || 'Use a local /images/... path or a valid https:// URL.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
