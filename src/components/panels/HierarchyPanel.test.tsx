import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper, makeHostApi, stateWithAsset } from '@/__mocks__/providers';
import { listing, makeFakeServices } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';

import { HierarchyPanel } from './HierarchyPanel';

const PUMP = ref('pump');

describe(HierarchyPanel.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('navigates to an ancestor or a child', async () => {
    services.assets.retrieve.mockResolvedValue({
      ref: PUMP,
      name: 'Pump 101',
      tags: [],
      aliases: [],
      path: [ref('plant'), PUMP],
    });
    services.assets.listChildren.mockResolvedValue(
      listing([{ ref: ref('seal'), name: 'Seal', description: 'Mechanical seal' }])
    );
    services.labels.getNames.mockResolvedValue(new Map([['test-instances:plant', 'Plant']]));
    const api = makeHostApi();
    render(<HierarchyPanel asset={PUMP} />, { wrapper: createWrapper({ services, api }) });

    await userEvent.click(await screen.findByRole('button', { name: 'Plant' }));

    expect(vi.mocked(api.syncInternalState)).toHaveBeenLastCalledWith(expect.stringContaining('"externalId":"plant"'));

    await userEvent.click(screen.getByRole('button', { name: 'Open Seal' }));

    expect(vi.mocked(api.syncInternalState)).toHaveBeenLastCalledWith(expect.stringContaining('"externalId":"seal"'));
    expect(screen.getByText('1 child asset')).toBeInTheDocument();
    expect(screen.getByText('Mechanical seal')).toBeInTheDocument();
  });

  it('counts children with a plus when the list hit the server limit', async () => {
    services.assets.retrieve.mockResolvedValue({ ref: PUMP, name: 'Pump 101', tags: [], aliases: [], path: [PUMP] });
    services.assets.listChildren.mockResolvedValue(
      listing(
        [
          { ref: ref('a'), name: 'A' },
          { ref: ref('b'), name: 'B' },
        ],
        true
      )
    );

    render(<HierarchyPanel asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText('2+ child assets')).toBeInTheDocument();
  });

  it('explains when the asset has no hierarchy', async () => {
    services.assets.retrieve.mockResolvedValue({ ref: PUMP, name: 'Pump 101', tags: [], aliases: [], path: [] });

    render(<HierarchyPanel asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText('No parent or child assets.')).toBeInTheDocument();
  });

  it('shows the first few children on the card and opens the full hierarchy in a dialog', async () => {
    services.assets.retrieve.mockResolvedValue({ ref: PUMP, name: 'Pump 101', tags: [], aliases: [], path: [PUMP] });
    services.assets.listChildren.mockResolvedValue(
      listing(Array.from({ length: 5 }, (_, index) => ({ ref: ref(`c${index}`), name: `Child ${index}` })))
    );
    const api = makeHostApi();
    render(<HierarchyPanel asset={PUMP} />, {
      wrapper: createWrapper({ services, api, initialState: stateWithAsset('pump') }),
    });

    expect(await screen.findByText('Child 2')).toBeInTheDocument();
    expect(screen.queryByText('Child 3')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'View all 5 child assets' }));

    expect(vi.mocked(api.syncInternalState)).toHaveBeenLastCalledWith(expect.stringContaining('"dialog":"hierarchy"'));
  });

  it('shows the full path as a tree and every child in the detail view', async () => {
    services.assets.retrieve.mockResolvedValue({
      ref: PUMP,
      name: 'Pump 101',
      tags: [],
      aliases: [],
      path: [ref('plant'), ref('area'), PUMP],
    });
    services.assets.listChildren.mockResolvedValue(
      listing(Array.from({ length: 5 }, (_, index) => ({ ref: ref(`c${index}`), name: `Child ${index}` })))
    );
    services.labels.getNames.mockResolvedValue(
      new Map([
        ['test-instances:plant', 'Plant'],
        ['test-instances:area', 'Area'],
      ])
    );
    const api = makeHostApi();
    render(<HierarchyPanel asset={PUMP} variant="bare" />, { wrapper: createWrapper({ services, api }) });

    const path = await screen.findByRole('region', { name: 'Path from the root' });
    expect(await within(path).findByRole('button', { name: 'Area' })).toBeInTheDocument();
    expect(within(path).getByText('Pump 101')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('Child 4')).toBeInTheDocument();

    await userEvent.click(within(path).getByRole('button', { name: 'Plant' }));

    expect(vi.mocked(api.syncInternalState)).toHaveBeenLastCalledWith(expect.stringContaining('"externalId":"plant"'));
  });

  it('says when the detail view has no children', async () => {
    services.assets.retrieve.mockResolvedValue({
      ref: PUMP,
      name: 'Pump 101',
      tags: [],
      aliases: [],
      path: [ref('plant'), PUMP],
    });

    render(<HierarchyPanel asset={PUMP} variant="bare" />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText('This asset has no child assets.')).toBeInTheDocument();
  });
});
