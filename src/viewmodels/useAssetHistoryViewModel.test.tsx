import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper, stateWithAsset } from '@/__mocks__/providers';
import { makeFakeServices } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';

import { useAssetHistoryViewModel } from './useAssetHistoryViewModel';

describe(useAssetHistoryViewModel.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
    services.labels.getNames.mockResolvedValue(new Map([['test-instances:plant', 'Plant']]));
  });

  it('has nowhere to go without history', () => {
    const { result } = renderHook(() => useAssetHistoryViewModel(), { wrapper: createWrapper({ services }) });

    expect(result.current.back).toBeUndefined();
    expect(result.current.forward).toBeUndefined();
    expect(services.labels.getNames).not.toHaveBeenCalled();
  });

  it('names the previous asset, falling back to its external ID', async () => {
    const { result } = renderHook(() => useAssetHistoryViewModel(), {
      wrapper: createWrapper({ services, initialState: stateWithAsset('pump', { back: [ref('plant')] }) }),
    });

    expect(result.current.back).toEqual({ label: 'plant' });
    await waitFor(() => expect(result.current.back).toEqual({ label: 'Plant' }));
  });

  it('moves back and then forward', async () => {
    const { result } = renderHook(() => useAssetHistoryViewModel(), {
      wrapper: createWrapper({ services, initialState: stateWithAsset('pump', { back: [null] }) }),
    });
    expect(result.current.back).toEqual({ label: 'start page' });

    act(() => result.current.goBack());

    expect(result.current.back).toBeUndefined();
    await waitFor(() => expect(result.current.forward).toEqual({ label: 'pump' }));

    act(() => result.current.goForward());

    expect(result.current.forward).toBeUndefined();
  });
});
