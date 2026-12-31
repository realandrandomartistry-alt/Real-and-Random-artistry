import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytes,
} from 'firebase/storage';
import { storage } from './firebase';

export type MediaFolder = 'products' | 'gallery' | 'services' | 'banners' | 'about';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_INPUT_BYTES = 8 * 1024 * 1024; // 8 MB before optimization
const MAX_OUTPUT_BYTES = 5 * 1024 * 1024; // 5 MB storage rule cap

async function verifyImageSignature(file: File): Promise<boolean> {
  const buffer = await file.slice(0, 12).arrayBuffer();
  const bytes = new Uint8Array(buffer);
  if (bytes.length < 4) return false;
  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return true;
  // PNG: 89 50 4E 47
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return true;
  // WEBP: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return true;
  }
  return false;
}

export async function validateImageFile(file: File): Promise<string | null> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return 'Please select a JPEG, PNG, or WebP image file.';
  }
  if (file.size <= 0) {
    return 'The selected image file is empty.';
  }
  if (file.size > MAX_INPUT_BYTES) {
    return 'Image file must be 8 MB or smaller before optimization.';
  }
  const hasValidMagic = await verifyImageSignature(file);
  if (!hasValidMagic) {
    return 'This file does not appear to be a valid JPEG, PNG, or WebP image.';
  }
  return null;
}

async function sha256ShortHex(blob: Blob): Promise<string> {
  const arrayBuffer = await blob.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', arrayBuffer);
  const bytes = new Uint8Array(digest);
  return Array.from(bytes.slice(0, 12))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function loadBitmap(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not decode the selected image.'));
    };
    img.src = objectUrl;
  });
}

// Re-encode to universally compatible baseline sRGB JPEG for Chrome, Safari, Brave, Firefox, Edge & mobile
export async function optimizeImageForWeb(
  file: File,
  maxDimension: number
): Promise<Blob> {
  const img = await loadBitmap(file);
  const scale = Math.min(1, maxDimension / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Image optimization is unavailable in this browser.');
  }

  // Paint a clean light backing before drawing PNG/WebP with transparency so JPEGs never turn black
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to encode optimized JPEG image.'));
          return;
        }
        resolve(blob);
      },
      'image/jpeg',
      0.86
    );
  });
}

export interface UploadImageResult {
  url: string;
  reused: boolean;
  sizeBytes: number;
}

export async function uploadStudioImage(
  file: File,
  folder: MediaFolder
): Promise<UploadImageResult> {
  const validationError = await validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const maxDim = folder === 'banners' ? 1600 : folder === 'services' ? 960 : 1200;
  const optimized = await optimizeImageForWeb(file, maxDim);
  if (optimized.size > MAX_OUTPUT_BYTES) {
    throw new Error('Optimized image exceeds the 5 MB upload limit.');
  }

  const hash = await sha256ShortHex(optimized);
  const storagePath = `media/${folder}/${hash}.jpg`;
  const fileRef = ref(storage, storagePath);

  // Content-addressed dedupe: reuse the existing uploaded file if identical bytes already exist
  try {
    const existingUrl = await getDownloadURL(fileRef);
    return { url: existingUrl, reused: true, sizeBytes: optimized.size };
  } catch {
    // Not uploaded yet — continue with upload
  }

  try {
    await uploadBytes(fileRef, optimized, {
      contentType: 'image/jpeg',
      cacheControl: 'public, max-age=31536000, immutable',
    });
    const downloadUrl = await getDownloadURL(fileRef);
    return { url: downloadUrl, reused: false, sizeBytes: optimized.size };
  } catch (err) {
    const code = (err as { code?: string })?.code ?? '';
    if (
      code.includes('unauthorized') ||
      code.includes('bucket-not-found') ||
      code.includes('retry-limit-exceeded')
    ) {
      throw new Error(
        'Firebase Storage is not yet enabled or rules are not deployed in Firebase Console. You can still paste an existing /images/... path or HTTPS image URL.'
      );
    }
    throw new Error(
      err instanceof Error ? err.message : 'Image upload failed. Please try again.'
    );
  }
}

export async function deleteStudioImageIfManaged(url: string): Promise<void> {
  if (!url.includes('firebasestorage.googleapis.com')) return;
  try {
    const fileRef = ref(storage, url);
    await deleteObject(fileRef);
  } catch {
    // Ignore missing object or external URL errors
  }
}
