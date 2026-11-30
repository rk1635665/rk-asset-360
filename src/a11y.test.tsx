import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { stubElementSizeForVirtualLists } from '@/__mocks__/layout';
import { createWrapper, stateWithAsset, TEST_NOW } from '@/__mocks__/providers';
import { listing, makeFakeServices } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';

import { AssetExplorer } from './components/AssetExplorer';

/**
 * Automated WCAG 2.1 A/AA scan of the main screens with axe-core.
 * happy-dom does no layout or painting, so colour contrast can't be measured
 * here; contrast comes from Aura's tokens and needs a check in a real browser.
 */
const AXE_OPTIONS: axe.RunOptions = {
  runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
  rules: { 'color-contrast': { enabled: false } },
};

/**
 * Aura's Search keeps its clear button in the DOM while the field is empty and hides it with
 * `aria-hidden` plus the `invisible` class (visibility: hidden), which also takes it out of the
 * tab order in a browser. happy-dom loads no CSS, so axe would see a focusable element inside
 * aria-hidden. Exclude exactly that hidden addon; everything else is scanned.
 */
const CONTEXT: axe.ElementContext = {
  include: [['body']],
  exclude: [['[data-slot="input-group-addon"][aria-hidden="true"].invisible']],
};

async function violations(): Promise<string[]> {
  const result = await axe.run(CONTEXT, AXE_OPTIONS);
  return result.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`);
}

describe('accessibility (axe)', () => {
  stubElementSizeForVirtualLists();
  let services: FakeServices;

  beforeAll(async () => {
    // The asset view is code-split; load it once so the first test isn't timed on the transform.
    await import('./components/AssetView');
  }, 60_000);

  beforeEach(() => {
    services = makeFakeServices();
    services.assets.retrieve.mockResolvedValue({
      ref: ref('pump'),
      name: 'Pump 101',
      description: 'Centrifugal feed pump',
      tags: ['critical'],
      aliases: ['P-101'],
      path: [ref('plant'), ref('pump')],
    });
    services.assets.listChildren.mockResolvedValue(listing([{ ref: ref('seal'), name: 'Seal' }]));
    services.timeSeries.listForAsset.mockResolvedValue(
      listing([{ ref: ref('flow'), name: 'Flow', type: 'numeric', isStep: false, sourceUnit: 'm3/h' }])
    );
    services.timeSeries.getLatest.mockResolvedValue(new Map([['test-instances:flow', { timestamp: TEST_NOW, value: 4 }]]));
    services.timeSeries.getTrends.mockResolvedValue([
      {
        ref: ref('flow'),
        points: [
          { timestamp: TEST_NOW - 3_600_000, average: 3, min: 2, max: 4 },
          { timestamp: TEST_NOW, average: 4, min: 3, max: 5 },
        ],
        windowEnd: TEST_NOW,
        endsAtLatestData: false,
      },
    ]);
    services.activities.listForAsset.mockResolvedValue(
      listing([{ ref: ref('wo'), name: 'Replace seal', startTime: '2026-11-01T08:00:00Z', endTime: '2026-11-02T08:00:00Z' }])
    );
    services.activities.countForAsset.mockResolvedValue(1);
    services.equipment.listForAsset.mockResolvedValue(listing([{ ref: ref('motor'), name: 'Motor' }]));
    services.files.listForAsset.mockResolvedValue(listing([{ ref: ref('sheet'), name: 'Datasheet.pdf', isUploaded: true }]));
  });

  it('finds no violations on the start page', async () => {
    render(<AssetExplorer />, { wrapper: createWrapper({ services }) });
    await screen.findByRole('heading', { name: 'Find an asset to start' });

    expect(await violations()).toEqual([]);
  });

  it('finds no violations on the asset overview', async () => {
    render(<AssetExplorer />, { wrapper: createWrapper({ services, initialState: stateWithAsset('pump') }) });
    await screen.findByRole('heading', { level: 1, name: 'Pump 101' });
    await screen.findByRole('list', { name: 'Recent activities' });
    await screen.findByText('Datasheet.pdf');

    expect(await violations()).toEqual([]);
  });

  it('finds no violations with the activities dialog open', async () => {
    render(<AssetExplorer />, {
      wrapper: createWrapper({ services, initialState: stateWithAsset('pump', { dialog: 'activities' }) }),
    });
    await screen.findByRole('table', { name: 'Activities' });

    expect(await violations()).toEqual([]);
  });
});
