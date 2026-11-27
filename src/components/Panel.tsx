import { Alert, AlertActions, AlertButton, AlertDescription, AlertTitle } from '@cognite/aura/components/alert';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardHeaderCenter,
  CardHeaderEnd,
  CardTitle,
} from '@cognite/aura/components/card';
import { EmptyState, EmptyStateDescription, EmptyStateTitle } from '@cognite/aura/components/empty-state';
import { Skeleton } from '@cognite/aura/components/skeleton';
import type { ReactNode } from 'react';

import type { PanelStatus } from '@/viewmodels/panelStatus';

type PanelProps = {
  title: string;
  description?: string;
  headerEnd?: ReactNode;
  status: PanelStatus;
  errorMessage?: string;
  onRetry: () => void;
  emptyTitle: string;
  emptyDescription: string;
  className?: string;
  children?: ReactNode;
};

/**
 * Card shell shared by every asset panel. Each panel owns its own loading,
 * empty and error states so one failing data source never blanks the others
 * (FR-015, FR-016).
 */
export function Panel({
  title,
  description,
  headerEnd,
  status,
  errorMessage,
  onRetry,
  emptyTitle,
  emptyDescription,
  className,
  children,
}: PanelProps) {
  return (
    <Card className={className} aria-busy={status === 'loading'}>
      <CardHeader>
        <CardHeaderCenter>
          <CardTitle as="h2">{title}</CardTitle>
          {description ? <CardDescription>{description}</CardDescription> : null}
        </CardHeaderCenter>
        {headerEnd && status === 'ready' ? <CardHeaderEnd>{headerEnd}</CardHeaderEnd> : null}
      </CardHeader>
      <CardContent>
        {status === 'loading' ? (
          <div role="status" aria-label={`Loading ${title.toLowerCase()}`} className="space-y-3">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-2/3" />
          </div>
        ) : null}
        {status === 'error' ? (
          <Alert variant="error">
            <AlertTitle>Couldn&apos;t load {title.toLowerCase()}</AlertTitle>
            <AlertDescription>{errorMessage ?? 'Something went wrong.'}</AlertDescription>
            <AlertActions>
              <AlertButton onClick={onRetry}>Try again</AlertButton>
            </AlertActions>
          </Alert>
        ) : null}
        {status === 'empty' ? (
          <EmptyState type="no-results">
            <EmptyStateTitle as="h3">{emptyTitle}</EmptyStateTitle>
            <EmptyStateDescription>{emptyDescription}</EmptyStateDescription>
          </EmptyState>
        ) : null}
        {status === 'ready' ? children : null}
      </CardContent>
    </Card>
  );
}
