import { describe, expect, it } from 'vitest';

import { rawActivity, rawAsset, rawEquipment, rawFile, rawNode, rawTimeSeries, ref } from '@/__mocks__/instances';

import {
  parseActivity,
  parseAsset,
  parseEquipment,
  parseFile,
  parseName,
  parseTimeSeries,
  parseUnitSymbol,
} from './parse';

describe('parseAsset', () => {
  it('maps CogniteAsset properties to asset details', () => {
    const asset = parseAsset(
      rawAsset('pump-1', {
        name: 'Pump 1',
        description: 'Feed pump',
        tags: ['critical'],
        aliases: ['P-101'],
        sourceId: 'SAP-1',
        parent: ref('area-1'),
        assetClass: ref('class-1'),
        type: ref('type-1'),
        path: [ref('root'), ref('area-1'), ref('pump-1')],
      })
    );

    expect(asset).toEqual({
      ref: ref('pump-1'),
      name: 'Pump 1',
      description: 'Feed pump',
      parent: ref('area-1'),
      tags: ['critical'],
      aliases: ['P-101'],
      sourceId: 'SAP-1',
      assetClass: ref('class-1'),
      assetType: ref('type-1'),
      path: [ref('root'), ref('area-1'), ref('pump-1')],
    });
  });

  it('falls back to the external ID and empty lists when properties are missing', () => {
    const asset = parseAsset(rawNode('CogniteAsset', 'bare', { name: null, tags: null, description: '' }));

    expect(asset).toMatchObject({ name: 'bare', tags: [], aliases: [], path: [], description: undefined });
  });

  it('treats a node without CogniteAsset data as empty properties', () => {
    expect(parseAsset({ space: 's', externalId: 'x' }).name).toBe('x');
  });

  it('throws a descriptive error for malformed properties', () => {
    expect(() => parseAsset(rawAsset('bad', { tags: 'not-a-list' }))).toThrow(/Unexpected CogniteAsset data/);
  });
});

describe('parseTimeSeries', () => {
  it('maps type, unit and step flag', () => {
    const series = parseTimeSeries(
      rawTimeSeries('ts-1', { type: 'state', isStep: true, unit: ref('degC', 'cdf_cdm_units'), sourceUnit: 'C' })
    );

    expect(series).toMatchObject({
      type: 'state',
      isStep: true,
      unit: ref('degC', 'cdf_cdm_units'),
      sourceUnit: 'C',
    });
  });

  it('defaults an unknown type to numeric', () => {
    expect(parseTimeSeries(rawNode('CogniteTimeSeries', 'ts-2', { type: 'weird', isStep: null })).type).toBe('numeric');
  });
});

describe('parseActivity', () => {
  it('maps actual and scheduled times', () => {
    const activity = parseActivity(
      rawActivity('wo-1', {
        sourceId: 'WO-1',
        startTime: '2026-01-01T00:00:00.000Z',
        scheduledEndTime: '2026-01-02T00:00:00.000Z',
      })
    );

    expect(activity).toMatchObject({
      sourceId: 'WO-1',
      startTime: '2026-01-01T00:00:00.000Z',
      endTime: undefined,
      scheduledEndTime: '2026-01-02T00:00:00.000Z',
    });
  });
});

describe('parseEquipment', () => {
  it('maps manufacturer, serial number and type', () => {
    const equipment = parseEquipment(
      rawEquipment('eq-1', { manufacturer: 'Acme', serialNumber: 'SN-1', equipmentType: ref('et-1') })
    );

    expect(equipment).toMatchObject({ manufacturer: 'Acme', serialNumber: 'SN-1', equipmentType: ref('et-1') });
  });
});

describe('parseFile', () => {
  it('maps file metadata and upload status', () => {
    const file = parseFile(rawFile('f-1', { mimeType: 'application/pdf', directory: '/docs', isUploaded: false }));

    expect(file).toMatchObject({ mimeType: 'application/pdf', directory: '/docs', isUploaded: false });
  });

  it('treats a missing upload flag as not uploaded', () => {
    expect(parseFile(rawNode('CogniteFile', 'f-2', {})).isUploaded).toBe(false);
  });
});

describe('parseName', () => {
  it('reads the CogniteDescribable name', () => {
    expect(parseName(rawNode('CogniteDescribable', 'c-1', { name: 'Centrifugal pump' }))).toBe('Centrifugal pump');
  });

  it('falls back to the external ID', () => {
    expect(parseName(rawNode('CogniteDescribable', 'c-2', {}))).toBe('c-2');
  });
});

describe('parseUnitSymbol', () => {
  it('prefers the unit symbol', () => {
    expect(parseUnitSymbol(rawNode('CogniteUnit', 'u-1', { name: 'degree Celsius', symbol: '°C' }))).toBe('°C');
  });

  it('falls back to the unit name', () => {
    expect(parseUnitSymbol(rawNode('CogniteUnit', 'u-2', { name: 'bar' }))).toBe('bar');
  });
});
