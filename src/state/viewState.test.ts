import { describe, expect, it } from 'vitest';

import {
  DEFAULT_VIEW_STATE,
  goBack,
  goForward,
  HISTORY_LIMIT,
  isActivityFilter,
  isDialogId,
  navigateTo,
  parseViewState,
  serializeViewState,
} from './viewState';
import type { AssetViewState } from './viewState';

const FULL_STATE: AssetViewState = {
  asset: { space: 's', externalId: 'pump' },
  range: '30d',
  dialog: 'activities',
  query: 'pump',
  file: { space: 's', externalId: 'doc' },
  activityFilter: 'planned',
  back: [null, { space: 's', externalId: 'plant' }],
  forward: [{ space: 's', externalId: 'child' }],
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
      JSON.stringify({
        asset: { space: 's' },
        range: '1y',
        dialog: 'other',
        query: 7,
        file: { space: 's', externalId: 'f' },
        activityFilter: 'open',
      })
    );

    expect(state).toEqual(DEFAULT_VIEW_STATE);
  });

  it('drops extra properties from restored refs', () => {
    const state = parseViewState(JSON.stringify({ asset: { space: 's', externalId: 'a', extra: true } }));

    expect(state.asset).toEqual({ space: 's', externalId: 'a' });
  });
});

describe('isDialogId', () => {
  it('accepts known dialogs and rejects others', () => {
    expect(isDialogId('files')).toBe(true);
    expect(isDialogId('settings')).toBe(false);
  });

  it('drops a restored dialog when no asset is open', () => {
    expect(parseViewState(JSON.stringify({ dialog: 'trends' })).dialog).toBeNull();
  });
});

describe('isActivityFilter', () => {
  it('accepts "all" and known statuses only', () => {
    expect(isActivityFilter('all')).toBe(true);
    expect(isActivityFilter('completed')).toBe(true);
    expect(isActivityFilter('open')).toBe(false);
  });
});

describe('navigation history', () => {
  const PLANT = { space: 's', externalId: 'plant' };
  const PUMP = { space: 's', externalId: 'pump' };
  const CHILD = { space: 's', externalId: 'child' };

  it('records where the user came from and resets per-asset state', () => {
    const start = { ...DEFAULT_VIEW_STATE, asset: PLANT, dialog: 'files' as const, file: PUMP };

    const next = navigateTo(start, PUMP);

    expect(next).toMatchObject({ asset: PUMP, back: [PLANT], forward: [], dialog: null, file: null });
  });

  it('goes back and forward like a browser', () => {
    const visited = navigateTo(navigateTo({ ...DEFAULT_VIEW_STATE, asset: PLANT }, PUMP), CHILD);

    const back = goBack(visited);
    expect(back).toMatchObject({ asset: PUMP, back: [PLANT], forward: [CHILD] });

    const forward = goForward(back);
    expect(forward).toMatchObject({ asset: CHILD, back: [PLANT, PUMP], forward: [] });
  });

  it('drops the forward history when the user opens a new asset after going back', () => {
    const back = goBack(navigateTo({ ...DEFAULT_VIEW_STATE, asset: PLANT }, PUMP));

    expect(navigateTo(back, CHILD)).toMatchObject({ asset: CHILD, back: [PLANT], forward: [] });
  });

  it('ignores reopening the current asset and moves nowhere without history', () => {
    const state = { ...DEFAULT_VIEW_STATE, asset: PLANT, query: 'pl' };

    expect(navigateTo(state, PLANT)).toMatchObject({ asset: PLANT, back: [], query: '' });
    expect(goBack(DEFAULT_VIEW_STATE)).toBe(DEFAULT_VIEW_STATE);
    expect(goForward(DEFAULT_VIEW_STATE)).toBe(DEFAULT_VIEW_STATE);
  });

  it('keeps a bounded history and drops invalid restored entries', () => {
    let state = DEFAULT_VIEW_STATE;
    for (let index = 0; index < HISTORY_LIMIT + 5; index += 1) {
      state = navigateTo(state, { space: 's', externalId: `a${index}` });
    }
    expect(state.back).toHaveLength(HISTORY_LIMIT);

    const restored = parseViewState(JSON.stringify({ back: [null, { space: 's' }, PUMP], forward: 'x' }));
    expect(restored).toMatchObject({ back: [null, PUMP], forward: [] });
  });
});
