import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MockInstance } from 'vitest';

import { PanelErrorBoundary } from './PanelErrorBoundary';

describe(PanelErrorBoundary.name, () => {
  let consoleError: MockInstance;

  beforeEach(() => {
    // React logs caught render errors; keep the test output clean.
    consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    consoleError.mockRestore();
  });

  it('renders its children when nothing throws', () => {
    render(
      <PanelErrorBoundary title="Equipment">
        <p>All good</p>
      </PanelErrorBoundary>
    );

    expect(screen.getByText('All good')).toBeInTheDocument();
  });

  it('contains a render error, keeps siblings working, and recovers on retry', async () => {
    // Arrange
    let shouldThrow = true;
    function Flaky() {
      if (shouldThrow) throw new Error('Unexpected data');
      return <p>Recovered</p>;
    }
    function Sibling() {
      const [clicks, setClicks] = useState(0);
      return (
        <button type="button" onClick={() => setClicks(clicks + 1)}>
          Sibling {clicks}
        </button>
      );
    }
    render(
      <>
        <PanelErrorBoundary title="Sensor trends">
          <Flaky />
        </PanelErrorBoundary>
        <Sibling />
      </>
    );

    // Assert: contained
    expect(screen.getByText('Sensor trends stopped working')).toBeInTheDocument();
    expect(screen.getByText(/Unexpected data/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Sibling 0' }));
    expect(screen.getByRole('button', { name: 'Sibling 1' })).toBeInTheDocument();

    // Act: retry after the cause is gone
    shouldThrow = false;
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    // Assert: recovered
    expect(screen.getByText('Recovered')).toBeInTheDocument();
  });
});
