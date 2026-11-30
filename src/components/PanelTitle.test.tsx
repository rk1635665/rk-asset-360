import { IconTool } from '@tabler/icons-react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { PanelTitle } from './PanelTitle';

describe(PanelTitle.name, () => {
  it('is plain text without an action', () => {
    render(<PanelTitle title="Equipment" />);

    expect(screen.getByRole('heading', { name: 'Equipment' })).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('is a link-styled button that opens the detail dialog', async () => {
    const onOpen = vi.fn();
    render(<PanelTitle title="Recent maintenance" icon={IconTool} accent="bg-decorative-4-background" onOpen={onOpen} />);

    const link = screen.getByRole('button', { name: 'Recent maintenance' });
    expect(link).toHaveAttribute('aria-haspopup', 'dialog');

    await userEvent.click(link);

    expect(onOpen).toHaveBeenCalled();
  });
});
