import { describe, expect, it } from 'vitest';

import { DEFAULT_VIEW_STATE, isPanelId, parseViewState, serializeViewState } from './viewState';
import type { AssetViewState } from './viewState';

const FULL_STATE: AssetViewState = {
  asset: { space: 's', externalId: 'pump' },
  range: '30d',
  panel: 'activities',
  query: 'pump',
  file: { space: 's', externalId: 'doc' },
};

describe('parseViewState', () => {
  it('returns defaults when there is no saved state', () => {
    expect(parseViewState(undefined)).toEqual(DEFAULT_VIEW_STATE);
    expect(parseViewState('')).toEqual(DEFAULT_VIEW_STATE);
  });

  it('round-trips a serialized state', () => {
    expect(parseViewState(serializeViewState(FULL_STATE))).toEqual(FULL_STATE);
  });

  it('ignores malformed JSON and non-object values', () => {
    expect(parseViewState('{not json')).toEqual(DEFAULT_VIEW_STATE);
    expect(parseViewState('42')).toEqual(DEFAULT_VIEW_STATE);
    expect(parseViewState('null')).toEqual(DEFAULT_VIEW_STATE);
  });

  it('replaces each invalid field with its default', () => {
    const state = parseViewState(
      JSON.stringify({ asset: { space: 's' }, range: '1y', panel: 'other', query: 7, file: { space: 's', externalId: 'f' } })
    );

    expect(state).toEqual(DEFAULT_VIEW_STATE);
  });

  it('drops extra properties from restored refs', () => {
    const state = parseViewState(JSON.stringify({ asset: { space: 's', externalId: 'a', extra: true } }));

    expect(state.asset).toEqual({ space: 's', externalId: 'a' });
  });
});

describe('isPanelId', () => {
  it('accepts known panels and rejects others', () => {
    expect(isPanelId('files')).toBe(true);
    expect(isPanelId('settings')).toBe(false);
  });
});
