import { Alert, AlertActions, AlertButton, AlertDescription } from '@cognite/aura/components/alert';
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@cognite/aura/components/item';
import { Label } from '@cognite/aura/components/label';
import { Loader } from '@cognite/aura/components/loader';
import { Search } from '@cognite/aura/components/search';

import { refKey } from '@/domain/instance';
import { useAssetSearchViewModel } from '@/viewmodels/useAssetSearchViewModel';

import { RowButton } from './RowButton';

/** Find an asset by name, tag or alias (FR-001, FR-002). */
export function AssetSearch() {
  const { query, setQuery, status, results, errorMessage, minSearchLength, retry, select } = useAssetSearchViewModel();

  return (
    <div className="w-full max-w-xl">
      <Label htmlFor="asset-search">Find an asset</Label>
      <Search
        id="asset-search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onClear={() => setQuery('')}
        clearLabel="Clear search"
        placeholder="Name, tag or alias from the shift report"
        autoComplete="off"
      />
      <div aria-live="polite" className="pt-2">
        {status === 'too-short' ? (
          <p className="text-sm text-muted-foreground">Type at least {minSearchLength} characters.</p>
        ) : null}
        {status === 'loading' ? (
          <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <Loader size={16} />
            Searching assets…
          </p>
        ) : null}
        {status === 'error' ? (
          <Alert variant="error">
            <AlertDescription>Search failed: {errorMessage}</AlertDescription>
            <AlertActions>
              <AlertButton onClick={retry}>Try again</AlertButton>
            </AlertActions>
          </Alert>
        ) : null}
        {status === 'empty' ? (
          <p className="text-sm text-muted-foreground">No assets match “{query.trim()}”. Check the spelling or try a tag.</p>
        ) : null}
        {status === 'ready' ? (
          <ItemGroup aria-label="Search results">
            {results.map((result) => (
              <Item key={refKey(result.ref)}>
                <RowButton onClick={() => select(result.ref)}>
                  <ItemContent>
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
      </div>
    </div>
  );
}
