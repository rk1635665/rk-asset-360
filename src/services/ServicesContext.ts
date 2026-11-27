import type { CogniteClient } from '@cognite/sdk';
import { createContext, useContext } from 'react';

import { ThrottledRequestScheduler } from '@/lib/requestScheduler';
import type { RequestScheduler } from '@/lib/requestScheduler';

import { DmsActivityService } from './ActivityService';
import type { ActivityService } from './ActivityService';
import { DmsAssetService } from './AssetService';
import type { AssetService } from './AssetService';
import { DmsEquipmentService } from './EquipmentService';
import type { EquipmentService } from './EquipmentService';
import { DmsFileService } from './FileService';
import type { FetchFn, FileService } from './FileService';
import { DmsLabelService } from './LabelService';
import type { LabelService } from './LabelService';
import { CdfTimeSeriesService } from './TimeSeriesService';
import type { TimeSeriesService } from './TimeSeriesService';

export type Services = {
  assets: AssetService;
  labels: LabelService;
  timeSeries: TimeSeriesService;
  activities: ActivityService;
  equipment: EquipmentService;
  files: FileService;
};

/** The slice of the SDK client the services use. */
export type CdfClient = {
  instances: Pick<CogniteClient['instances'], 'search' | 'list' | 'retrieve'>;
  datapoints: Pick<CogniteClient['datapoints'], 'retrieve' | 'retrieveLatest'>;
  files: Pick<CogniteClient['files'], 'getDownloadUrls'>;
};

export type ServiceOptions = {
  /** Shared by every service so the concurrency cap applies to the whole app (FR-019). */
  scheduler: RequestScheduler;
  fetchFn: FetchFn;
};

const defaultFetch: FetchFn = (url) => fetch(url);

/** Builds the live CDF-backed services from the authenticated SDK client. */
export function createServices(client: CdfClient, options: Partial<ServiceOptions> = {}): Services {
  const scheduler = options.scheduler ?? new ThrottledRequestScheduler();
  const fetchFn = options.fetchFn ?? defaultFetch;
  return {
    assets: new DmsAssetService(client.instances, scheduler),
    labels: new DmsLabelService(client.instances, scheduler),
    timeSeries: new CdfTimeSeriesService(client.instances, client.datapoints, scheduler),
    activities: new DmsActivityService(client.instances, scheduler),
    equipment: new DmsEquipmentService(client.instances, scheduler),
    files: new DmsFileService(client.instances, client.files, fetchFn, scheduler),
  };
}

export const ServicesContext = createContext<Services | null>(null);

export function useServices(): Services {
  const services = useContext(ServicesContext);
  if (!services) throw new Error('useServices must be used inside ServicesContext.Provider');
  return services;
}
