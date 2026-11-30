import { describe, expect, it } from 'vitest';

import { toPanelStatus } from './panelStatus';

const done = { isPending: false, isError: false };

describe('toPanelStatus', () => {
  it('prefers error over loading', () => {
    expect(
      toPanelStatus(
        [
          { isPending: true, isError: false },
          { isPending: false, isError: true },
        ],
        false
      )
    ).toBe('error');
  });

  it('is loading while any query is pending', () => {
    expect(toPanelStatus([done, { isPending: true, isError: false }], false)).toBe('loading');
  });

  it('is empty or ready once every query has settled', () => {
    expect(toPanelStatus([done], true)).toBe('empty');
    expect(toPanelStatus([done], false)).toBe('ready');
  });
});
