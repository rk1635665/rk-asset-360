import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper, makeHostApi } from '@/__mocks__/providers';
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
    services.assets.retrieve.mockResolvedValue({ ref: PUMP, name: 'Pump 101', tags: [], aliases: [], path: [ref('plant'), PUMP] });
    services.assets.listChildren.mockResolvedValue(listing([{ ref: ref('seal'), name: 'Seal', description: 'Mechanical seal' }]));
    services.labels.getNames.mockResolvedValue(new Map([['test-instances:plant', 'Plant']]));
    const api = makeHostApi();
    render(<HierarchyPanel asset={PUMP} />, { wrapper: createWrapper({ services, api }) });

    await userEvent.click(await screen.findByRole('button', { name: 'Plant' }));

    expect(vi.mocked(api.syncInternalState)).toHaveBeenLastCalledWith(expect.stringContaining('"externalId":"plant"'));

    await userEvent.click(screen.getByRole('button', { name: /Seal/ }));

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

    expect(await screen.findByText('No parent or child assets')).toBeInTheDocument();
  });
});
