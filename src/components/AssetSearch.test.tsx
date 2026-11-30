import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper } from '@/__mocks__/providers';
import { makeFakeServices, pending } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';

import { AssetSearch } from './AssetSearch';

describe(AssetSearch.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('asks for more characters for a one-letter query', async () => {
    render(<AssetSearch />, { wrapper: createWrapper({ services }) });

    await userEvent.type(screen.getByLabelText('Find an asset'), 'p');

    expect(screen.getByText('Type at least 2 characters.')).toBeInTheDocument();
  });

  it('shows progress while searching', async () => {
    services.assets.search.mockReturnValue(pending());
    render(<AssetSearch />, { wrapper: createWrapper({ services }) });

    await userEvent.type(screen.getByLabelText('Find an asset'), 'pump');

    expect(await screen.findByText('Searching assets…')).toBeInTheDocument();
  });

  it('lists results with parent and description', async () => {
    services.assets.search.mockResolvedValue([
      { ref: ref('p-1'), name: 'Pump 1', description: 'Feed pump', parent: ref('area') },
      { ref: ref('p-2'), name: 'Pump 2' },
    ]);
    services.labels.getNames.mockResolvedValue(new Map([['test-instances:area', 'Area 1']]));
    render(<AssetSearch />, { wrapper: createWrapper({ services }) });

    await userEvent.type(screen.getByLabelText('Find an asset'), 'pump');

    expect(await screen.findByText('In Area 1 · Feed pump')).toBeInTheDocument();
    expect(screen.getByText('p-2')).toBeInTheDocument();
  });

  it('closes the results on Escape or a click outside, and reopens them on focus', async () => {
    services.assets.search.mockResolvedValue([{ ref: ref('p-1'), name: 'Pump 1' }]);
    render(
      <>
        <button type="button">Elsewhere</button>
        <AssetSearch />
      </>,
      { wrapper: createWrapper({ services }) }
    );
    const input = screen.getByLabelText('Find an asset');
    await userEvent.type(input, 'pump');
    expect(await screen.findByRole('list', { name: 'Search results' })).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('list', { name: 'Search results' })).not.toBeInTheDocument();

    await userEvent.click(input);
    expect(await screen.findByRole('list', { name: 'Search results' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Elsewhere' }));
    expect(screen.queryByRole('list', { name: 'Search results' })).not.toBeInTheDocument();
  });

  it('jumps to the search with the / shortcut', async () => {
    render(
      <>
        <button type="button">Elsewhere</button>
        <AssetSearch />
      </>,
      { wrapper: createWrapper({ services }) }
    );
    screen.getByRole('button', { name: 'Elsewhere' }).focus();

    await userEvent.keyboard('/');

    expect(screen.getByLabelText('Find an asset')).toHaveFocus();
  });

  it('explains when nothing matches', async () => {
    render(<AssetSearch />, { wrapper: createWrapper({ services }) });

    await userEvent.type(screen.getByLabelText('Find an asset'), 'zzz');

    expect(await screen.findByText(/No assets match “zzz”/)).toBeInTheDocument();
  });

  it('shows a search error with retry', async () => {
    // Every keystroke past the minimum length searches, so fail all of them.
    services.assets.search.mockRejectedValue(new Error('Too many requests'));
    render(<AssetSearch />, { wrapper: createWrapper({ services }) });

    await userEvent.type(screen.getByLabelText('Find an asset'), 'pump');

    expect(await screen.findByText('Search failed: Too many requests')).toBeInTheDocument();

    services.assets.search.mockResolvedValue([]);
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText(/No assets match/)).toBeInTheDocument();
  });

  it('clears the query', async () => {
    render(<AssetSearch />, { wrapper: createWrapper({ services }) });
    const input = screen.getByLabelText('Find an asset');
    await userEvent.type(input, 'pump');

    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));

    expect(input).toHaveValue('');
  });
});
