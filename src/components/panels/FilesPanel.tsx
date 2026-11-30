import { Badge } from '@cognite/aura/components/badge';
import { Button } from '@cognite/aura/components/button';
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@cognite/aura/components/item';
import { Skeleton } from '@cognite/aura/components/skeleton';
import { IconFileText } from '@tabler/icons-react';

import { refKey, sameRef } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import { useAssetViewState } from '@/state/viewStateContext';
import { useFilesPanelViewModel } from '@/viewmodels/useFilesPanelViewModel';
import type { FileRow, FilesPanelViewModel } from '@/viewmodels/useFilesPanelViewModel';

import { LimitNote } from '../LimitNote';
import { Panel } from '../Panel';
import type { PanelVariant } from '../Panel';

import { CARD_ITEM_COUNT } from './limits';

function FileList({ label, files, vm }: { label: string; files: FileRow[]; vm: FilesPanelViewModel }) {
  return (
    <ItemGroup aria-label={label}>
      {files.map((file) => (
        <Item key={refKey(file.ref)} selected={sameRef(file.ref, vm.openFile?.ref)}>
          <ItemContent className="min-w-0">
            <ItemTitle className="block truncate">{file.name}</ItemTitle>
            <ItemDescription className="truncate">
              {[file.categoryName, file.mimeType, file.directory].filter(Boolean).join(' · ') || file.ref.externalId}
            </ItemDescription>
          </ItemContent>
          {file.isUploaded ? (
            <Button size="sm" variant="ghost" onClick={() => vm.open(file)} aria-label={`Preview ${file.name}`}>
              Preview
            </Button>
          ) : (
            <Badge variant="archived">Not uploaded</Badge>
          )}
        </Item>
      ))}
    </ItemGroup>
  );
}

function ViewAll({ count }: { count: number }) {
  const { openDialog } = useAssetViewState();
  return (
    <Button variant="secondary" size="sm" className="w-full" onClick={() => openDialog('files')}>
      View all {count} documents
    </Button>
  );
}

function RelatedFiles({ vm, limit }: { vm: FilesPanelViewModel; limit?: number }) {
  const { related } = vm;
  if (related.status === 'idle') return null;
  const shown = limit === undefined ? related.items : related.items.slice(0, limit);
  return (
    <section aria-label="Possibly related documents" className="space-y-2">
      <h3 className="text-sm font-medium">Possibly related</h3>
      {related.status === 'loading' ? (
        <div role="status" aria-label="Looking for related documents" className="space-y-2">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-2/3" />
        </div>
      ) : null}
      {related.status === 'error' ? (
        <p className="text-sm text-muted-foreground">Couldn&apos;t look for related documents.</p>
      ) : null}
      {related.status === 'ready' && related.items.length === 0 ? (
        <p className="text-sm text-muted-foreground">No documents mention {related.searchText} either.</p>
      ) : null}
      {related.status === 'ready' && related.items.length > 0 ? (
        <>
          <p className="text-sm text-muted-foreground">
            Not linked to this asset, but their name or description mentions {related.searchText}.
          </p>
          <FileList label="Possibly related documents" files={shown} vm={vm} />
          {limit !== undefined && related.items.length > limit ? <ViewAll count={related.items.length} /> : null}
        </>
      ) : null}
    </section>
  );
}

/**
 * Documents linked to the asset, with suggestions when none are (FR-013,
 * FR-023). Previews open in their own dialog (FR-014).
 */
export function FilesPanel({
  asset,
  variant = 'card',
  className,
}: {
  asset: InstanceRef;
  variant?: PanelVariant;
  className?: string;
}) {
  // In a pop-up the panel lists everything, so it asks for the full read.
  const vm = useFilesPanelViewModel(asset, variant === 'bare' ? 'full' : 'overview');
  const { openDialog } = useAssetViewState();
  const limit = variant === 'card' ? CARD_ITEM_COUNT : undefined;
  const items = limit === undefined ? vm.items : vm.items.slice(0, limit);

  return (
    <Panel
      title="Documents"
      icon={IconFileText}
      accent="bg-decorative-1-background text-decorative-1-foreground"
      onOpen={variant === 'card' ? () => openDialog('files') : undefined}
      description={variant === 'card' && vm.items.length > 0 ? `${vm.items.length} linked` : undefined}
      status={vm.status}
      errorMessage={vm.errorMessage}
      onRetry={vm.retry}
      emptyTitle="No documents linked"
      emptyDescription="No files are linked to this asset in CDF."
      compactEmpty
      emptyExtra={<RelatedFiles vm={vm} limit={limit} />}
      variant={variant}
      className={className}
    >
      <div className="space-y-3">
        {vm.isTruncated && variant === 'bare' ? <LimitNote shown={vm.items.length} noun="documents" /> : null}
        <FileList label="Documents" files={items} vm={vm} />
        {limit !== undefined && vm.items.length > limit ? <ViewAll count={vm.items.length} /> : null}
      </div>
    </Panel>
  );
}
