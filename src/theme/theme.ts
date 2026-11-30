import { createContext, useContext } from 'react';

export type Theme = 'light' | 'dark';

export function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark';
}

/** Browser access the theme needs, injected so tests don't touch the real DOM or storage. */
export type ThemeEnvironment = {
  /** The user's saved choice, if any. */
  readSaved: () => string | null;
  save: (theme: Theme) => void;
  prefersDark: () => boolean;
  /** Applies the theme to the page (Aura reads the `dark` class on <html>). */
  apply: (theme: Theme) => void;
};

const STORAGE_KEY = 'my-asset-360:theme';

/** The live browser environment. */
export const browserThemeEnvironment: ThemeEnvironment = {
  readSaved: () => {
    try {
      return window.localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  },
  save: (theme) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Storage can be blocked in an iframe; the choice then lasts for this session only.
    }
  },
  prefersDark: () => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false,
  apply: (theme) => document.documentElement.classList.toggle('dark', theme === 'dark'),
};

export function initialTheme(environment: ThemeEnvironment): Theme {
  const saved = environment.readSaved();
  if (isTheme(saved)) return saved;
  return environment.prefersDark() ? 'dark' : 'light';
}

export type ThemeContextValue = { theme: Theme; setTheme: (theme: Theme) => void };

export const ThemeContext = createContext<ThemeContextValue>({ theme: 'light', setTheme: () => undefined });

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
