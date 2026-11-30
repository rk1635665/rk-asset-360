import { describe, expect, it } from 'vitest';

import { ref } from '@/__mocks__/instances';

import { FIRST_PAGE_LIMIT, linkedToAssetFilter, relationEqualsFilter, SEARCH_LIMIT } from './relatedFilter';

describe('linkedToAssetFilter', () => {
  it('matches nodes whose assets list contains the asset', () => {
    expect(linkedToAssetFilter('CogniteFile', ref('pump'))).toEqual({
      containsAny: { property: ['cdf_cdm', 'CogniteFile/v1', 'assets'], values: [ref('pump')] },
    });
  });
});

describe('relationEqualsFilter', () => {
  it('matches a single direct relation', () => {
    expect(relationEqualsFilter('CogniteEquipment', 'asset', ref('pump'))).toEqual({
      equals: { property: ['cdf_cdm', 'CogniteEquipment/v1', 'asset'], value: ref('pump') },
    });
  });
});

describe('SEARCH_LIMIT', () => {
  it('is the DMS search maximum', () => {
    expect(SEARCH_LIMIT).toBe(1000);
  });
});

describe('FIRST_PAGE_LIMIT', () => {
  it('is a small first page well under the full read', () => {
    expect(FIRST_PAGE_LIMIT).toBe(100);
    expect(FIRST_PAGE_LIMIT).toBeLessThan(SEARCH_LIMIT);
  });
});
