import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@cognite/aura/components/dialog';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type DetailDialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  /** `wide` for tables and charts, `document` for the file preview. */
  size?: 'wide' | 'document';
  children: ReactNode;
};

const SIZE_CLASSES = {
  wide: 'sm:max-w-6xl',
  document: 'sm:max-w-5xl h-[90vh]',
} as const;

/**
 * Detail views open over the overview instead of replacing it, so the user
 * keeps their place and closes with Esc, the close button or a click outside.
 * The body scrolls on its own; the page behind it doesn't move.
 */
export function DetailDialog({ open, onClose, title, description, size = 'wide', children }: DetailDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(next: boolean) => {
        if (!next) onClose();
      }}
    >
      <DialogContent
        closeButtonLabel={`Close ${title.toLowerCase()}`}
        className={cn('flex max-h-[90vh] flex-col gap-4 overflow-hidden', SIZE_CLASSES[size])}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto pr-1">{children}</div>
      </DialogContent>
    </Dialog>
  );
}
