import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { initialTheme, isTheme, useTheme } from './theme';
import type { ThemeEnvironment } from './theme';
import { ThemeProvider } from './ThemeProvider';

describe(ThemeProvider.name, () => {
  it('starts from the saved theme and applies it', () => {
    const environment = makeEnvironment({ saved: 'dark' });

    const { result } = renderHook(() => useTheme(), { wrapper: wrapperFor(environment) });

    expect(result.current.theme).toBe('dark');
    expect(environment.apply).toHaveBeenCalledWith('dark');
  });

  it('saves and applies a new choice', () => {
    const environment = makeEnvironment({});
    const { result } = renderHook(() => useTheme(), { wrapper: wrapperFor(environment) });

    act(() => result.current.setTheme('dark'));

    expect(result.current.theme).toBe('dark');
    expect(environment.save).toHaveBeenCalledWith('dark');
    expect(environment.apply).toHaveBeenLastCalledWith('dark');
  });
});

describe(initialTheme.name, () => {
  it('falls back to the system preference when nothing valid is saved', () => {
    expect(initialTheme(makeEnvironment({ saved: 'blue', prefersDark: true }))).toBe('dark');
    expect(initialTheme(makeEnvironment({}))).toBe('light');
  });
});

describe(isTheme.name, () => {
  it('accepts light and dark only', () => {
    expect(isTheme('light')).toBe(true);
    expect(isTheme('sepia')).toBe(false);
  });
});

function makeEnvironment({ saved = null, prefersDark = false }: { saved?: string | null; prefersDark?: boolean }) {
  return {
    readSaved: vi.fn<ThemeEnvironment['readSaved']>(() => saved),
    save: vi.fn<ThemeEnvironment['save']>(),
    prefersDark: vi.fn<ThemeEnvironment['prefersDark']>(() => prefersDark),
    apply: vi.fn<ThemeEnvironment['apply']>(),
  } satisfies ThemeEnvironment;
}

function wrapperFor(environment: ThemeEnvironment) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <ThemeProvider environment={environment}>{children}</ThemeProvider>;
  };
}
