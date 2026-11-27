import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper } from '@/__mocks__/providers';
import { makeFakeServices } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';

import { OverviewPanel } from './OverviewPanel';

const PUMP = ref('pump');

describe(OverviewPanel.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('shows the asset fields, aliases and tags', async () => {
    services.assets.retrieve.mockResolvedValue({
      ref: PUMP,
      name: 'Pump 101',
      description: 'Feed pump',
      sourceId: 'SAP-101',
      tags: ['critical'],
      aliases: ['P-101'],
      path: [],
      assetClass: ref('class-1'),
    });
    services.labels.getNames.mockResolvedValue(new Map([['test-instances:class-1', 'Centrifugal pump']]));

    render(<OverviewPanel asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText('Pump 101')).toBeInTheDocument();
    expect(screen.getByText('Feed pump')).toBeInTheDocument();
    expect(screen.getByText('SAP-101')).toBeInTheDocument();
    expect(screen.getByText('P-101')).toBeInTheDocument();
    expect(screen.getByText('critical')).toBeInTheDocument();
    expect(await screen.findByText('Centrifugal pump')).toBeInTheDocument();
    // Missing asset type shows an em dash.
    expect(screen.getAllByText('—')).toHaveLength(1);
  });

  it('omits the badge row when there are no tags or aliases', async () => {
    services.assets.retrieve.mockResolvedValue({ ref: PUMP, name: 'Pump 101', tags: [], aliases: [], path: [] });

    render(<OverviewPanel asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText('Pump 101')).toBeInTheDocument();
    expect(screen.getAllByText('—')).toHaveLength(3);
  });

  it('explains when the asset is not found', async () => {
    render(<OverviewPanel asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText('Asset not found')).toBeInTheDocument();
  });
});
