import type { HostAppAPI } from '@cognite/app-sdk';
import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { createHostActions, HostActionsContext, useHostActions } from './hostActions';

describe(createHostActions.name, () => {
  it('opens external URLs in a new tab through the host', async () => {
    const api = { navigateExternal: vi.fn<HostAppAPI['navigateExternal']>(() => Promise.resolve(true)) };

    await createHostActions(api).openExternal('https://files.cognite.test/doc');

    expect(api.navigateExternal).toHaveBeenCalledWith({ url: 'https://files.cognite.test/doc', openInNewTab: true });
  });
});

describe(useHostActions.name, () => {
  it('returns the provided actions', () => {
    const actions = { openExternal: vi.fn(() => Promise.resolve()) };

    const { result } = renderHook(() => useHostActions(), {
      wrapper: ({ children }) => <HostActionsContext.Provider value={actions}>{children}</HostActionsContext.Provider>,
    });

    expect(result.current).toBe(actions);
  });

  it('throws outside the provider', () => {
    // Arrange: silence React's error log for the expected render failure.
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() => renderHook(() => useHostActions())).toThrow('inside HostActionsContext.Provider');
    consoleError.mockRestore();
  });
});
