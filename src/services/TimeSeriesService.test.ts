import { beforeEach, describe, expect, it } from 'vitest';

import { httpError, makeFakeDatapoints, makeFakeInstances } from '@/__mocks__/cdfClient';
import type { FakeDatapoints, FakeInstances } from '@/__mocks__/cdfClient';
import { rawTimeSeries, ref } from '@/__mocks__/instances';
import { immediateScheduler } from '@/lib/requestScheduler';

import { CdfTimeSeriesService } from './TimeSeriesService';

describe(CdfTimeSeriesService.name, () => {
  let instances: FakeInstances;
  let datapoints: FakeDatapoints;
  let service: CdfTimeSeriesService;

  beforeEach(() => {
    instances = makeFakeInstances();
    datapoints = makeFakeDatapoints();
    service = new CdfTimeSeriesService(instances, datapoints, immediateScheduler);
  });

  describe('listForAsset', () => {
    it('searches CogniteTimeSeries with containsAny on assets and sorts by name', async () => {
      instances.search.mockResolvedValue({
        items: [rawTimeSeries('b', { name: 'Pressure' }), rawTimeSeries('a', { name: 'Flow' })],
      });

      const series = await service.listForAsset(ref('pump'));

      expect(instances.search).toHaveBeenCalledWith({
        view: { type: 'view', space: 'cdf_cdm', externalId: 'CogniteTimeSeries', version: 'v1' },
        instanceType: 'node',
        filter: {
          containsAny: {
            property: ['cdf_cdm', 'CogniteTimeSeries/v1', 'assets'],
            values: [{ space: 'test-instances', externalId: 'pump' }],
          },
        },
        limit: 1000,
      });
      expect(series.items.map((item) => item.name)).toEqual(['Flow', 'Pressure']);
      expect(series.isTruncated).toBe(false);
    });

    it('reports truncation when the search limit is reached', async () => {
      instances.search.mockResolvedValue({
        items: Array.from({ length: 1000 }, (_, index) => rawTimeSeries(`t${index}`)),
      });

      expect((await service.listForAsset(ref('pump'))).isTruncated).toBe(true);
    });

    it('reads a smaller page when asked and reports truncation against it', async () => {
      instances.search.mockResolvedValue({
        items: Array.from({ length: 100 }, (_, index) => rawTimeSeries(`ts${index}`)),
      });

      const series = await service.listForAsset(ref('pump'), 100);

      expect(instances.search).toHaveBeenCalledWith(expect.objectContaining({ limit: 100 }));
      expect(series.isTruncated).toBe(true);
    });

    it('propagates request errors', async () => {
      instances.search.mockRejectedValue(httpError(500));

      await expect(service.listForAsset(ref('pump'))).rejects.toThrow('Request failed');
    });
  });

  describe('getTrends', () => {
    const NOW = Date.UTC(2026, 10, 27, 12);
    const DAY = 24 * 60 * 60 * 1000;

    beforeEach(() => {
      service = new CdfTimeSeriesService(instances, datapoints, immediateScheduler, () => NOW);
    });

    it('reuses latest values passed in instead of fetching them again', async () => {
      const latest = new Map([['test-instances:ts-1', { timestamp: NOW - 1000, value: 5 }]]);

      await service.getTrends([ref('ts-1')], '7d', latest);

      expect(datapoints.retrieveLatest).not.toHaveBeenCalled();
      expect(datapoints.retrieve).toHaveBeenCalledTimes(1);
    });

    it('requests average/min/max aggregates by instanceId for the range ending now', async () => {
      datapoints.retrieveLatest.mockResolvedValue([
        {
          id: 1,
          instanceId: ref('ts-1'),
          isString: false,
          datapoints: [{ timestamp: new Date(NOW - 1000), value: 5 }],
        },
      ]);
      datapoints.retrieve.mockResolvedValue([
        {
          id: 1,
          instanceId: ref('ts-1'),
          isString: false,
          isStep: false,
          datapoints: [{ timestamp: new Date(1000), average: 2, min: 1, max: 3 }],
        },
      ]);

      const trends = await service.getTrends([ref('ts-1'), ref('ts-2')], '30d');

      expect(datapoints.retrieve).toHaveBeenCalledWith({
        items: [
          { instanceId: ref('ts-1'), start: NOW - 30 * DAY, end: NOW },
          { instanceId: ref('ts-2'), start: NOW - 30 * DAY, end: NOW },
        ],
        aggregates: ['average', 'min', 'max'],
        granularity: '6h',
        limit: 1000,
        ignoreUnknownIds: true,
      });
      expect(trends).toEqual([
        {
          ref: ref('ts-1'),
          points: [{ timestamp: 1000, average: 2, min: 1, max: 3 }],
          windowEnd: NOW,
          endsAtLatestData: false,
        },
        { ref: ref('ts-2'), points: [], windowEnd: NOW, endsAtLatestData: false },
      ]);
    });

    it('ends the window at the latest data point when the series has no data in the range', async () => {
      // Arrange: the newest point is 10 days old, older than the 24 h range.
      const last = NOW - 10 * DAY;
      datapoints.retrieveLatest.mockResolvedValue([
        { id: 1, instanceId: ref('old'), isString: false, datapoints: [{ timestamp: new Date(last), value: 7 }] },
      ]);

      // Act
      const [trend] = await service.getTrends([ref('old')], '24h');

      // Assert
      expect(datapoints.retrieve.mock.calls[0][0].items).toEqual([
        { instanceId: ref('old'), start: last + 1 - DAY, end: last + 1 },
      ]);
      expect(trend).toMatchObject({ windowEnd: last + 1, endsAtLatestData: true });
    });

    it('matches results by request order when the API omits instanceId', async () => {
      datapoints.retrieve.mockResolvedValue([
        { id: 1, isString: false, isStep: false, datapoints: [{ timestamp: new Date(1), average: 1 }] },
        { id: 2, isString: false, isStep: false, datapoints: [{ timestamp: new Date(2), average: 2 }] },
      ]);

      const trends = await service.getTrends([ref('a'), ref('b')], '7d');

      expect(trends.map((trend) => trend.points[0]?.average)).toEqual([1, 2]);
    });

    it('does not guess when results without instanceId are missing items', async () => {
      datapoints.retrieve.mockResolvedValue([
        { id: 1, isString: false, isStep: false, datapoints: [{ timestamp: new Date(1), average: 1 }] },
      ]);

      const trends = await service.getTrends([ref('a'), ref('b')], '7d');

      expect(trends.map((trend) => trend.points.length)).toEqual([0, 0]);
    });

    it('returns no trends without a request when there are no series', async () => {
      expect(await service.getTrends([], '7d')).toEqual([]);
      expect(datapoints.retrieve).not.toHaveBeenCalled();
    });

    it('splits more than 100 series into separate requests', async () => {
      const series = Array.from({ length: 150 }, (_, index) => ref(`ts-${index}`));

      await service.getTrends(series, '24h');

      expect(datapoints.retrieve).toHaveBeenCalledTimes(2);
    });

    it('propagates request errors', async () => {
      datapoints.retrieve.mockRejectedValue(httpError(400, 'Bad request'));

      await expect(service.getTrends([ref('ts-1')], '7d')).rejects.toThrow('Bad request');
    });
  });

  describe('getLatest', () => {
    it('reads numeric, string and state latest values keyed by ref', async () => {
      datapoints.retrieveLatest.mockResolvedValue([
        { id: 1, instanceId: ref('num'), isString: false, datapoints: [{ timestamp: new Date(10), value: 4.2 }] },
        { id: 2, instanceId: ref('str'), isString: true, datapoints: [{ timestamp: new Date(20), value: 'OPEN' }] },
        {
          id: 3,
          instanceId: ref('state'),
          isString: false,
          type: 'state',
          datapoints: [{ timestamp: new Date(30), stringValue: 'Running', numericValue: 1 }],
        },
        { id: 4, instanceId: ref('empty'), isString: false, datapoints: [] },
      ]);

      const latest = await service.getLatest([ref('num'), ref('str'), ref('state'), ref('empty')]);

      expect(datapoints.retrieveLatest).toHaveBeenCalledWith(
        [
          { instanceId: ref('num'), before: 'now' },
          { instanceId: ref('str'), before: 'now' },
          { instanceId: ref('state'), before: 'now' },
          { instanceId: ref('empty'), before: 'now' },
        ],
        { ignoreUnknownIds: true }
      );
      expect(latest.get('test-instances:num')).toEqual({ timestamp: 10, value: 4.2 });
      expect(latest.get('test-instances:str')).toEqual({ timestamp: 20, value: 'OPEN' });
      expect(latest.get('test-instances:state')).toEqual({ timestamp: 30, value: 'Running' });
      expect(latest.has('test-instances:empty')).toBe(false);
    });

    it('returns an empty map without a request when there are no series', async () => {
      expect((await service.getLatest([])).size).toBe(0);
      expect(datapoints.retrieveLatest).not.toHaveBeenCalled();
    });

    it('propagates request errors', async () => {
      datapoints.retrieveLatest.mockRejectedValue(httpError(403, 'Forbidden'));

      await expect(service.getLatest([ref('num')])).rejects.toThrow('Forbidden');
    });
  });
});
