import { Alert, AlertActions, AlertButton, AlertDescription, AlertTitle } from '@cognite/aura/components/alert';
import { EmptyState, EmptyStateDescription, EmptyStateTitle } from '@cognite/aura/components/empty-state';
import { Skeleton } from '@cognite/aura/components/skeleton';
import type { ReactNode } from 'react';

import type { PanelStatus } from '@/viewmodels/panelStatus';

export type PanelBodyProps = {
  title: string;
  status: PanelStatus;
  errorMessage?: string;
  onRetry: () => void;
  emptyTitle: string;
  emptyDescription: string;
  compactEmpty: boolean;
  emptyExtra?: ReactNode;
  children?: ReactNode;
};

/** The block's content for each status: loading, error with retry, empty, or the data (FR-016). */
export function PanelBody({
  title,
  status,
  errorMessage,
  onRetry,
  emptyTitle,
  emptyDescription,
  compactEmpty,
  emptyExtra,
  children,
}: PanelBodyProps) {
  if (status === 'loading') {
    return (
      <div role="status" aria-label={`Loading ${title.toLowerCase()}`} className="space-y-3">
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-2/3" />
      </div>
    );
  }
  if (status === 'error') {
    return (
      <Alert variant="error">
        <AlertTitle>Couldn&apos;t load {title.toLowerCase()}</AlertTitle>
        <AlertDescription>{errorMessage ?? 'Something went wrong.'}</AlertDescription>
        <AlertActions>
          <AlertButton onClick={onRetry}>Try again</AlertButton>
        </AlertActions>
      </Alert>
    );
  }
  if (status === 'empty' && compactEmpty) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-base-foreground">{emptyTitle}.</span> {emptyDescription}
        </p>
        {emptyExtra}
      </div>
    );
  }
  if (status === 'empty') {
    return (
      <EmptyState type="no-results">
        <EmptyStateTitle as="h3">{emptyTitle}</EmptyStateTitle>
        <EmptyStateDescription>{emptyDescription}</EmptyStateDescription>
      </EmptyState>
    );
  }
  return <>{children}</>;
}
