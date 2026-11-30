import { refKey } from '@/domain/instance';
import { cn } from '@/lib/utils';
import type { HierarchyViewModel } from '@/viewmodels/useHierarchyViewModel';

import { LINK_TEXT } from '../surface';

import { ChildAssetList } from './ChildAssetList';
import { childCount } from './hierarchyText';

// Spelled out so Tailwind can find the classes.
const INDENT = ['pl-0', 'pl-4', 'pl-8', 'pl-12', 'pl-16', 'pl-20', 'pl-24'] as const;

/** Dialog: the full path as an indented tree, and every child. */
export function HierarchyDetail({ vm }: { vm: HierarchyViewModel }) {
  const levels = [
    ...vm.ancestors.map((ancestor) => ({ ...ancestor, isCurrent: false })),
    { ref: undefined, name: vm.assetName, isCurrent: true },
  ];
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <section aria-label="Path from the root" className="space-y-2">
        <h3 className="text-sm font-medium">Path from the root ({vm.ancestors.length} levels above)</h3>
        <ol className="space-y-1">
          {levels.map((level, depth) => (
            <li
              key={level.ref ? refKey(level.ref) : 'current'}
              className={cn('flex items-center gap-2 text-sm', INDENT[Math.min(depth, INDENT.length - 1)])}
            >
              {depth > 0 ? (
                <span aria-hidden className="text-muted-foreground">
                  └
                </span>
              ) : null}
              {level.isCurrent || !level.ref ? (
                <span className="font-medium" aria-current="page">
                  {level.name}
                </span>
              ) : (
                <button type="button" className={LINK_TEXT} onClick={() => level.ref && vm.select(level.ref)}>
                  {level.name}
                </button>
              )}
            </li>
          ))}
        </ol>
      </section>
      <section aria-label="Children" className="space-y-2">
        <h3 className="text-sm font-medium">{childCount(vm)}</h3>
        {vm.children.length > 0 ? (
          <ChildAssetList vm={vm} />
        ) : (
          <p className="text-sm text-muted-foreground">This asset has no child assets.</p>
        )}
      </section>
    </div>
  );
}
