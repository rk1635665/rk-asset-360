import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { browserThemeEnvironment, initialTheme, ThemeContext } from './theme';
import type { Theme, ThemeContextValue, ThemeEnvironment } from './theme';

type ThemeProviderProps = { environment?: ThemeEnvironment; children: ReactNode };

/**
 * Light/dark mode. The choice is a personal preference rather than view state,
 * so it is kept in local storage instead of the shared URL.
 */
export function ThemeProvider({ environment = browserThemeEnvironment, children }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<Theme>(() => initialTheme(environment));

  useEffect(() => {
    environment.apply(theme);
  }, [environment, theme]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      setTheme: (next) => {
        environment.save(next);
        setThemeState(next);
      },
    }),
    [environment, theme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
