/**
 * A raised block on the grey page: white (light) / card grey (dark), a
 * hairline border and a soft shadow, so every block stands apart. Aura's
 * default card colour matches the page fill, which made blocks blend in.
 */
export const SURFACE = 'rounded-xl border border-default bg-base-background shadow-sm dark:bg-card-background';

/** The page behind the blocks. */
export const PAGE_BACKGROUND = 'bg-medium-background dark:bg-muted-background';

/** Text that behaves as a link: link colour, underline on hover, visible focus. */
export const LINK_TEXT =
  'cursor-pointer rounded-sm text-link-foreground underline-offset-4 outline-none hover:text-link-foreground-hover hover:underline focus-visible:shadow-focus-ring';
