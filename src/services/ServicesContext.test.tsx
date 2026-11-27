import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { makeFakeDatapoints, makeFakeFiles, makeFakeInstances } from '@/__mocks__/cdfClient';
import { ref } from '@/__mocks__/instances';
import { makeFakeServices } from '@/__mocks__/services';
import type { RequestScheduler } from '@/lib/requestScheduler';

import { createServices, ServicesContext, useServices } from './ServicesContext';

describe(createServices.name, () => {
  it('wires every service to the client and routes calls through one shared scheduler', async () => {
    // Arrange
    const instances = makeFakeInstances();
    const datapoints = makeFakeDatapoints();
    const files = makeFakeFiles();
    const scheduler: RequestScheduler = { run: vi.fn((request) => request()) };

    // Act
    const services = createServices({ instances, datapoints, files }, { scheduler, fetchFn: vi.fn() });
    await services.files.listForAsset(ref('pump'));
    await services.timeSeries.getLatest([ref('ts')]);
    await services.equipment.listForAsset(ref('pump'));

    // Assert
    expect(instances.search).toHaveBeenCalledTimes(2);
    expect(datapoints.retrieveLatest).toHaveBeenCalledTimes(1);
    expect(scheduler.run).toHaveBeenCalledTimes(3);
    expect(Object.keys(services).sort()).toEqual(['activities', 'assets', 'equipment', 'files', 'labels', 'timeSeries']);
  });

  it('creates a default scheduler and fetch when none are given', async () => {
    const instances = makeFakeInstances();

    const services = createServices({ instances, datapoints: makeFakeDatapoints(), files: makeFakeFiles() });
    await services.assets.search('pump');

    expect(instances.search).toHaveBeenCalledTimes(1);
  });
});

describe(useServices.name, () => {
  it('returns the provided services', () => {
    const services = makeFakeServices();

    const { result } = renderHook(() => useServices(), {
      wrapper: ({ children }) => <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>,
    });

    expect(result.current).toBe(services);
  });

  it('throws outside the provider', () => {
    // Arrange: silence React's error log for the expected render failure.
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() => renderHook(() => useServices())).toThrow('inside ServicesContext.Provider');
    consoleError.mockRestore();
  });
});
