import type { Mock } from 'vitest';
import { vi } from 'vitest';

import type { Listing } from '@/domain/models';
import type { Services } from '@/services/ServicesContext';

type MockedService<Service> = { [Method in keyof Service]: Service[Method] extends (...args: never[]) => unknown ? Mock<Service[Method]> : never };

export type FakeServices = { [Name in keyof Services]: MockedService<Services[Name]> };

/** A listing that didn't hit the server limit. */
export function listing<T>(items: T[], isTruncated: boolean = false): Listing<T> {
  return { items, isTruncated };
}

/** Services that resolve with empty results until a test overrides them. */
export function makeFakeServices(): FakeServices {
  return {
    assets: {
      search: vi.fn<Services['assets']['search']>(() => Promise.resolve([])),
      retrieve: vi.fn<Services['assets']['retrieve']>(() => Promise.resolve(null)),
      listChildren: vi.fn<Services['assets']['listChildren']>(() => Promise.resolve(listing([]))),
    },
    labels: {
      getNames: vi.fn<Services['labels']['getNames']>(() => Promise.resolve(new Map())),
      getUnitSymbols: vi.fn<Services['labels']['getUnitSymbols']>(() => Promise.resolve(new Map())),
    },
    timeSeries: {
      listForAsset: vi.fn<Services['timeSeries']['listForAsset']>(() => Promise.resolve(listing([]))),
      getTrends: vi.fn<Services['timeSeries']['getTrends']>(() => Promise.resolve([])),
      getLatest: vi.fn<Services['timeSeries']['getLatest']>(() => Promise.resolve(new Map())),
    },
    activities: {
      listForAsset: vi.fn<Services['activities']['listForAsset']>(() => Promise.resolve(listing([]))),
      countForAsset: vi.fn<Services['activities']['countForAsset']>(() => Promise.resolve(0)),
    },
    equipment: {
      listForAsset: vi.fn<Services['equipment']['listForAsset']>(() => Promise.resolve(listing([]))),
    },
    files: {
      listForAsset: vi.fn<Services['files']['listForAsset']>(() => Promise.resolve(listing([]))),
      searchByText: vi.fn<Services['files']['searchByText']>(() => Promise.resolve([])),
      getDownloadUrl: vi.fn<Services['files']['getDownloadUrl']>(() => Promise.resolve('https://files.cognite.test/doc')),
      getContent: vi.fn<Services['files']['getContent']>(() => Promise.resolve({ kind: 'unsupported' })),
    },
  };
}

/** A promise that never settles, for asserting loading states. */
export function pending<T>(): Promise<T> {
  return new Promise<T>(() => undefined);
}
