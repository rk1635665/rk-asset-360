import type { HierarchyViewModel } from '@/viewmodels/useHierarchyViewModel';

/** "3 child assets", with "+" when the read hit the server limit. */
export function childCount(vm: HierarchyViewModel): string {
  const count = vm.children.length;
  return `${count}${vm.hasMoreChildren ? '+' : ''} child ${count === 1 ? 'asset' : 'assets'}`;
}
