import type { HostAppAPI } from '@cognite/app-sdk';
import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { makeHostActions } from '@/__mocks__/providers';

import { createHostActions, HostActionsContext, useHostActions } from './hostActions';
import type { HostActionsApi } from './hostActions';

describe(createHostActions.name, () => {
  it('opens external URLs in a new tab through the host', async () => {
    const api = makeApi();

    await createHostActions(api).openExternal('https://files.cognite.test/doc');

    expect(api.navigateExternal).toHaveBeenCalledWith({ url: 'https://files.cognite.test/doc', openInNewTab: true });
  });

  it('opens the Atlas sidebar', async () => {
    const api = makeApi();

    await createHostActions(api).openAtlas();

    expect(api.sendAgentLayoutMode).toHaveBeenCalledWith({ mode: 'sidebar' });
  });

  it('opens Atlas and sends the message in a new conversation', async () => {
    const api = makeApi();

    await createHostActions(api).askAtlas('Brief me on 23-TT-92532');

    expect(api.sendAgentLayoutMode).toHaveBeenCalledWith({ mode: 'sidebar' });
    expect(api.sendAgentMessage).toHaveBeenCalledWith({ message: 'Brief me on 23-TT-92532', newSession: true });
  });
});

describe(useHostActions.name, () => {
  it('returns the provided actions', () => {
    const actions = makeHostActions();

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

function makeApi() {
  return {
    navigateExternal: vi.fn<HostAppAPI['navigateExternal']>(() => Promise.resolve(true)),
    sendAgentLayoutMode: vi.fn<HostAppAPI['sendAgentLayoutMode']>(() => Promise.resolve()),
    sendAgentMessage: vi.fn<HostAppAPI['sendAgentMessage']>(() => Promise.resolve()),
  } satisfies HostActionsApi;
}
