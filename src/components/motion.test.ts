import { describe, expect, it } from 'vitest';

import { enterMotion } from './motion';

describe(enterMotion.name, () => {
  it('only animates when motion is allowed', () => {
    expect(enterMotion().split(' ').every((name) => name.startsWith('motion-safe:'))).toBe(true);
  });

  it('staggers by 33 ms and caps the delay', () => {
    expect(enterMotion(1)).toContain('motion-safe:delay-33');
    expect(enterMotion(99)).toContain('motion-safe:delay-231');
    expect(enterMotion(-1)).toContain('motion-safe:delay-0');
  });
});
