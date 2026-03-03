import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import en from '../translations/en.json';
import de from '../translations/de.json';

const TranslationContext = createContext(null);

const SUPPORTED_LANGUAGES = ['en', 'de'];
const STORAGE_KEY = 'terracasa_admin_language';
const DEFAULT_LANGUAGE = 'en';

const bundles = { en, de };

export function TranslationProvider({ children }) {
  const [currentLanguage, setCurrentLanguage] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return SUPPORTED_LANGUAGES.includes(stored) ? stored : DEFAULT_LANGUAGE;
    } catch {
      return DEFAULT_LANGUAGE;
    }
  });

  const changeLanguage = useCallback((lang) => {
    if (SUPPORTED_LANGUAGES.includes(lang)) {
      localStorage.setItem(STORAGE_KEY, lang);
      setCurrentLanguage(lang);
    }
  }, []);

  const t = useCallback(
    (key) => {
      const keys = key.split('.');
      let value = bundles[currentLanguage] ?? bundles[DEFAULT_LANGUAGE];
      for (const k of keys) {
        value = value?.[k];
      }
      return typeof value === 'string' ? value : key;
    },
    [currentLanguage]
  );

  const value = {
    t,
    currentLanguage,
    changeLanguage,
    supportedLanguages: SUPPORTED_LANGUAGES,
  };

  return (
    <TranslationContext.Provider value={value}>
      {children}
    </TranslationContext.Provider>
  );
}

export function useTranslation() {
  const ctx = useContext(TranslationContext);
  if (!ctx) throw new Error('useTranslation must be used within TranslationProvider');
  return ctx;
}
