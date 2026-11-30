import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper } from '@/__mocks__/providers';
import { listing, makeFakeServices, pending } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';

import { useEquipmentPanelViewModel } from './useEquipmentPanelViewModel';

describe(useEquipmentPanelViewModel.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('is loading while equipment is fetched', () => {
    services.equipment.listForAsset.mockReturnValue(pending());

    const { result } = renderHook(() => useEquipmentPanelViewModel(ref('pump')), {
      wrapper: createWrapper({ services }),
    });

    expect(result.current.status).toBe('loading');
  });

  it('returns equipment with type names', async () => {
    services.equipment.listForAsset.mockResolvedValue(
      listing([
        { ref: ref('motor'), name: 'Motor', equipmentType: ref('et-motor') },
        { ref: ref('base'), name: 'Base plate' },
      ])
    );
    services.labels.getNames.mockResolvedValue(new Map([['test-instances:et-motor', 'Electric motor']]));

    const { result } = renderHook(() => useEquipmentPanelViewModel(ref('pump')), {
      wrapper: createWrapper({ services }),
    });

    await waitFor(() => expect(result.current.items[0]?.equipmentTypeName).toBe('Electric motor'));
    expect(result.current.status).toBe('ready');
    expect(result.current.items[1].equipmentTypeName).toBeUndefined();
    expect(result.current.isTruncated).toBe(false);
  });

  it('passes on that the list hit the server limit', async () => {
    services.equipment.listForAsset.mockResolvedValue(listing([{ ref: ref('motor'), name: 'Motor' }], true));

    const { result } = renderHook(() => useEquipmentPanelViewModel(ref('pump')), {
      wrapper: createWrapper({ services }),
    });

    await waitFor(() => expect(result.current.isTruncated).toBe(true));
  });

  it('is empty when there is no equipment', async () => {
    const { result } = renderHook(() => useEquipmentPanelViewModel(ref('pump')), {
      wrapper: createWrapper({ services }),
    });

    await waitFor(() => expect(result.current.status).toBe('empty'));
  });

  it('reports errors and retries', async () => {
    services.equipment.listForAsset.mockRejectedValueOnce(new Error('Forbidden')).mockResolvedValueOnce(listing([]));

    const { result } = renderHook(() => useEquipmentPanelViewModel(ref('pump')), {
      wrapper: createWrapper({ services }),
    });

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.errorMessage).toBe('Forbidden');

    act(() => result.current.retry());

    await waitFor(() => expect(result.current.status).toBe('empty'));
  });
});
