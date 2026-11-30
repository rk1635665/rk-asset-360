import type { CogniteClient } from '@cognite/sdk';
import { vi } from 'vitest';

import type { DatapointsClient } from '@/services/TimeSeriesService';

import type { SdkNode } from './instances';

type InstancesApi = CogniteClient['instances'];

export type FakeInstances = {
  search: ReturnType<typeof vi.fn<InstancesApi['search']>>;
  list: ReturnType<typeof vi.fn<InstancesApi['list']>>;
  retrieve: ReturnType<typeof vi.fn<InstancesApi['retrieve']>>;
  aggregate: ReturnType<typeof vi.fn<InstancesApi['aggregate']>>;
};

export type FakeDatapoints = {
  retrieve: ReturnType<typeof vi.fn<DatapointsClient['retrieve']>>;
  retrieveLatest: ReturnType<typeof vi.fn<DatapointsClient['retrieveLatest']>>;
};

export function makeFakeInstances(): FakeInstances {
  return {
    search: vi.fn<InstancesApi['search']>(() => Promise.resolve({ items: [] })),
    list: vi.fn<InstancesApi['list']>(() => Promise.resolve({ items: [] })),
    retrieve: vi.fn<InstancesApi['retrieve']>(() => Promise.resolve({ items: [] })),
    aggregate: vi.fn<InstancesApi['aggregate']>(() => Promise.resolve({ items: [] })),
  };
}

export function makeFakeDatapoints(): FakeDatapoints {
  return {
    retrieve: vi.fn<DatapointsClient['retrieve']>(() => Promise.resolve([])),
    retrieveLatest: vi.fn<DatapointsClient['retrieveLatest']>(() => Promise.resolve([])),
  };
}

type FilesApi = CogniteClient['files'];

export type FakeFiles = {
  getDownloadUrls: ReturnType<typeof vi.fn<FilesApi['getDownloadUrls']>>;
};

export function makeFakeFiles(): FakeFiles {
  return {
    getDownloadUrls: vi.fn<FilesApi['getDownloadUrls']>(() =>
      Promise.resolve([{ instanceId: { space: 'test-instances', externalId: 'f' }, downloadUrl: 'https://files.cognite.test/f' }])
    ),
  };
}

export function listResponse(items: SdkNode[], nextCursor?: string) {
  return { items, nextCursor };
}

/** An error shaped like the SDK's HttpError for a failed request. */
export function httpError(status: number, message: string = 'Request failed'): Error {
  return Object.assign(new Error(message), { status });
}

/** An instances.aggregate response holding one count. */
export function countResponse(value: number) {
  return { items: [{ instanceType: 'node' as const, aggregates: [{ aggregate: 'count' as const, property: 'externalId', value }] }] };
}
