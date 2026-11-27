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
        'flex w-full min-w-0 items-center gap-3 rounded-md text-left outline-none focus-visible:shadow-focus-ring',
        className
      )}
      {...props}
    />
  );
}
