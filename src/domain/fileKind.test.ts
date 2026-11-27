import { describe, expect, it } from 'vitest';

import { imageMimeType, previewKind } from './fileKind';

describe('imageMimeType', () => {
  it('keeps a known image MIME type', () => {
    expect(imageMimeType({ name: 'x', mimeType: 'image/webp' })).toBe('image/webp');
  });

  it('infers the type from the extension, defaulting to PNG', () => {
    expect(imageMimeType({ name: 'photo.JPG' })).toBe('image/jpeg');
    expect(imageMimeType({ name: 'mystery', mimeType: 'application/octet-stream' })).toBe('image/png');
  });
});

describe('previewKind', () => {
  it.each([
    [{ mimeType: 'application/pdf', name: 'x.bin' }, 'pdf'],
    [{ mimeType: 'image/png', name: 'x' }, 'image'],
    [{ mimeType: 'text/csv; charset=utf-8', name: 'x' }, 'text'],
    [{ mimeType: 'IMAGE/JPEG', name: 'x' }, 'image'],
  ])('uses the MIME type when known: %j', (file, kind) => {
    expect(previewKind(file)).toBe(kind);
  });

  it.each([
    ['Drawing.PDF', 'pdf'],
    ['photo.jpeg', 'image'],
    ['readings.csv', 'text'],
  ])('falls back to the extension for %s', (name, kind) => {
    expect(previewKind({ name, mimeType: 'application/octet-stream' })).toBe(kind);
  });

  it('reports Office documents and unknown files as unsupported', () => {
    expect(previewKind({ name: 'report.docx' })).toBe('unsupported');
    expect(previewKind({ name: 'noextension' })).toBe('unsupported');
  });
});
