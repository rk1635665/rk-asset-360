import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper, makeHostActions, makeHostApi, makeThemeEnvironment, stateWithAsset } from '@/__mocks__/providers';
import { makeFakeServices } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';

import { AppTopbar } from './AppTopbar';

describe(AppTopbar.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('shows only the app name on the start page', () => {
    render(<AppTopbar />, { wrapper: createWrapper({ services }) });

    expect(screen.getByRole('banner')).toHaveTextContent('My Asset 360');
    expect(screen.queryByRole('button', { name: 'My Asset 360' })).not.toBeInTheDocument();
  });

  it('shows the open asset and goes back to the start page from the app breadcrumb', async () => {
    services.assets.retrieve.mockResolvedValue({ ref: ref('pump'), name: 'Pump 101', tags: [], aliases: [], path: [] });
    const api = makeHostApi();
    render(<AppTopbar />, { wrapper: createWrapper({ services, api, initialState: stateWithAsset('pump') }) });

    expect(await screen.findByText('Pump 101')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'My Asset 360' }));

    await waitFor(() => expect(vi.mocked(api.syncInternalState)).toHaveBeenLastCalledWith(expect.stringContaining('"asset":null')));
  });

  it('opens the Atlas sidebar', async () => {
    const hostActions = makeHostActions();
    render(<AppTopbar />, { wrapper: createWrapper({ services, hostActions }) });

    await userEvent.click(screen.getByRole('button', { name: 'Atlas' }));

    expect(hostActions.openAtlas).toHaveBeenCalled();
  });

  it('ignores a failure to open Atlas outside Fusion', async () => {
    const hostActions = makeHostActions();
    vi.mocked(hostActions.openAtlas).mockRejectedValue(new Error('No host'));
    render(<AppTopbar />, { wrapper: createWrapper({ services, hostActions }) });

    await userEvent.click(screen.getByRole('button', { name: 'Atlas' }));

    expect(screen.getByRole('banner')).toBeInTheDocument();
  });

  it('switches to dark mode', async () => {
    const themeEnvironment = makeThemeEnvironment();
    render(<AppTopbar />, { wrapper: createWrapper({ services, themeEnvironment }) });

    await userEvent.click(screen.getByRole('button', { name: 'Toggle theme' }));
    await userEvent.click(await screen.findByRole('menuitemradio', { name: 'Dark mode' }));

    expect(themeEnvironment.save).toHaveBeenCalledWith('dark');
    expect(themeEnvironment.apply).toHaveBeenLastCalledWith('dark');
  });
});
