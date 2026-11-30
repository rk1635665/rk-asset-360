import type { InstanceRef } from './instance';

export type AssetSummary = {
  ref: InstanceRef;
  name: string;
  description?: string;
  parent?: InstanceRef;
};

export type AssetDetails = AssetSummary & {
  tags: string[];
  aliases: string[];
  sourceId?: string;
  assetClass?: InstanceRef;
  assetType?: InstanceRef;
  /** Ancestors from the root, as stored in CogniteAsset.path. May include the asset itself last. */
  path: InstanceRef[];
  root?: InstanceRef;
  /** CogniteSourceSystem the asset came from. */
  source?: InstanceRef;
  /** When the asset last changed in its source system (ISO timestamp). */
  sourceUpdatedTime?: string;
};

export type TimeSeriesType = 'numeric' | 'string' | 'state';

export type TimeSeriesInfo = {
  ref: InstanceRef;
  name: string;
  description?: string;
  type: TimeSeriesType;
  isStep: boolean;
  unit?: InstanceRef;
  sourceUnit?: string;
};

export type ActivityInfo = {
  ref: InstanceRef;
  name: string;
  description?: string;
  sourceId?: string;
  startTime?: string;
  endTime?: string;
  scheduledStartTime?: string;
  scheduledEndTime?: string;
};

export type EquipmentInfo = {
  ref: InstanceRef;
  name: string;
  description?: string;
  manufacturer?: string;
  serialNumber?: string;
  equipmentType?: InstanceRef;
};

export type FileItem = {
  ref: InstanceRef;
  name: string;
  mimeType?: string;
  directory?: string;
  category?: InstanceRef;
  isUploaded: boolean;
};

export type Page<T> = { items: T[]; nextCursor?: string };

/** A bounded read; `isTruncated` is true when the server limit was reached and more items may exist. */
export type Listing<T> = { items: T[]; isTruncated: boolean };

export type FilePreviewKind = 'pdf' | 'image' | 'text' | 'unsupported';

export type FileContent =
  | { kind: 'pdf'; data: Uint8Array }
  /** `src` is a data: URL, which the Flows CSP allows for images. */
  | { kind: 'image'; src: string }
  | { kind: 'text'; text: string; isTruncated: boolean }
  | { kind: 'unsupported' };

export type TrendPoint = { timestamp: number; average?: number; min?: number; max?: number };

export type TrendSeries = {
  ref: InstanceRef;
  points: TrendPoint[];
  /** End of the charted window (epoch ms). */
  windowEnd: number;
  /**
   * True when the series has no data in the range ending now, so the window
   * was moved back to end at its latest data point instead.
   */
  endsAtLatestData: boolean;
};

export type LatestValue = { timestamp: number; value: number | string };
