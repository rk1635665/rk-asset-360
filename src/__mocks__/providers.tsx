import type { HostAppAPI } from '@cognite/app-sdk';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ComponentType, ReactNode } from 'react';
import { vi } from 'vitest';

import type { AppHostApi } from '@/App';
import { PdfRendererContext } from '@/components/preview/pdfRenderer';
import type { RenderPdf } from '@/components/preview/pdfRenderer';
import { HostActionsContext } from '@/host/hostActions';
import type { HostActions } from '@/host/hostActions';
import { ServicesContext } from '@/services/ServicesContext';
import type { Services } from '@/services/ServicesContext';
import { AssetViewStateProvider } from '@/state/AssetViewStateProvider';
import { DEFAULT_VIEW_MODEL_SETTINGS, ViewModelSettingsContext } from '@/viewmodels/settings';
import type { ViewModelSettings } from '@/viewmodels/settings';

import { makeFakeServices } from './services';

/** Fixed "now" for date-dependent labels: 2026-11-27 12:00 UTC. */
export const TEST_NOW = Date.UTC(2026, 10, 27, 12);

export const TEST_SETTINGS: ViewModelSettings = {
  ...DEFAULT_VIEW_MODEL_SETTINGS,
  searchDebounceMs: 0,
  now: () => TEST_NOW,
};

export function createTestQueryClient(): QueryClient {
  return new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Number.POSITIVE_INFINITY } } });
}

export function makeHostApi(): AppHostApi {
  return {
    syncInternalState: vi.fn<HostAppAPI['syncInternalState']>(() => Promise.resolve(true)),
    navigateExternal: vi.fn<HostAppAPI['navigateExternal']>(() => Promise.resolve(true)),
  };
}

export function makeHostActions(): HostActions {
  return { openExternal: vi.fn<HostActions['openExternal']>(() => Promise.resolve()) };
}

export const renderTestPdf: RenderPdf = ({ name, data }) => (
  <p>
    PDF {name} ({data.byteLength} bytes)
  </p>
);

type WrapperOptions = {
  services?: Services;
  initialState?: string;
  api?: AppHostApi;
  hostActions?: HostActions;
  renderPdf?: RenderPdf;
  settings?: ViewModelSettings;
  queryClient?: QueryClient;
};

/** Wraps a hook or component in every provider the app sets up at runtime. */
export function createWrapper(options: WrapperOptions = {}): ComponentType<{ children: ReactNode }> {
  const services = options.services ?? makeFakeServices();
  const api = options.api ?? makeHostApi();
  const hostActions = options.hostActions ?? makeHostActions();
  const renderPdf = options.renderPdf ?? renderTestPdf;
  const queryClient = options.queryClient ?? createTestQueryClient();
  const settings = options.settings ?? TEST_SETTINGS;

  return function TestProviders({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <ServicesContext.Provider value={services}>
          <HostActionsContext.Provider value={hostActions}>
            <PdfRendererContext.Provider value={renderPdf}>
              <ViewModelSettingsContext.Provider value={settings}>
                <AssetViewStateProvider api={api} initialState={options.initialState}>
                  {children}
                </AssetViewStateProvider>
              </ViewModelSettingsContext.Provider>
            </PdfRendererContext.Provider>
          </HostActionsContext.Provider>
        </ServicesContext.Provider>
      </QueryClientProvider>
    );
  };
}

/** initialState string with an asset already selected. */
export function stateWithAsset(externalId: string, extra: Record<string, unknown> = {}): string {
  return JSON.stringify({ asset: { space: 'test-instances', externalId }, ...extra });
}
