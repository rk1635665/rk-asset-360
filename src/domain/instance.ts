import type { CogniteClient } from '@cognite/sdk';

/** Identifies a data modeling node by its instance space and external ID. */
export type InstanceRef = { space: string; externalId: string };

type InstancesApi = CogniteClient['instances'];
export type ViewReference = Parameters<InstancesApi['search']>[0]['view'];
export type FilterDefinition = NonNullable<Parameters<InstancesApi['list']>[0]['filter']>;

/** Cognite Core Data Model coordinates (see SPEC.md › Data Models & CDF Integration). */
export const CDM_SPACE = 'cdf_cdm';
export const CDM_VERSION = 'v1';

export type CdmViewId =
  | 'CogniteAsset'
  | 'CogniteTimeSeries'
  | 'CogniteActivity'
  | 'CogniteEquipment'
  | 'CogniteFile'
  | 'CogniteUnit'
  | 'CogniteDescribable';

export function cdmView(externalId: CdmViewId): ViewReference {
  return { type: 'view', space: CDM_SPACE, externalId, version: CDM_VERSION };
}

/** Property reference used in DMS filters and sorts, e.g. ['cdf_cdm', 'CogniteAsset/v1', 'name']. */
export function cdmProperty(view: CdmViewId, property: string): string[] {
  return [CDM_SPACE, `${view}/${CDM_VERSION}`, property];
}

export function refKey(ref: InstanceRef): string {
  return `${ref.space}:${ref.externalId}`;
}

export function sameRef(a: InstanceRef | null | undefined, b: InstanceRef | null | undefined): boolean {
  if (!a || !b) return false;
  return a.space === b.space && a.externalId === b.externalId;
}

export function isInstanceRef(value: unknown): value is InstanceRef {
  return (
    typeof value === 'object' &&
    value !== null &&
    'space' in value &&
    'externalId' in value &&
    typeof value.space === 'string' &&
    typeof value.externalId === 'string' &&
    value.space.length > 0 &&
    value.externalId.length > 0
  );
}

/** Removes duplicate refs while keeping the first occurrence's order. */
export function uniqueRefs(refs: InstanceRef[]): InstanceRef[] {
  const seen = new Set<string>();
  const result: InstanceRef[] = [];
  for (const ref of refs) {
    const key = refKey(ref);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push({ space: ref.space, externalId: ref.externalId });
  }
  return result;
}

export function chunk<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
}
