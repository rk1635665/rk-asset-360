import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { DetailDialog } from './DetailDialog';

describe(DetailDialog.name, () => {
  it('renders nothing while closed', () => {
    render(
      <DetailDialog open={false} onClose={vi.fn()} title="Equipment">
        <p>Body</p>
      </DetailDialog>
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows the title, description and body when open', async () => {
    render(
      <DetailDialog open onClose={vi.fn()} title="Equipment" description="Installed on this asset.">
        <p>Body</p>
      </DetailDialog>
    );

    const dialog = await screen.findByRole('dialog', { name: 'Equipment' });
    expect(dialog).toHaveTextContent('Installed on this asset.');
    expect(dialog).toHaveTextContent('Body');
  });

  it('asks to close from the close button and from Escape', async () => {
    const onClose = vi.fn();
    render(
      <DetailDialog open onClose={onClose} title="Documents" size="document">
        <p>Body</p>
      </DetailDialog>
    );

    await userEvent.click(await screen.findByRole('button', { name: 'Close documents' }));
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(2));
  });
});
