import React from 'react';
import { useLanguage, UI_LANGUAGES, UILanguage } from '../i18n';

interface LanguageSwitcherProps {
  variant?: 'header' | 'home';
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ variant = 'header' }) => {
  const { uiLang, setUiLang } = useLanguage();

  if (variant === 'home') {
    return (
      <div className="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-xs">
        <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
          Choose UI Language / भाषा चुनें:
        </label>
        <div className="grid grid-cols-4 gap-1.5">
          {UI_LANGUAGES.map((lang) => {
            const isActive = uiLang === lang.code;
            return (
              <button
                key={lang.code}
                onClick={() => setUiLang(lang.code)}
                className={`min-h-[48px] px-2 py-2 rounded-xl flex flex-col items-center justify-center transition-all ${
                  isActive
                    ? 'bg-teal-700 text-white font-black shadow-md ring-2 ring-teal-500/30 scale-[1.02]'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold border border-slate-200/80'
                }`}
                aria-pressed={isActive}
                aria-label={`Switch language to ${lang.nativeName}`}
              >
                <span className="text-sm font-extrabold leading-none">{lang.label}</span>
                <span className={`text-[10px] mt-0.5 leading-none ${isActive ? 'text-amber-300' : 'text-slate-400'}`}>
                  {lang.nativeName}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Header variant: 4-button bar with minimum 48px touch target
  return (
    <div
      role="group"
      aria-label="UI Language Switcher"
      className="inline-flex items-center bg-teal-950/60 p-0.5 rounded-xl border border-teal-700/60"
    >
      {UI_LANGUAGES.map((lang) => {
        const isActive = uiLang === lang.code;
        return (
          <button
            key={lang.code}
            onClick={() => setUiLang(lang.code)}
            className={`min-h-[48px] min-w-[48px] px-2.5 py-1.5 rounded-lg text-xs font-black transition-all flex items-center justify-center ${
              isActive
                ? 'bg-amber-500 text-slate-950 shadow-sm scale-100'
                : 'text-teal-100 hover:text-white hover:bg-teal-800/60 active:scale-95'
            }`}
            aria-pressed={isActive}
            aria-label={`Switch language to ${lang.nativeName}`}
          >
            <span>{lang.label}</span>
          </button>
        );
      })}
    </div>
  );
};
