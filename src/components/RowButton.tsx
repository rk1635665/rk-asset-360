import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

/**
 * Full-width button that fills an Aura Item row, for rows that navigate.
 * Aura's Button has a fixed height, so it can't hold a two-line title and description.
 */
export function RowButton({ className, type = 'button', ...props }: ComponentProps<'button'>) {
  return (
    <button
      type={type}
      className={cn(
        // Rows that navigate read as links: the title takes the link colour and an underline on hover.
        'flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-md text-left outline-none focus-visible:shadow-focus-ring',
        '[&:hover_[data-slot=item-title]]:text-link-foreground [&:hover_[data-slot=item-title]]:underline [&:hover_[data-slot=item-title]]:underline-offset-4',
        className
      )}
      {...props}
    />
  );
}
