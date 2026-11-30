import { Alert, AlertActions, AlertButton, AlertDescription } from '@cognite/aura/components/alert';
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@cognite/aura/components/item';
import { Kbd } from '@cognite/aura/components/kbd';
import { Label } from '@cognite/aura/components/label';
import { Loader } from '@cognite/aura/components/loader';
import { Search } from '@cognite/aura/components/search';
import { useRef } from 'react';

import { refKey } from '@/domain/instance';
import { useDismissable } from '@/lib/useDismissable';
import { useKeyboardShortcuts } from '@/lib/useKeyboardShortcuts';
import { useAssetSearchViewModel } from '@/viewmodels/useAssetSearchViewModel';
import type { AssetSearchViewModel } from '@/viewmodels/useAssetSearchViewModel';

import { RowButton } from './RowButton';

const RESULTS_POPUP =
  'absolute inset-x-0 top-full z-30 mt-1 max-h-96 overflow-y-auto rounded-lg border border-default bg-popover-background p-2 shadow-lg';

function SearchResults({ vm }: { vm: AssetSearchViewModel }) {
  return (
    <>
      {vm.status === 'too-short' ? (
        <p className="text-sm text-muted-foreground">Type at least {vm.minSearchLength} characters.</p>
      ) : null}
      {vm.status === 'loading' ? (
        <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
          <Loader size={16} />
          Searching assets…
        </p>
      ) : null}
      {vm.status === 'error' ? (
        <Alert variant="error">
          <AlertDescription>Search failed: {vm.errorMessage}</AlertDescription>
          <AlertActions>
            <AlertButton onClick={vm.retry}>Try again</AlertButton>
          </AlertActions>
        </Alert>
      ) : null}
      {vm.status === 'empty' ? (
        <p className="text-sm text-muted-foreground">
          No assets match “{vm.query.trim()}”. Check the spelling or try a tag.
        </p>
      ) : null}
      {vm.status === 'ready' ? (
        <ItemGroup aria-label="Search results">
          {vm.results.map((result) => (
            <Item key={refKey(result.ref)}>
              <RowButton onClick={() => vm.select(result.ref)}>
                <ItemContent className="min-w-0">
                  <ItemTitle>{result.name}</ItemTitle>
                  <ItemDescription>
                    {[result.parentName && `In ${result.parentName}`, result.description].filter(Boolean).join(' · ') ||
                      result.ref.externalId}
                  </ItemDescription>
                </ItemContent>
              </RowButton>
            </Item>
          ))}
        </ItemGroup>
      ) : null}
    </>
  );
}

/** Find an asset by name, tag or alias (FR-001, FR-002). */
export function AssetSearch() {
  const vm = useAssetSearchViewModel();
  const { bindContainer, isOpen, open } = useDismissable<HTMLDivElement>();
  const showResults = vm.status !== 'idle' && isOpen;
  const inputRef = useRef<HTMLInputElement>(null);
  // "/" jumps to the search from anywhere on the page, as in most dashboards.
  useKeyboardShortcuts([{ key: '/', run: () => inputRef.current?.focus() }]);

  return (
    <div ref={bindContainer} className="relative w-full max-w-xl">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor="asset-search">Find an asset</Label>
        <span className="text-xs text-muted-foreground">
          Press <Kbd>/</Kbd> to search
        </span>
      </div>
      <Search
        id="asset-search"
        ref={inputRef}
        value={vm.query}
        onChange={(event) => {
          vm.setQuery(event.target.value);
          open();
        }}
        onFocus={open}
        onClick={open}
        onClear={() => vm.setQuery('')}
        clearLabel="Clear search"
        placeholder="Name, tag or alias from the shift report"
        autoComplete="off"
      />
      {/* Results float over the page so searching never pushes the dashboard down; Esc or a click outside closes them. */}
      <div aria-live="polite" className={showResults ? RESULTS_POPUP : undefined}>
        {showResults ? <SearchResults vm={vm} /> : null}
      </div>
    </div>
  );
}
