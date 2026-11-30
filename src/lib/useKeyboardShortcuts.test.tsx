import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useKeyboardShortcuts } from './useKeyboardShortcuts';

function Harness({ onSlash }: { onSlash: () => void }) {
  useKeyboardShortcuts([{ key: '/', run: onSlash }]);
  return <input aria-label="Field" />;
}

describe(useKeyboardShortcuts.name, () => {
  it('runs the matching shortcut and prevents the default action', () => {
    const onSlash = vi.fn();
    render(<Harness onSlash={onSlash} />);

    const event = new KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true });
    document.body.dispatchEvent(event);

    expect(onSlash).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(true);
  });

  it('ignores typing in fields, modifier combinations and other keys', () => {
    const onSlash = vi.fn();
    const { getByLabelText } = render(<Harness onSlash={onSlash} />);

    fireEvent.keyDown(getByLabelText('Field'), { key: '/' });
    fireEvent.keyDown(document.body, { key: '/', ctrlKey: true });
    fireEvent.keyDown(document.body, { key: 'x' });

    expect(onSlash).not.toHaveBeenCalled();
  });

  it('pauses while a dialog is open, so keys never act on the page behind it', () => {
    const onSlash = vi.fn();
    render(<Harness onSlash={onSlash} />);
    const dialog = document.createElement('div');
    dialog.setAttribute('role', 'dialog');
    document.body.append(dialog);

    fireEvent.keyDown(document.body, { key: '/' });
    fireEvent.keyDown(dialog, { key: '/' });
    expect(onSlash).not.toHaveBeenCalled();

    dialog.remove();
    fireEvent.keyDown(document.body, { key: '/' });
    expect(onSlash).toHaveBeenCalledTimes(1);
  });

  it('stops listening when unmounted', () => {
    const onSlash = vi.fn();
    const { unmount } = render(<Harness onSlash={onSlash} />);
    unmount();

    fireEvent.keyDown(document.body, { key: '/' });

    expect(onSlash).not.toHaveBeenCalled();
  });
});
