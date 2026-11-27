import { describe, expect, it } from 'vitest';

import { cdmProperty, cdmView, chunk, isInstanceRef, refKey, sameRef, uniqueRefs } from './instance';

describe('cdmView', () => {
  it('builds a cdf_cdm v1 view reference', () => {
    expect(cdmView('CogniteAsset')).toEqual({
      type: 'view',
      space: 'cdf_cdm',
      externalId: 'CogniteAsset',
      version: 'v1',
    });
  });
});

describe('cdmProperty', () => {
  it('builds a three-part property reference', () => {
    expect(cdmProperty('CogniteActivity', 'assets')).toEqual(['cdf_cdm', 'CogniteActivity/v1', 'assets']);
  });
});

describe('refKey and sameRef', () => {
  it('keys a ref by space and external ID', () => {
    expect(refKey({ space: 's', externalId: 'a' })).toBe('s:a');
  });

  it('compares refs by value', () => {
    expect(sameRef({ space: 's', externalId: 'a' }, { space: 's', externalId: 'a' })).toBe(true);
    expect(sameRef({ space: 's', externalId: 'a' }, { space: 's', externalId: 'b' })).toBe(false);
  });

  it('treats a missing ref as different', () => {
    expect(sameRef(null, { space: 's', externalId: 'a' })).toBe(false);
    expect(sameRef(undefined, undefined)).toBe(false);
  });
});

describe('isInstanceRef', () => {
  it('accepts an object with non-empty space and external ID', () => {
    expect(isInstanceRef({ space: 's', externalId: 'a' })).toBe(true);
  });

  it.each([null, 'a', {}, { space: 's' }, { space: '', externalId: 'a' }, { space: 's', externalId: 1 }])(
    'rejects %j',
    (value) => {
      expect(isInstanceRef(value)).toBe(false);
    }
  );
});

describe('uniqueRefs', () => {
  it('drops duplicates and keeps first-seen order', () => {
    const result = uniqueRefs([
      { space: 's', externalId: 'b' },
      { space: 's', externalId: 'a' },
      { space: 's', externalId: 'b' },
    ]);
    expect(result).toEqual([
      { space: 's', externalId: 'b' },
      { space: 's', externalId: 'a' },
    ]);
  });
});

describe('chunk', () => {
  it('splits items into groups of the given size', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
  });

  it('returns no groups for an empty list', () => {
    expect(chunk([], 3)).toEqual([]);
  });
});
