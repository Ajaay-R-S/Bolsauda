import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { en, Translations } from './en';
import { hi } from './hi';
import { ta } from './ta';
import { te } from './te';

export type UILanguage = 'en' | 'hi' | 'ta' | 'te';

export const UI_LANGUAGES: Array<{
  code: UILanguage;
  label: string;
  nativeName: string;
}> = [
  { code: 'en', label: 'EN', nativeName: 'English' },
  { code: 'hi', label: 'हिं', nativeName: 'हिन्दी' },
  { code: 'ta', label: 'தமிழ்', nativeName: 'தமிழ்' },
  { code: 'te', label: 'తెలుగు', nativeName: 'తెలుగు' }
];

const TRANSLATIONS: Record<UILanguage, Translations> = {
  en,
  hi,
  ta,
  te
};

interface LanguageContextType {
  uiLang: UILanguage;
  setUiLang: (lang: UILanguage) => void;
  t: (path: string, params?: Record<string, string | number>) => string;
  translations: Translations;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const STORAGE_KEY = 'bolsauda_ui_lang';

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [uiLang, setUiLangState] = useState<UILanguage>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as UILanguage;
      if (saved && (saved === 'en' || saved === 'hi' || saved === 'ta' || saved === 'te')) {
        return saved;
      }
    } catch {
      // fallback
    }
    return 'en';
  });

  const setUiLang = (lang: UILanguage) => {
    setUiLangState(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  };

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = uiLang;
    }
  }, [uiLang]);

  // Deep property accessor with fallback to English
  const t = (path: string, params?: Record<string, string | number>): string => {
    const keys = path.split('.');
    
    // 1. Try current language
    let current: any = TRANSLATIONS[uiLang];
    for (const key of keys) {
      if (current && typeof current === 'object' && key in current) {
        current = current[key];
      } else {
        current = undefined;
        break;
      }
    }

    // 2. Fall back to English if missing
    if (current === undefined || typeof current !== 'string') {
      let fallback: any = TRANSLATIONS['en'];
      for (const key of keys) {
        if (fallback && typeof fallback === 'object' && key in fallback) {
          fallback = fallback[key];
        } else {
          fallback = undefined;
          break;
        }
      }
      current = typeof fallback === 'string' ? fallback : path;
    }

    // 3. Interpolate parameters like {name}, {count}, etc.
    let text = String(current);
    if (params) {
      for (const [pKey, pVal] of Object.entries(params)) {
        text = text.replace(new RegExp(`\\{${pKey}\\}`, 'g'), String(pVal));
      }
    }
    return text;
  };

  return (
    <LanguageContext.Provider value={{ uiLang, setUiLang, t, translations: TRANSLATIONS[uiLang] }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
