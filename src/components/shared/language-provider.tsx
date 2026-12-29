'use client';

import * as React from 'react';

export type Language = 'id' | 'en';

interface LanguageContextValue {
  lang: Language;
  setLang: (next: Language) => void;
  toggleLang: () => void;
  t: (idText: string, enText: string) => string;
}

const STORAGE_KEY = 'portfolio-lang';

const LanguageContext = React.createContext<LanguageContextValue>({
  lang: 'id',
  setLang: () => {},
  toggleLang: () => {},
  t: (idText) => idText,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  React.useEffect(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Abaikan bila localStorage tidak tersedia
    }
    document.documentElement.lang = 'id';
  }, []);

  const value = React.useMemo<LanguageContextValue>(
    () => ({
      lang: 'id',
      setLang: () => {},
      toggleLang: () => {},
      t: (idText) => idText,
    }),
    []
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  return React.useContext(LanguageContext);
}

export function T({ id }: { id: string; en?: string }) {
  return <>{id}</>;
}
