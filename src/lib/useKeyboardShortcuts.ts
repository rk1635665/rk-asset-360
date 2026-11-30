import { useEffect, useRef } from 'react';

export type Shortcut = {
  /** `KeyboardEvent.key`, e.g. "/" or "[". */
  key: string;
  run: () => void;
};

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}

/** Any open pop-up (Aura Dialog renders `role="dialog"`) owns the keyboard until it closes. */
function isDialogOpen(target: Document): boolean {
  return target.querySelector('[role="dialog"], [role="alertdialog"]') !== null;
}

/**
 * Single-key shortcuts for the page. They never fire while the user is typing
 * in a field, holding a modifier or working in a pop-up, so they can't swallow
 * normal input or browser shortcuts, or act on the page behind a dialog.
 * `target` is injectable for tests.
 */
export function useKeyboardShortcuts(shortcuts: Shortcut[], target: Document = document): void {
  // Latest handlers without re-subscribing on every render.
  const latest = useRef(shortcuts);
  useEffect(() => {
    latest.current = shortcuts;
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        isTyping(event.target) ||
        isDialogOpen(target)
      )
        return;
      const shortcut = latest.current.find((candidate) => candidate.key === event.key);
      if (!shortcut) return;
      event.preventDefault();
      shortcut.run();
    };
    target.addEventListener('keydown', onKeyDown);
    return () => target.removeEventListener('keydown', onKeyDown);
  }, [target]);
}
