import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useElementWidth } from './useElementWidth';

type Callback = (entries: { contentRect: { width: number } }[]) => void;

class FakeResizeObserver {
  static instances: FakeResizeObserver[] = [];
  readonly callback: Callback;
  observe = vi.fn();
  disconnect = vi.fn();

  constructor(callback: Callback) {
    this.callback = callback;
    FakeResizeObserver.instances.push(this);
  }
}

function Measured() {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  return <div ref={ref}>width {width}</div>;
}

describe(useElementWidth.name, () => {
  const original = globalThis.ResizeObserver;

  beforeEach(() => {
    FakeResizeObserver.instances = [];
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
  });

  afterEach(() => {
    vi.stubGlobal('ResizeObserver', original);
  });

  it('reports the observed width and disconnects on unmount', () => {
    const { unmount } = render(<Measured />);
    const [observer] = FakeResizeObserver.instances;

    expect(screen.getByText('width 0')).toBeInTheDocument();
    expect(observer.observe).toHaveBeenCalledTimes(1);

    act(() => observer.callback([{ contentRect: { width: 412.7 } }]));

    expect(screen.getByText('width 412')).toBeInTheDocument();

    act(() => observer.callback([]));

    expect(screen.getByText('width 412')).toBeInTheDocument();

    unmount();

    expect(observer.disconnect).toHaveBeenCalled();
  });

  it('stays at zero where ResizeObserver is unavailable', () => {
    vi.stubGlobal('ResizeObserver', undefined);

    render(<Measured />);

    expect(screen.getByText('width 0')).toBeInTheDocument();
  });
});
