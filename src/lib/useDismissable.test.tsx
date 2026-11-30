import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useDismissable } from './useDismissable';

function Harness() {
  const { bindContainer, isOpen, open } = useDismissable<HTMLDivElement>();
  return (
    <div>
      <button type="button">Outside</button>
      <div ref={bindContainer}>
        <button type="button" onClick={open}>
          Inside
        </button>
        {isOpen ? <p>Popup</p> : null}
      </div>
    </div>
  );
}

describe(useDismissable.name, () => {
  it('closes on Escape and reopens on demand', () => {
    render(<Harness />);
    expect(screen.getByText('Popup')).toBeInTheDocument();

    act(() => {
      fireEvent.keyDown(document, { key: 'Escape' });
    });
    expect(screen.queryByText('Popup')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Inside' }));
    expect(screen.getByText('Popup')).toBeInTheDocument();
  });

  it('closes on a press outside but not inside', () => {
    render(<Harness />);

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Inside' }));
    expect(screen.getByText('Popup')).toBeInTheDocument();

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Outside' }));
    expect(screen.queryByText('Popup')).not.toBeInTheDocument();
  });

  it('ignores other keys', () => {
    render(<Harness />);

    fireEvent.keyDown(document, { key: 'Enter' });

    expect(screen.getByText('Popup')).toBeInTheDocument();
  });
});
