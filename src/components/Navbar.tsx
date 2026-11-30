import React from 'react';
import { Volume2, VolumeX, ArrowLeft, Sparkles } from 'lucide-react';
import { ScreenType } from '../types';
import { useLanguage } from '../i18n';
import { LanguageSwitcher } from './LanguageSwitcher';

interface NavbarProps {
  currentScreen: ScreenType;
  onNavigate: (screen: ScreenType) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenDemoSelector: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentScreen,
  onNavigate,
  soundEnabled,
  onToggleSound,
  onOpenDemoSelector
}) => {
  const { t } = useLanguage();

  return (
    <header className="sticky top-0 z-40 bg-teal-800 text-white shadow-md border-b border-teal-900/40">
      <div className="max-w-md mx-auto px-3 py-2 flex flex-col gap-2">
        {/* Top Row: Brand & Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {currentScreen !== 'home' ? (
              <button
                onClick={() => onNavigate('home')}
                className="min-h-[48px] min-w-[48px] -ml-2 rounded-xl flex items-center justify-center hover:bg-teal-700 active:bg-teal-900 transition-colors"
                aria-label={t('nav.back')}
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
            ) : (
              <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center font-black text-slate-900 shadow-sm text-lg">
                ब
              </div>
            )}

            <div>
              <h1 className="font-extrabold text-lg leading-tight tracking-tight flex items-center gap-1.5">
                <span>BolSauda</span>
              </h1>
              <p className="text-[11px] text-teal-100 font-medium leading-none">
                {t('nav.tagline')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={onOpenDemoSelector}
              className="min-h-[48px] flex items-center gap-1 px-3 py-2 rounded-xl bg-teal-700/80 hover:bg-teal-600 text-amber-300 text-xs font-bold border border-amber-400/40 active:scale-95 transition-transform"
              title="Demo Deals & Scripts"
            >
              <Sparkles className="w-4 h-4" />
              <span>{t('nav.demo')}</span>
            </button>

            <button
              onClick={onToggleSound}
              className={`min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl border transition-colors ${
                soundEnabled
                  ? 'bg-teal-700 border-teal-600 text-amber-300'
                  : 'bg-teal-900 border-teal-800 text-slate-400'
              }`}
              title={soundEnabled ? t('nav.soundOn') : t('nav.soundOff')}
              aria-label={soundEnabled ? t('nav.soundOn') : t('nav.soundOff')}
            >
              {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Second Row: 4-button Language Switcher in Header (min 48px touch target) */}
        <div className="flex items-center justify-between pt-1 border-t border-teal-700/40">
          <span className="text-[11px] font-bold text-teal-200">Language:</span>
          <LanguageSwitcher variant="header" />
        </div>
      </div>
    </header>
  );
};
