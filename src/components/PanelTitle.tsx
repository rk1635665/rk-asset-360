import { CardTitle } from '@cognite/aura/components/card';
import { IconArrowUpRight } from '@tabler/icons-react';
import type { Icon } from '@tabler/icons-react';

import { cn } from '@/lib/utils';

import { HOVER_TRANSITION } from './motion';
import { LINK_TEXT } from './surface';

type PanelTitleProps = { title: string; icon?: Icon; accent?: string; onOpen?: () => void };

/** A block heading with its accent icon; a link that opens the detail dialog when `onOpen` is given. */
export function PanelTitle({ title, icon: TitleIcon, accent, onOpen }: PanelTitleProps) {
  return (
    <CardTitle as="h2">
      <span className="inline-flex items-center gap-2">
        {TitleIcon ? (
          <span className={cn('inline-flex size-7 shrink-0 items-center justify-center rounded-md', accent)}>
            <TitleIcon className="size-4" aria-hidden />
          </span>
        ) : null}
        {onOpen ? (
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={onOpen}
            className={cn('inline-flex items-center gap-1 text-left', LINK_TEXT, HOVER_TRANSITION)}
          >
            {title}
            <IconArrowUpRight className="size-4" aria-hidden />
          </button>
        ) : (
          title
        )}
      </span>
    </CardTitle>
  );
}
