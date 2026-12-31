// Shared validation matching firebase-blueprint.json & firestore.rules verbatim

export const VALID_ID_REGEX = /^[a-zA-Z0-9_\-]+$/;
export const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;
export const PHONE_RAW_REGEX = /^[0-9]{7,18}$/;

export function isValidId(id: string): boolean {
  return id.length >= 1 && id.length <= 128 && VALID_ID_REGEX.test(id);
}

export function slugifyId(raw: string, fallbackPrefix = 'item'): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  if (cleaned && isValidId(cleaned)) return cleaned;
  return `${fallbackPrefix}-${Date.now().toString(36)}`;
}

export function isSafeImageUrl(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length < 2 || trimmed.length > 1000) return false;
  if (/\s/.test(trimmed)) return false;
  return /^\/[^/]/.test(trimmed) || /^https:\/\//.test(trimmed);
}

export function isOptionalSafeImageUrl(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length === 0) return true;
  return isSafeImageUrl(trimmed);
}

export function isSafeHttpsUrl(value: string, maxLength = 300): boolean {
  const trimmed = value.trim();
  if (trimmed.length < 8 || trimmed.length > maxLength) return false;
  if (/\s/.test(trimmed)) return false;
  return /^https:\/\//.test(trimmed);
}

export function clampText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function getCategoryLabel(category: 'cards' | 'bookmarks' | 'sets'): string {
  if (category === 'cards') return 'Greeting cards';
  if (category === 'bookmarks') return 'Bookmarks';
  return 'Gift sets';
}
