import { Badge } from '@cognite/aura/components/badge';
import { Button } from '@cognite/aura/components/button';
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@cognite/aura/components/item';

import { refKey, sameRef } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import { useFilesPanelViewModel } from '@/viewmodels/useFilesPanelViewModel';

import { LimitNote } from '../LimitNote';
import { Panel } from '../Panel';
import { DocumentPreview } from '../preview/DocumentPreview';

/** Documents linked to the asset, with in-app preview (FR-013, FR-014). */
export function FilesPanel({ asset, className }: { asset: InstanceRef; className?: string }) {
  const vm = useFilesPanelViewModel(asset);

  return (
    <Panel
      title="Documents"
      status={vm.status}
      errorMessage={vm.errorMessage}
      onRetry={vm.retry}
      emptyTitle="No documents"
      emptyDescription="No files are linked to this asset in CDF."
      className={className}
    >
      <div className="space-y-4">
        {vm.isTruncated ? <LimitNote shown={vm.items.length} noun="documents" /> : null}
        <ItemGroup aria-label="Documents">
          {vm.items.map((file) => (
            <Item key={refKey(file.ref)} selected={sameRef(file.ref, vm.openFile?.ref)}>
              <ItemContent>
                <ItemTitle>{file.name}</ItemTitle>
                <ItemDescription>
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
        {vm.openFile ? (
          <section aria-label={`Preview of ${vm.openFile.name}`} className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <h3 className="truncate font-medium">{vm.openFile.name}</h3>
              <Button size="sm" variant="secondary" onClick={vm.close}>
                Close preview
              </Button>
            </div>
            <div className="h-150 overflow-hidden rounded-md border border-border">
              <DocumentPreview key={refKey(vm.openFile.ref)} file={vm.openFile} />
            </div>
          </section>
        ) : null}
      </div>
    </Panel>
  );
}
