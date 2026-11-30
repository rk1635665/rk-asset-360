import { useEffect, useState } from 'react';
import type { RefCallback } from 'react';

export type Dismissable<T extends HTMLElement> = {
  /** Put on the element that wraps the popup and its trigger; presses inside it don't dismiss. */
  bindContainer: RefCallback<T>;
  isOpen: boolean;
  open: () => void;
  close: () => void;
};

/**
 * Open/closed state for a floating popup that closes on Escape or a pointer
 * press outside it. Transient UI state, so it stays local (not host-synced).
 */
export function useDismissable<T extends HTMLElement>(initiallyOpen: boolean = true): Dismissable<T> {
  const [container, setContainer] = useState<T | null>(null);
  const [isOpen, setIsOpen] = useState(initiallyOpen);

  useEffect(() => {
    if (!isOpen || !container) return undefined;
    const ownerDocument = container.ownerDocument;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Node && container.contains(target)) return;
      setIsOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    ownerDocument.addEventListener('pointerdown', onPointerDown);
    ownerDocument.addEventListener('keydown', onKeyDown);
    return () => {
      ownerDocument.removeEventListener('pointerdown', onPointerDown);
      ownerDocument.removeEventListener('keydown', onKeyDown);
    };
  }, [container, isOpen]);

  return { bindContainer: setContainer, isOpen, open: () => setIsOpen(true), close: () => setIsOpen(false) };
}
