import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { PanelBody } from './PanelBody';
import type { PanelBodyProps } from './PanelBody';

describe(PanelBody.name, () => {
  it('shows the one-line empty message with extra content when compact', () => {
    render(<PanelBody {...props({ status: 'empty', compactEmpty: true, emptyExtra: <p>Suggestions</p> })} />);

    expect(screen.getByText('No documents.')).toBeInTheDocument();
    expect(screen.getByText('Suggestions')).toBeInTheDocument();
  });

  it('falls back to a generic error message', () => {
    render(<PanelBody {...props({ status: 'error' })} />);

    expect(screen.getByText("Couldn't load documents")).toBeInTheDocument();
    expect(screen.getByText('Something went wrong.')).toBeInTheDocument();
  });

  it('renders the content when ready', () => {
    render(<PanelBody {...props({ status: 'ready' })}>Content</PanelBody>);

    expect(screen.getByText('Content')).toBeInTheDocument();
  });
});

function props(overrides: Partial<PanelBodyProps>): PanelBodyProps {
  return {
    title: 'Documents',
    status: 'loading',
    onRetry: vi.fn(),
    emptyTitle: 'No documents',
    emptyDescription: 'Nothing linked.',
    compactEmpty: false,
    ...overrides,
  };
}
