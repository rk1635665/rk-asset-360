import type { CogniteClient } from '@cognite/sdk';

import { CDM_SPACE, CDM_VERSION } from '@/domain/instance';
import type { CdmViewId, InstanceRef } from '@/domain/instance';
import type { RawInstance } from '@/domain/parse';

export const TEST_SPACE = 'test-instances';

type InstancesApi = CogniteClient['instances'];
/** A node exactly as the SDK types it in instances.list/search/retrieve responses. */
export type SdkNode = Awaited<ReturnType<InstancesApi['list']>>['items'][number];
type SdkPropertyValue = NonNullable<NonNullable<SdkNode['properties']>[string][string][string]>;

export function ref(externalId: string, space: string = TEST_SPACE): InstanceRef {
  return { space, externalId };
}

/** Loosely typed node for parser tests (allows nulls, as the API can return them). */
export function rawNode(
  view: CdmViewId,
  externalId: string,
  properties: Record<string, unknown>,
  space: string = TEST_SPACE
): RawInstance {
  return { space, externalId, properties: { [CDM_SPACE]: { [`${view}/${CDM_VERSION}`]: properties } } };
}

/** SDK-typed node for service fakes. */
export function sdkNode(
  view: CdmViewId,
  externalId: string,
  properties: Record<string, SdkPropertyValue>,
  space: string = TEST_SPACE
): SdkNode {
  return {
    instanceType: 'node',
    space,
    externalId,
    version: 1,
    createdTime: 0,
    lastUpdatedTime: 0,
    properties: { [CDM_SPACE]: { [`${view}/${CDM_VERSION}`]: properties } },
  };
}

export function rawAsset(externalId: string, properties: Record<string, SdkPropertyValue> = {}): SdkNode {
  return sdkNode('CogniteAsset', externalId, { name: `Asset ${externalId}`, ...properties });
}

export function rawTimeSeries(externalId: string, properties: Record<string, SdkPropertyValue> = {}): SdkNode {
  return sdkNode('CogniteTimeSeries', externalId, {
    name: `Series ${externalId}`,
    type: 'numeric',
    isStep: false,
    ...properties,
  });
}

export function rawActivity(externalId: string, properties: Record<string, SdkPropertyValue> = {}): SdkNode {
  return sdkNode('CogniteActivity', externalId, { name: `Activity ${externalId}`, ...properties });
}

export function rawEquipment(externalId: string, properties: Record<string, SdkPropertyValue> = {}): SdkNode {
  return sdkNode('CogniteEquipment', externalId, { name: `Equipment ${externalId}`, ...properties });
}

export function rawFile(externalId: string, properties: Record<string, SdkPropertyValue> = {}): SdkNode {
  return sdkNode('CogniteFile', externalId, { name: `File ${externalId}.pdf`, isUploaded: true, ...properties });
}
