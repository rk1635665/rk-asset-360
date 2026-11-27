import type { FilePreviewKind } from './models';

const IMAGE_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/svg+xml', 'image/bmp']);
const TEXT_MIME_TYPES = new Set(['text/plain', 'text/csv', 'application/json', 'text/markdown']);

const EXTENSION_KINDS: Record<string, FilePreviewKind> = {
  pdf: 'pdf',
  png: 'image',
  jpg: 'image',
  jpeg: 'image',
  gif: 'image',
  webp: 'image',
  svg: 'image',
  bmp: 'image',
  txt: 'text',
  csv: 'text',
  json: 'text',
  md: 'text',
  log: 'text',
};

const IMAGE_EXTENSION_MIME_TYPES: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  bmp: 'image/bmp',
};

/** MIME type to use in an image data: URL. */
export function imageMimeType(file: { mimeType?: string; name: string }): string {
  const mimeType = file.mimeType?.toLowerCase().split(';')[0].trim();
  if (mimeType && IMAGE_MIME_TYPES.has(mimeType)) return mimeType;
  const extension = file.name.toLowerCase().split('.').pop() ?? '';
  return IMAGE_EXTENSION_MIME_TYPES[extension] ?? 'image/png';
}

/** How a file can be shown in the app, from its MIME type or, failing that, its extension. */
export function previewKind(file: { mimeType?: string; name: string }): FilePreviewKind {
  const mimeType = file.mimeType?.toLowerCase().split(';')[0].trim();
  if (mimeType === 'application/pdf') return 'pdf';
  if (mimeType && IMAGE_MIME_TYPES.has(mimeType)) return 'image';
  if (mimeType && TEXT_MIME_TYPES.has(mimeType)) return 'text';
  const extension = file.name.toLowerCase().split('.').pop() ?? '';
  return EXTENSION_KINDS[extension] ?? 'unsupported';
}
