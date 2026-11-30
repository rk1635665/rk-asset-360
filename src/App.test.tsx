import type { ConnectToHostAppResult, HostAppAPI } from '@cognite/app-sdk';
import { CogniteClient } from '@cognite/sdk';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { stubElementSizeForVirtualLists } from '@/__mocks__/layout';
import { createTestQueryClient, makeHostApi, renderTestPdf } from '@/__mocks__/providers';
import { listing, makeFakeServices } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';

import App from './App';
import type { AppHostApi } from './App';

type AppDeps = NonNullable<ComponentProps<typeof App>['deps']>;

describe('App', () => {
  stubElementSizeForVirtualLists();
  let services: FakeServices;

  beforeAll(async () => {
    // The asset view is code-split; load it once up front so the first test isn't timed on the transform.
    await import('./components/AssetView');
  }, 60_000);

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('shows a loading state while connecting to Fusion', () => {
    renderApp({ connect: () => new Promise<never>(() => undefined), deps: makeLoadingDeps() });

    expect(screen.getByText('Connecting to CDF…')).toBeInTheDocument();
  });

  it('shows an error when the host connection fails', async () => {
    renderApp({ connect: () => Promise.reject(new Error('no host')) });

    expect(await screen.findByText(/Couldn't connect to Fusion/)).toBeInTheDocument();
  });

  it('prompts for an asset before one is selected', async () => {
    renderApp({ services });

    expect(await screen.findByText('Find an asset to start')).toBeInTheDocument();
  });

  it('finds an asset by search and shows every panel for it', async () => {
    // Arrange
    seedPump(services);
    const api = makeHostApi();
    renderApp({ services, api });

    // Act
    await userEvent.type(await screen.findByLabelText('Find an asset'), 'pump');
    await userEvent.click(await screen.findByRole('button', { name: /Pump 101/ }));

    // Assert
    expect(await screen.findByText('Centrifugal feed pump')).toBeInTheDocument();
    expect(await screen.findByText('Discharge pressure')).toBeInTheDocument();
    expect(await screen.findByText('Replace seal')).toBeInTheDocument();
    expect(await screen.findByText('Motor')).toBeInTheDocument();
    expect(await screen.findByText('Datasheet.pdf')).toBeInTheDocument();
    expect(services.assets.search).toHaveBeenCalledWith('pump');
    await waitFor(() =>
      expect(vi.mocked(api.syncInternalState)).toHaveBeenLastCalledWith(
        expect.stringContaining('"externalId":"pump-101"')
      )
    );
  });

  it('keeps other panels working when one data source fails', async () => {
    seedPump(services);
    services.files.listForAsset.mockRejectedValue(new Error('403 Forbidden'));

    renderApp({ services, initialState: JSON.stringify({ asset: ref('pump-101') }) });

    const documents = await screen.findByRole('heading', { name: 'Documents' });
    expect(await within(panelOf(documents)).findByText(/Couldn't load documents/)).toBeInTheDocument();
    expect(await screen.findByText('Replace seal')).toBeInTheDocument();
    expect(await screen.findByText('Motor')).toBeInTheDocument();
    expect(await screen.findByText('Discharge pressure')).toBeInTheDocument();
  });

  it('restores the asset, time range and open dialog from the shared link', async () => {
    seedPump(services);

    renderApp({
      services,
      initialState: JSON.stringify({ asset: ref('pump-101'), range: '90d', dialog: 'activities' }),
    });

    const dialog = await screen.findByRole('dialog', { name: 'Maintenance activities' });
    expect(await within(dialog).findByText('Replace seal')).toBeInTheDocument();
    // The page behind the dialog is hidden from assistive technology while it is open.
    expect(screen.getByRole('tab', { name: '90 d', hidden: true })).toHaveAttribute('aria-selected', 'true');
  });

  it('keeps the page shortcuts off while a dialog is open', async () => {
    seedPump(services);
    const api = makeHostApi();
    renderApp({
      services,
      api,
      initialState: JSON.stringify({ asset: ref('pump-101'), dialog: 'activities', back: [ref('plant')] }),
    });
    await screen.findByRole('dialog', { name: 'Maintenance activities' });
    vi.mocked(api.syncInternalState).mockClear();

    await userEvent.keyboard('[['); // "[[" types a literal "[" in user-event

    expect(screen.getByRole('dialog', { name: 'Maintenance activities' })).toBeInTheDocument();
    expect(vi.mocked(api.syncInternalState)).not.toHaveBeenCalled();
  });

  it('previews a PDF document with the injected renderer', async () => {
    seedPump(services);
    services.files.getContent.mockResolvedValue({ kind: 'pdf', data: new Uint8Array([1, 2, 3, 4]) });

    renderApp({ services, initialState: JSON.stringify({ asset: ref('pump-101') }) });

    await userEvent.click(await screen.findByRole('button', { name: 'Preview Datasheet.pdf' }));

    expect(await screen.findByText('PDF Datasheet.pdf (4 bytes)')).toBeInTheDocument();
  });

  it('opens a document in a new tab through the host', async () => {
    seedPump(services);
    const api = makeHostApi();
    renderApp({ services, api, initialState: JSON.stringify({ asset: ref('pump-101'), file: ref('datasheet') }) });

    await userEvent.click((await screen.findAllByRole('button', { name: 'Open in new tab' }))[0]);

    await waitFor(() =>
      expect(vi.mocked(api.navigateExternal)).toHaveBeenCalledWith({
        url: 'https://files.cognite.test/doc',
        openInNewTab: true,
      })
    );
  });
});

function seedPump(services: FakeServices) {
  services.assets.search.mockResolvedValue([{ ref: ref('pump-101'), name: 'Pump 101', description: 'Feed pump' }]);
  services.assets.retrieve.mockResolvedValue({
    ref: ref('pump-101'),
    name: 'Pump 101',
    description: 'Centrifugal feed pump',
    tags: [],
    aliases: ['P-101'],
    path: [ref('plant'), ref('pump-101')],
  });
  services.timeSeries.listForAsset.mockResolvedValue(
    listing([
      { ref: ref('ts-pressure'), name: 'Discharge pressure', type: 'numeric', isStep: false, sourceUnit: 'bar' },
    ])
  );
  services.activities.listForAsset.mockResolvedValue({
    isTruncated: false,
    items: [{ ref: ref('wo-1'), name: 'Replace seal', startTime: '2026-11-01T08:00:00Z' }],
  });
  services.equipment.listForAsset.mockResolvedValue(
    listing([{ ref: ref('motor'), name: 'Motor', manufacturer: 'Acme' }])
  );
  services.files.listForAsset.mockResolvedValue(
    listing([{ ref: ref('datasheet'), name: 'Datasheet.pdf', isUploaded: true }])
  );
}

function panelOf(heading: HTMLElement): HTMLElement {
  const card = heading.closest('[aria-busy]');
  if (!(card instanceof HTMLElement)) throw new Error('Panel card not found');
  return card;
}

type RenderOptions = {
  services?: FakeServices;
  api?: AppHostApi;
  initialState?: string;
  connect?: () => Promise<{ api: AppHostApi; initialState?: string }>;
  deps?: AppDeps;
};

function renderApp(options: RenderOptions = {}) {
  const services = options.services ?? makeFakeServices();
  const api = options.api ?? makeHostApi();
  const connect = options.connect ?? (() => Promise.resolve({ api, initialState: options.initialState }));

  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <App
        deps={options.deps ?? makeDeps()}
        connectToHostApp={connect}
        createServices={() => services}
        renderPdf={renderTestPdf}
      />
    </QueryClientProvider>
  );
}

function makeDeps(): AppDeps {
  return {
    connectToHostApp: vi.fn<AppDeps['connectToHostApp']>(() =>
      Promise.resolve({
        api: {
          getProject: vi.fn<HostAppAPI['getProject']>(() => Promise.resolve('publicdatacdm')),
          getBaseUrl: vi.fn<HostAppAPI['getBaseUrl']>(() => Promise.resolve('https://cognite.test')),
          getAccessToken: vi.fn<HostAppAPI['getAccessToken']>(() => Promise.resolve('test-token')),
          getAppId: vi.fn<HostAppAPI['getAppId']>(() => Promise.resolve('test-app-id')),
        } as Partial<HostAppAPI> as HostAppAPI,
      })
    ),
    createClient: vi.fn<AppDeps['createClient']>((config) => new CogniteClient(config)),
  };
}

function makeLoadingDeps(): AppDeps {
  return {
    connectToHostApp: vi.fn<AppDeps['connectToHostApp']>(() => new Promise<ConnectToHostAppResult>(() => undefined)),
    createClient: vi.fn<AppDeps['createClient']>((config) => new CogniteClient(config)),
  };
}
