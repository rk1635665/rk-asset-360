import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper, makeHostApi, stateWithAsset } from '@/__mocks__/providers';
import { makeFakeServices } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';

import { AssetHistoryNav } from './AssetHistoryNav';

describe(AssetHistoryNav.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
    services.labels.getNames.mockImplementation((refs) =>
      Promise.resolve(new Map(refs.map((item) => [`${item.space}:${item.externalId}`, `Name of ${item.externalId}`])))
    );
  });

  it('disables both buttons without history', () => {
    render(<AssetHistoryNav />, { wrapper: createWrapper({ services }) });

    expect(screen.getByRole('button', { name: 'Back' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Forward' })).toBeDisabled();
  });

  it('goes back to the previous asset by name, then forward again', async () => {
    const api = makeHostApi();
    render(<AssetHistoryNav />, {
      wrapper: createWrapper({ services, api, initialState: stateWithAsset('child', { back: [ref('parent')] }) }),
    });

    await userEvent.click(await screen.findByRole('button', { name: 'Back to Name of parent' }));

    await waitFor(() =>
      expect(vi.mocked(api.syncInternalState)).toHaveBeenLastCalledWith(
        expect.stringContaining('"asset":{"space":"test-instances","externalId":"parent"}')
      )
    );

    await userEvent.click(await screen.findByRole('button', { name: 'Forward to Name of child' }));

    await waitFor(() =>
      expect(vi.mocked(api.syncInternalState)).toHaveBeenLastCalledWith(
        expect.stringContaining('"asset":{"space":"test-instances","externalId":"child"}')
      )
    );
  });

  it('steps back and forward with the [ and ] shortcuts', async () => {
    const api = makeHostApi();
    render(<AssetHistoryNav />, {
      wrapper: createWrapper({ services, api, initialState: stateWithAsset('child', { back: [ref('parent')] }) }),
    });

    await userEvent.keyboard('[['); // "[[" types a literal "[" in user-event
    await waitFor(() =>
      expect(vi.mocked(api.syncInternalState)).toHaveBeenLastCalledWith(expect.stringContaining('"externalId":"parent"'))
    );

    await userEvent.keyboard(']');
    await waitFor(() =>
      expect(vi.mocked(api.syncInternalState)).toHaveBeenLastCalledWith(
        expect.stringContaining('"asset":{"space":"test-instances","externalId":"child"}')
      )
    );
  });

  it('names the start page as a back target', () => {
    render(<AssetHistoryNav />, { wrapper: createWrapper({ services, initialState: stateWithAsset('pump', { back: [null] }) }) });

    expect(screen.getByRole('button', { name: 'Back to start page' })).toBeEnabled();
  });
});
