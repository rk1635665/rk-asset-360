import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper, makeHostApi, stateWithAsset } from '@/__mocks__/providers';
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

    render(<EquipmentPanel asset={PUMP} variant="bare" />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText(/^Showing the first 1 pieces of equipment/)).toBeInTheDocument();
  });

  it('reads only the first page on the card and the full list in the dialog', async () => {
    services.equipment.listForAsset.mockImplementation((_asset, limit) =>
      Promise.resolve(
        limit === 100
          ? listing([{ ref: ref('motor'), name: 'Motor' }], true)
          : listing([
              { ref: ref('motor'), name: 'Motor' },
              { ref: ref('seal'), name: 'Seal' },
            ])
      )
    );

    const card = render(<EquipmentPanel asset={PUMP} />, { wrapper: createWrapper({ services }) });
    expect(await screen.findByText('Motor')).toBeInTheDocument();
    expect(services.equipment.listForAsset).toHaveBeenCalledTimes(1);
    card.unmount();

    render(<EquipmentPanel asset={PUMP} variant="bare" />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText('Seal')).toBeInTheDocument();
    expect(services.equipment.listForAsset).toHaveBeenLastCalledWith(PUMP, 1000);
    expect(screen.queryByText(/^Showing the first/)).not.toBeInTheDocument();
  });

  it('explains when no equipment is linked', async () => {
    render(<EquipmentPanel asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText('No equipment.')).toBeInTheDocument();
    expect(screen.getByText(/No equipment is linked to this asset in CDF./)).toBeInTheDocument();
  });

  it('lists the first few on the overview card and opens the rest in a dialog', async () => {
    services.equipment.listForAsset.mockResolvedValue(
      listing(Array.from({ length: 5 }, (_, index) => ({ ref: ref(`e${index}`), name: `Equipment ${index}` })))
    );
    const api = makeHostApi();
    render(<EquipmentPanel asset={PUMP} />, {
      wrapper: createWrapper({ services, api, initialState: stateWithAsset('pump') }),
    });

    expect(await screen.findByText('Equipment 2')).toBeInTheDocument();
    expect(screen.queryByText('Equipment 3')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'View all 5 equipment' }));

    expect(vi.mocked(api.syncInternalState)).toHaveBeenLastCalledWith(expect.stringContaining('"dialog":"equipment"'));
  });
});
