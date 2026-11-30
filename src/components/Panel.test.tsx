import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { PanelStatus } from '@/viewmodels/panelStatus';

import { Panel } from './Panel';

describe(Panel.name, () => {
  it('renders its content and header action when ready', () => {
    renderPanel('ready');

    expect(screen.getByRole('heading', { name: 'Equipment' })).toBeInTheDocument();
    expect(screen.getByText('Panel body')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Header action' })).toBeInTheDocument();
  });

  it('shows a loading placeholder instead of content', () => {
    renderPanel('loading');

    expect(screen.getByRole('status', { name: 'Loading equipment' })).toBeInTheDocument();
    expect(screen.queryByText('Panel body')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Header action' })).not.toBeInTheDocument();
  });

  it('shows the empty state copy', () => {
    renderPanel('empty');

    expect(screen.getByText('Nothing here')).toBeInTheDocument();
    expect(screen.getByText('Nothing is linked yet.')).toBeInTheDocument();
  });

  it('shows the error with a retry action', async () => {
    const onRetry = vi.fn();
    renderPanel('error', onRetry);

    expect(screen.getByText("Couldn't load equipment")).toBeInTheDocument();
    expect(screen.getByText('Forbidden')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('falls back to a generic error message', () => {
    render(
      <Panel title="Equipment" status="error" onRetry={vi.fn()} emptyTitle="" emptyDescription="" />
    );

    expect(screen.getByText('Something went wrong.')).toBeInTheDocument();
  });

  it('keeps content inside the card, whatever its width', () => {
    // happy-dom does no layout, so check the classes that make long content truncate instead of overflowing.
    const { container } = render(
      <Panel title="Recent maintenance" status="ready" onRetry={vi.fn()} emptyTitle="None" emptyDescription="None">
        <p>{'*** Sikkerhetskritisk instrumentering system *** '.repeat(10)}</p>
      </Panel>
    );

    const body = container.querySelector('[data-slot="panel-body"]');
    expect(body).toHaveClass('w-full', 'min-w-0');
    expect(container.querySelector('[data-slot="card"]')).toHaveClass('min-w-0');
  });
});

function renderPanel(status: PanelStatus, onRetry: () => void = vi.fn()) {
  return render(
    <Panel
      title="Equipment"
      description="Installed parts"
      headerEnd={<button type="button">Header action</button>}
      status={status}
      errorMessage="Forbidden"
      onRetry={onRetry}
      emptyTitle="Nothing here"
      emptyDescription="Nothing is linked yet."
    >
      <p>Panel body</p>
    </Panel>
  );
}
