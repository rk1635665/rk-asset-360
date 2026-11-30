import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardHeaderCenter,
  CardHeaderEnd,
} from '@cognite/aura/components/card';
import type { Icon } from '@tabler/icons-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';
import type { PanelStatus } from '@/viewmodels/panelStatus';

import { PanelBody } from './PanelBody';
import { PanelTitle } from './PanelTitle';
import { SURFACE } from './surface';

type PanelProps = {
  title: string;
  description?: string;
  headerEnd?: ReactNode;
  status: PanelStatus;
  errorMessage?: string;
  onRetry: () => void;
  emptyTitle: string;
  emptyDescription: string;
  /**
   * Show the empty case as one line instead of an illustrated empty state, so
   * an empty panel doesn't take as much room as one with data.
   */
  compactEmpty?: boolean;
  /** Content shown under the empty message (for example, suggestions). */
  emptyExtra?: ReactNode;
  /** Icon shown before the title, with a decorative accent (e.g. `bg-decorative-3-background text-decorative-3-foreground`). */
  icon?: Icon;
  accent?: string;
  /** Makes the title a link that opens the block's detail dialog. */
  onOpen?: () => void;
  /** `bare` drops the card chrome and title, for content shown inside a dialog that has its own title. */
  variant?: PanelVariant;
  className?: string;
  children?: ReactNode;
};

export type PanelVariant = 'card' | 'bare';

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
  compactEmpty = false,
  emptyExtra,
  variant = 'card',
  icon,
  accent,
  onOpen,
  className,
  children,
}: PanelProps) {
  const body = (
    <PanelBody
      title={title}
      status={status}
      errorMessage={errorMessage}
      onRetry={onRetry}
      emptyTitle={emptyTitle}
      emptyDescription={emptyDescription}
      compactEmpty={compactEmpty}
      emptyExtra={emptyExtra}
    >
      {children}
    </PanelBody>
  );

  if (variant === 'bare') {
    return (
      <div className={cn('w-full min-w-0 space-y-4', className)} aria-busy={status === 'loading'}>
        {headerEnd && status === 'ready' ? (
          <div className="flex flex-wrap items-center justify-end gap-2">{headerEnd}</div>
        ) : null}
        {body}
      </div>
    );
  }

  return (
    // min-w-0 lets the card shrink inside grid and flex layouts instead of growing to its content.
    <Card className={cn(SURFACE, 'min-w-0', className)} aria-busy={status === 'loading'}>
      <CardHeader>
        <CardHeaderCenter>
          <PanelTitle title={title} icon={icon} accent={accent} onOpen={onOpen} />
          {description ? <CardDescription>{description}</CardDescription> : null}
        </CardHeaderCenter>
        {headerEnd && status === 'ready' ? <CardHeaderEnd>{headerEnd}</CardHeaderEnd> : null}
      </CardHeader>
      <CardContent>
        {/*
          Aura's CardContent lines children up with items-start, which sizes them to their content.
          Constraining the body to the card's width is what lets long titles truncate instead of
          pushing badges and buttons out of the card, whatever the content.
        */}
        <div data-slot="panel-body" className="w-full min-w-0">
          {body}
        </div>
      </CardContent>
    </Card>
  );
}
