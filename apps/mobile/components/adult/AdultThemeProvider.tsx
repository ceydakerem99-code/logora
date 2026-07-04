import { createContext, useContext, type ReactNode } from 'react';
import { useAdultStore } from '../../stores/adultStore';
import { getAdultTheme, type AdultTheme } from '../../lib/adult/theme';

const AdultThemeContext = createContext<AdultTheme>(getAdultTheme('light'));

export function AdultThemeProvider({ children }: { children: ReactNode }) {
  const themeMode = useAdultStore((s) => s.profile.theme);
  const theme = getAdultTheme(themeMode);
  return (
    <AdultThemeContext.Provider value={theme}>
      {children}
    </AdultThemeContext.Provider>
  );
}

export function useAdultTheme(): AdultTheme {
  return useContext(AdultThemeContext);
}
