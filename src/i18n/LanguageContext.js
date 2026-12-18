import React, { createContext, useCallback, useContext, useEffect } from 'react';
import useLocalStorageState from 'use-local-storage-state';
import translations from './translations';
import { STORAGE_KEYS } from '../constants/gameConfig';

const DEFAULT_LANGUAGE = 'nl';

const LanguageContext = createContext(null);

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useLocalStorageState(STORAGE_KEYS.LANGUAGE, {
    defaultValue: DEFAULT_LANGUAGE,
  });

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const t = useCallback((key, params = {}) => {
    const text = translations[language]?.[key] ?? translations[DEFAULT_LANGUAGE][key] ?? key;
    return text.replace(/\{(\w+)\}/g, (match, name) => (name in params ? params[name] : match));
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useTranslation = () => useContext(LanguageContext);
