import { Button } from '@cognite/aura/components/button';
import { Kbd } from '@cognite/aura/components/kbd';
import { IconArrowLeft, IconArrowRight } from '@tabler/icons-react';

import { useKeyboardShortcuts } from '@/lib/useKeyboardShortcuts';
import { useAssetHistoryViewModel } from '@/viewmodels/useAssetHistoryViewModel';

/** Back and Forward between the assets the user has opened (FR-028). */
export function AssetHistoryNav() {
  const vm = useAssetHistoryViewModel();
  // [ and ] step through the history, like Back and Forward in a browser.
  useKeyboardShortcuts([
    { key: '[', run: vm.goBack },
    { key: ']', run: vm.goForward },
  ]);

  return (
    <nav aria-label="Asset history" className="flex min-w-0 items-center gap-2">
      <Button
        variant="secondary"
        size="sm"
        onClick={vm.goBack}
        disabled={!vm.back}
        title={vm.back ? `Back to ${vm.back.label} ([)` : 'Nothing to go back to'}
        className="max-w-xs"
      >
        <IconArrowLeft aria-hidden />
        {/* Long asset names truncate; the full name is in the tooltip. */}
        <span className="truncate">{vm.back ? `Back to ${vm.back.label}` : 'Back'}</span>
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={vm.goForward}
        disabled={!vm.forward}
        aria-label={vm.forward ? `Forward to ${vm.forward.label}` : 'Forward'}
        title={vm.forward ? `Forward to ${vm.forward.label} (])` : 'Nothing to go forward to'}
      >
        Forward
        <IconArrowRight aria-hidden />
      </Button>
      <span className="hidden text-xs text-muted-foreground xl:inline">
        <Kbd>[</Kbd> <Kbd>]</Kbd>
      </span>
    </nav>
  );
}
