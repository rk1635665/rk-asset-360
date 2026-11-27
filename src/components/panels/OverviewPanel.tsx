import { Badge } from '@cognite/aura/components/badge';

import type { InstanceRef } from '@/domain/instance';
import { useAssetOverviewViewModel } from '@/viewmodels/useAssetOverviewViewModel';

import { Panel } from '../Panel';

const EMPTY_VALUE = '—';

/** Asset overview (FR-003). */
export function OverviewPanel({ asset, className }: { asset: InstanceRef; className?: string }) {
  const { status, asset: details, assetClassName, assetTypeName, errorMessage, retry } = useAssetOverviewViewModel(asset);

  const fields = [
    { label: 'Source ID', value: details?.sourceId },
    { label: 'Asset class', value: assetClassName },
    { label: 'Asset type', value: assetTypeName },
    { label: 'External ID', value: asset.externalId },
  ];

  return (
    <Panel
      title="Overview"
      status={status}
      errorMessage={errorMessage}
      onRetry={retry}
      emptyTitle="Asset not found"
      emptyDescription="It may have been deleted, or you may not have access to it. Search for another asset."
      className={className}
    >
      {details ? (
        <div className="space-y-4">
          <div className="space-y-1">
            <p className="text-xl font-medium">{details.name}</p>
            {details.description ? (
              <p className="max-w-[37.5rem] text-muted-foreground">{details.description}</p>
            ) : null}
          </div>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {fields.map((field) => (
              <div key={field.label}>
                <dt className="text-sm text-muted-foreground">{field.label}</dt>
                <dd className="break-words">{field.value ?? EMPTY_VALUE}</dd>
              </div>
            ))}
          </dl>
          {details.tags.length > 0 || details.aliases.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              {details.aliases.map((alias) => (
                <Badge key={`alias-${alias}`} variant="secondary">
                  {alias}
                </Badge>
              ))}
              {details.tags.map((tag) => (
                <Badge key={`tag-${tag}`} variant="nordic" background>
                  {tag}
                </Badge>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </Panel>
  );
}
