import { useCallback, useRef, useState } from 'react';
import type { RefCallback } from 'react';

/** Tracks an element's content width with a ResizeObserver; disconnects when the element unmounts. */
export function useElementWidth<T extends Element>(): [RefCallback<T>, number] {
  const [width, setWidth] = useState(0);
  const observer = useRef<ResizeObserver | null>(null);

  const ref = useCallback((node: T | null) => {
    observer.current?.disconnect();
    observer.current = null;
    if (!node || typeof ResizeObserver === 'undefined') return;
    const next = new ResizeObserver(([entry]) => {
      if (entry) setWidth(Math.floor(entry.contentRect.width));
    });
    next.observe(node);
    observer.current = next;
  }, []);

  return [ref, width];
}
