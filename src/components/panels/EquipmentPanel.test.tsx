import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper } from '@/__mocks__/providers';
import { listing, makeFakeServices } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';

import { EquipmentPanel } from './EquipmentPanel';

const PUMP = ref('pump');

describe(EquipmentPanel.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('shows manufacturer, serial number and type', async () => {
    services.equipment.listForAsset.mockResolvedValue(
      listing([
        { ref: ref('motor'), name: 'Motor', manufacturer: 'Acme', serialNumber: 'SN-1', equipmentType: ref('et') },
        { ref: ref('base'), name: 'Base plate', description: 'Steel base' },
        { ref: ref('bolt'), name: 'Bolt' },
      ])
    );
    services.labels.getNames.mockResolvedValue(new Map([['test-instances:et', 'Electric motor']]));

    render(<EquipmentPanel asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText('Acme · S/N SN-1')).toBeInTheDocument();
    expect(await screen.findByText('Electric motor')).toBeInTheDocument();
    expect(screen.getByText('Steel base')).toBeInTheDocument();
    expect(screen.getByText('bolt')).toBeInTheDocument();
    expect(screen.queryByText(/^Showing the first/)).not.toBeInTheDocument();
  });

  it('says when the list hit the server limit', async () => {
    services.equipment.listForAsset.mockResolvedValue(listing([{ ref: ref('motor'), name: 'Motor' }], true));

    render(<EquipmentPanel asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText(/^Showing the first 1 pieces of equipment/)).toBeInTheDocument();
  });

  it('explains when no equipment is linked', async () => {
    render(<EquipmentPanel asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText('No equipment')).toBeInTheDocument();
  });
});
