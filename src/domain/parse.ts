import { z } from 'zod';

import { CDM_SPACE, CDM_VERSION } from './instance';
import type { CdmViewId, InstanceRef } from './instance';
import type { ActivityInfo, AssetDetails, EquipmentInfo, FileItem, TimeSeriesInfo } from './models';

/** Structural subset of a DMS node as returned by instances.search/list/retrieve. */
export type RawInstance = {
  space: string;
  externalId: string;
  properties?: Record<string, Record<string, Record<string, unknown>>>;
};

const refSchema = z.object({ space: z.string().min(1), externalId: z.string().min(1) });
const optionalText = z
  .string()
  .nullish()
  .transform((value) => (value && value.length > 0 ? value : undefined));
const textList = z
  .array(z.string())
  .nullish()
  .transform((value) => value ?? []);
const optionalRef = refSchema.nullish().transform((value) => value ?? undefined);
const refList = z
  .array(refSchema)
  .nullish()
  .transform((value) => value ?? []);

const describableSchema = z.object({
  name: optionalText,
  description: optionalText,
});

const assetSchema = describableSchema.extend({
  tags: textList,
  aliases: textList,
  sourceId: optionalText,
  parent: optionalRef,
  assetClass: optionalRef,
  type: optionalRef,
  path: refList,
  root: optionalRef,
  source: optionalRef,
  sourceUpdatedTime: optionalText,
});

const timeSeriesSchema = describableSchema.extend({
  type: z.enum(['numeric', 'string', 'state']).catch('numeric'),
  isStep: z.boolean().nullish().transform((value) => value ?? false),
  unit: optionalRef,
  sourceUnit: optionalText,
});

const activitySchema = describableSchema.extend({
  sourceId: optionalText,
  startTime: optionalText,
  endTime: optionalText,
  scheduledStartTime: optionalText,
  scheduledEndTime: optionalText,
});

const equipmentSchema = describableSchema.extend({
  manufacturer: optionalText,
  serialNumber: optionalText,
  equipmentType: optionalRef,
});

const fileSchema = describableSchema.extend({
  mimeType: optionalText,
  directory: optionalText,
  category: optionalRef,
  isUploaded: z.boolean().nullish().transform((value) => value ?? false),
});

const unitSchema = describableSchema.extend({ symbol: optionalText });

function viewProperties(instance: RawInstance, view: CdmViewId): unknown {
  return instance.properties?.[CDM_SPACE]?.[`${view}/${CDM_VERSION}`] ?? {};
}

function parseView<Schema extends z.ZodType>(instance: RawInstance, view: CdmViewId, schema: Schema): z.output<Schema> {
  const result = schema.safeParse(viewProperties(instance, view));
  if (!result.success) {
    throw new Error(`Unexpected ${view} data for ${instance.space}/${instance.externalId}: ${result.error.message}`);
  }
  return result.data;
}

function toRef(instance: RawInstance): InstanceRef {
  return { space: instance.space, externalId: instance.externalId };
}

export function parseAsset(instance: RawInstance): AssetDetails {
  const data = parseView(instance, 'CogniteAsset', assetSchema);
  return {
    ref: toRef(instance),
    name: data.name ?? instance.externalId,
    description: data.description,
    parent: data.parent,
    tags: data.tags,
    aliases: data.aliases,
    sourceId: data.sourceId,
    assetClass: data.assetClass,
    assetType: data.type,
    path: data.path,
    root: data.root,
    source: data.source,
    sourceUpdatedTime: data.sourceUpdatedTime,
  };
}

export function parseTimeSeries(instance: RawInstance): TimeSeriesInfo {
  const data = parseView(instance, 'CogniteTimeSeries', timeSeriesSchema);
  return {
    ref: toRef(instance),
    name: data.name ?? instance.externalId,
    description: data.description,
    type: data.type,
    isStep: data.isStep,
    unit: data.unit,
    sourceUnit: data.sourceUnit,
  };
}

export function parseActivity(instance: RawInstance): ActivityInfo {
  const data = parseView(instance, 'CogniteActivity', activitySchema);
  return {
    ref: toRef(instance),
    name: data.name ?? instance.externalId,
    description: data.description,
    sourceId: data.sourceId,
    startTime: data.startTime,
    endTime: data.endTime,
    scheduledStartTime: data.scheduledStartTime,
    scheduledEndTime: data.scheduledEndTime,
  };
}

export function parseEquipment(instance: RawInstance): EquipmentInfo {
  const data = parseView(instance, 'CogniteEquipment', equipmentSchema);
  return {
    ref: toRef(instance),
    name: data.name ?? instance.externalId,
    description: data.description,
    manufacturer: data.manufacturer,
    serialNumber: data.serialNumber,
    equipmentType: data.equipmentType,
  };
}

export function parseFile(instance: RawInstance): FileItem {
  const data = parseView(instance, 'CogniteFile', fileSchema);
  return {
    ref: toRef(instance),
    name: data.name ?? instance.externalId,
    mimeType: data.mimeType,
    directory: data.directory,
    category: data.category,
    isUploaded: data.isUploaded,
  };
}

/** Name from CogniteDescribable, falling back to the external ID. */
export function parseName(instance: RawInstance): string {
  return parseView(instance, 'CogniteDescribable', describableSchema).name ?? instance.externalId;
}

/** Unit symbol from CogniteUnit, falling back to its name. */
export function parseUnitSymbol(instance: RawInstance): string | undefined {
  const data = parseView(instance, 'CogniteUnit', unitSchema);
  return data.symbol ?? data.name;
}
