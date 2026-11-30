import { describe, expect, it, vi } from 'vitest';

import type { HierarchyViewModel } from '@/viewmodels/useHierarchyViewModel';

import { childCount } from './hierarchyText';

describe(childCount.name, () => {
  it('uses singular and plural and marks a truncated list', () => {
    expect(childCount(vm(1, false))).toBe('1 child asset');
    expect(childCount(vm(3, false))).toBe('3 child assets');
    expect(childCount(vm(2, true))).toBe('2+ child assets');
  });
});

function vm(count: number, hasMoreChildren: boolean): HierarchyViewModel {
  return {
    status: 'ready',
    assetName: 'Pump',
    ancestors: [],
    children: Array.from({ length: count }, (_, index) => ({
      ref: { space: 's', externalId: `c${index}` },
      name: `Child ${index}`,
    })),
    hasMoreChildren,
    retry: vi.fn(),
    select: vi.fn(),
  };
}
