import { describe, expect, it } from 'vitest';

import { bytesToBase64 } from './base64';

describe(bytesToBase64.name, () => {
  it('encodes bytes as base64', () => {
    expect(bytesToBase64(new TextEncoder().encode('Asset 360'))).toBe('QXNzZXQgMzYw');
  });

  it('encodes inputs larger than one chunk', () => {
    const bytes = new Uint8Array(0x8000 * 2 + 3).fill(65);

    expect(atob(bytesToBase64(bytes))).toHaveLength(bytes.length);
  });

  it('encodes an empty input', () => {
    expect(bytesToBase64(new Uint8Array())).toBe('');
  });
});
