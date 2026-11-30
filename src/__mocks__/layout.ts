import { afterAll, beforeAll } from 'vitest';

/**
 * happy-dom does no layout, so every element measures 0×0 and the Aura
 * DataGrid's virtualizer renders no rows. Give elements a size for the tests
 * in the calling file.
 */
export function stubElementSizeForVirtualLists(width: number = 1200, height: number = 800): void {
  const descriptors = {
    clientWidth: Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth'),
    clientHeight: Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientHeight'),
  };

  beforeAll(() => {
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get: () => width });
    Object.defineProperty(HTMLElement.prototype, 'clientHeight', { configurable: true, get: () => height });
  });

  afterAll(() => {
    for (const [name, descriptor] of Object.entries(descriptors)) {
      if (descriptor) Object.defineProperty(HTMLElement.prototype, name, descriptor);
    }
  });
}
