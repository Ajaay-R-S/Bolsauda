import React, { useState } from 'react';
import { User, Wrench, Check, Mic, Volume2, ArrowRight } from 'lucide-react';
import { LanguageCode, PartyState } from '../types';
import { ACTIVE_SELECTABLE_LANGUAGES, UI_STRINGS } from '../utils/languages';
import { speechService } from '../utils/speech';
import { useLanguage } from '../i18n';

interface SetupScreenProps {
  customer: PartyState;
  provider: PartyState;
  onUpdateCustomer: (updated: Partial<PartyState>) => void;
  onUpdateProvider: (updated: Partial<PartyState>) => void;
  onStartDeal: () => void;
  soundEnabled: boolean;
}

export const SetupScreen: React.FC<SetupScreenProps> = ({
  customer,
  provider,
  onUpdateCustomer,
  onUpdateProvider,
  onStartDeal,
  soundEnabled
}) => {
  const { t, uiLang } = useLanguage();
  const [activeTab, setActiveTab] = useState<'customer' | 'provider'>('customer');
  const [isListeningName, setIsListeningName] = useState(false);

  const handleSelectLanguage = (party: 'customer' | 'provider', lang: LanguageCode) => {
    if (party === 'customer') {
      onUpdateCustomer({ language: lang });
    } else {
      onUpdateProvider({ language: lang });
    }
  };

  const handleSpeakWelcome = (name: string, lang: LanguageCode) => {
    if (!soundEnabled) return;
    const msg = UI_STRINGS[lang]?.welcomePrompt(name) || UI_STRINGS['en'].welcomePrompt(name);
    speechService.speak(msg, lang);
  };

  const startVoiceNameInput = (party: 'customer' | 'provider') => {
    const targetLang = party === 'customer' ? customer.language : provider.language;
    setIsListeningName(true);

    speechService.startListening(
      targetLang,
      (res) => {
        if (res.transcript) {
          const cleanName = res.transcript.replace(/[.!?]/g, '').trim();
          if (party === 'customer') {
            onUpdateCustomer({ name: cleanName });
            handleSpeakWelcome(cleanName, targetLang);
          } else {
            onUpdateProvider({ name: cleanName });
            handleSpeakWelcome(cleanName, targetLang);
          }
        }
        if (res.isFinal) {
          setIsListeningName(false);
          speechService.stopListening();
        }
      },
      () => {
        setIsListeningName(false);
      }
    );
  };

  const stopVoiceNameInput = () => {
    setIsListeningName(false);
    speechService.stopListening();
  };

  const isReady = Boolean(customer.name.trim() && provider.name.trim());
  const activePartyName = activeTab === 'customer' ? customer.name : provider.name;

  return (
    <div className="flex flex-col gap-4 pb-8 animate-fadeIn">
      {/* Step Indicator Header */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
              {t('setup.stepBadge')}
            </span>
            <h2 className="text-lg font-black text-slate-900 mt-1">
              {t('setup.title')}
            </h2>
          </div>
          <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center font-bold text-teal-800 text-sm">
            1/4
          </div>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          {t('setup.desc')}
        </p>
      </div>

      {/* Two Large Selection Buttons (Customer & Provider) */}
      <div className="grid grid-cols-2 gap-3">
        {/* Customer Button */}
        <button
          onClick={() => setActiveTab('customer')}
          className={`min-h-[120px] p-4 rounded-2xl border-2 text-left transition-all relative ${
            activeTab === 'customer'
              ? 'border-blue-600 bg-blue-50/70 shadow-md ring-2 ring-blue-500/20'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
          aria-label={t('setup.customer')}
        >
          {customer.name && (
            <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[11px]">
              <Check className="w-3.5 h-3.5" />
            </div>
          )}
          <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center mb-2">
            <User className="w-6 h-6" />
          </div>
          <span className="block text-xs font-bold text-blue-900 uppercase tracking-wide">
            {t('setup.party1')}
          </span>
          <span className="block text-lg font-black text-slate-900 leading-tight">
            {t('setup.customer')}
          </span>
          <span className="block text-xs text-slate-500 truncate">
            {customer.name || t('setup.enterName')}
          </span>
          <span className="inline-block mt-2 px-2 py-0.5 bg-blue-100/80 text-blue-800 rounded text-[10px] font-bold">
            {ACTIVE_SELECTABLE_LANGUAGES.find(l => l.code === customer.language)?.nativeName || customer.language}
          </span>
        </button>

        {/* Provider Button */}
        <button
          onClick={() => setActiveTab('provider')}
          className={`min-h-[120px] p-4 rounded-2xl border-2 text-left transition-all relative ${
            activeTab === 'provider'
              ? 'border-emerald-600 bg-emerald-50/70 shadow-md ring-2 ring-emerald-500/20'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
          aria-label={t('setup.provider')}
        >
          {provider.name && (
            <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[11px]">
              <Check className="w-3.5 h-3.5" />
            </div>
          )}
          <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-2">
            <Wrench className="w-6 h-6" />
          </div>
          <span className="block text-xs font-bold text-emerald-900 uppercase tracking-wide">
            {t('setup.party2')}
          </span>
          <span className="block text-lg font-black text-slate-900 leading-tight">
            {t('setup.provider')}
          </span>
          <span className="block text-xs text-slate-500 truncate">
            {provider.name || t('setup.enterName')}
          </span>
          <span className="inline-block mt-2 px-2 py-0.5 bg-emerald-100/80 text-emerald-800 rounded text-[10px] font-bold">
            {ACTIVE_SELECTABLE_LANGUAGES.find(l => l.code === provider.language)?.nativeName || provider.language}
          </span>
        </button>
      </div>

      {/* Active Party Configuration Card */}
      <div className={`bg-white rounded-3xl p-5 border-2 shadow-sm ${
        activeTab === 'customer' ? 'border-blue-200' : 'border-emerald-200'
      }`}>
        <div className="flex items-center justify-between mb-3 pb-3 border-b border-slate-100">
          <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
            <span>
              {activeTab === 'customer' ? t('setup.customerChoice') : t('setup.providerChoice')}
            </span>
          </h3>
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
            activeTab === 'customer' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
          }`}>
            {activeTab === 'customer' ? t('setup.customer') : t('setup.provider')}
          </span>
        </div>

        {/* 1. Pick Language (Large buttons in native scripts, 4 active languages) */}
        <div className="mb-5">
          <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
            {t('setup.pickLanguage')}
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {ACTIVE_SELECTABLE_LANGUAGES.map((lang) => {
              const currentLang = activeTab === 'customer' ? customer.language : provider.language;
              const isSelected = currentLang === lang.code;

              return (
                <button
                  key={lang.code}
                  onClick={() => handleSelectLanguage(activeTab, lang.code)}
                  className={`min-h-[56px] p-3 rounded-2xl border-2 text-center transition-all ${
                    isSelected
                      ? activeTab === 'customer'
                        ? 'border-blue-600 bg-blue-600 text-white font-black shadow-md scale-[1.02]'
                        : 'border-emerald-600 bg-emerald-600 text-white font-black shadow-md scale-[1.02]'
                      : 'border-slate-200 bg-slate-50 hover:bg-white text-slate-800 font-bold'
                  }`}
                >
                  <span className="block text-base leading-tight">
                    {lang.nativeName}
                  </span>
                  <span className={`block text-[10px] mt-0.5 ${
                    isSelected ? 'text-white/80' : 'text-slate-400'
                  }`}>
                    {lang.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Provider Trade selection */}
        {activeTab === 'provider' && (
          <div className="mb-5">
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
              {t('setup.selectTrade')}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              {[
                { role: 'Plumber', label: t('setup.trades.plumber') },
                { role: 'Tailor', label: t('setup.trades.tailor') },
                { role: 'Vegetable Vendor', label: t('setup.trades.vendor') },
                { role: 'Electrician', label: t('setup.trades.electrician') },
                { role: 'Carpenter', label: t('setup.trades.carpenter') },
                { role: 'Mechanic', label: t('setup.trades.mechanic') }
              ].map((item) => (
                <button
                  key={item.role}
                  onClick={() => onUpdateProvider({ roleType: item.role })}
                  className={`min-h-[48px] p-2.5 rounded-xl border text-center font-bold text-xs transition-all flex items-center justify-center ${
                    provider.roleType === item.role
                      ? 'border-emerald-600 bg-emerald-100 text-emerald-950 font-black'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 3. Name Input via Voice Push-to-Talk or Tap */}
        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
            {t('setup.speakOrTapName')}
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={activeTab === 'customer' ? customer.name : provider.name}
              onChange={(e) => {
                if (activeTab === 'customer') {
                  onUpdateCustomer({ name: e.target.value });
                } else {
                  onUpdateProvider({ name: e.target.value });
                }
              }}
              placeholder={activeTab === 'customer' ? t('setup.namePlaceholderCustomer') : t('setup.namePlaceholderProvider')}
              className="flex-1 min-h-[48px] px-4 py-3 rounded-2xl border-2 border-slate-200 focus:border-teal-600 text-base font-bold text-slate-900 outline-none"
            />

            {/* Hold to speak name */}
            <button
              onMouseDown={() => startVoiceNameInput(activeTab)}
              onMouseUp={stopVoiceNameInput}
              onTouchStart={() => startVoiceNameInput(activeTab)}
              onTouchEnd={stopVoiceNameInput}
              className={`min-h-[48px] min-w-[70px] px-4 rounded-2xl flex items-center justify-center font-bold text-xs gap-1 transition-all ${
                isListeningName
                  ? 'bg-rose-600 text-white animate-pulse'
                  : activeTab === 'customer'
                  ? 'bg-blue-600 text-white active:bg-blue-700'
                  : 'bg-emerald-600 text-white active:bg-emerald-700'
              }`}
              title="Hold to speak your name"
            >
              <Mic className="w-5 h-5" />
              <span>{isListeningName ? t('setup.listening') : t('setup.speak')}</span>
            </button>
          </div>

          {/* Quick Name Suggestions for 1-tap testing */}
          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            <span className="text-[11px] text-slate-400 font-medium">{t('setup.suggestions')}</span>
            {(activeTab === 'customer'
              ? (uiLang === 'ta'
                  ? ['பிரியா ராமன்', 'காயத்ரி', 'ராஜா']
                  : uiLang === 'te'
                  ? ['సురేష్ రావు', 'లక్ష్మి', 'శ్రీనివాస్']
                  : uiLang === 'hi'
                  ? ['सुनीता शर्मा', 'राहुल', 'शर्मा जी']
                  : ['Sunita Sharma', 'Priya Raman', 'Sharma Ji'])
              : (uiLang === 'ta'
                  ? ['சலீம் மாஸ்டர்', 'ரமேஷ் பிளம்பர்', 'பாபு']
                  : uiLang === 'te'
                  ? ['సురేష్ ప్లంబర్', 'రమణ టైలర్', 'రాజు']
                  : uiLang === 'hi'
                  ? ['रमेश प्लंबर', 'सलीम मास्टर', 'बाबू सब्जीवाला']
                  : ['Ramesh Plumber', 'Salim Master', 'Babu Vendor'])
            ).map((sampleName) => (
              <button
                key={sampleName}
                onClick={() => {
                  if (activeTab === 'customer') {
                    onUpdateCustomer({ name: sampleName });
                    handleSpeakWelcome(sampleName, customer.language);
                  } else {
                    onUpdateProvider({ name: sampleName });
                    handleSpeakWelcome(sampleName, provider.language);
                  }
                }}
                className="min-h-[36px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
              >
                + {sampleName}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Spoken Welcome Preview Card */}
      {isReady && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex items-center justify-between shadow-2xs animate-fadeIn">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-amber-200 text-amber-900 flex items-center justify-center">
              <Volume2 className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-amber-900">
                {t('setup.welcomeTitle')}
              </p>
              <p className="text-[11px] text-amber-800">
                "{t('setup.welcomeDesc', { name: activePartyName || 'User' })}"
              </p>
            </div>
          </div>
          <button
            onClick={() => handleSpeakWelcome(customer.name, customer.language)}
            className="min-h-[44px] px-3.5 py-1.5 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs hover:bg-amber-300"
          >
            {t('setup.listen')}
          </button>
        </div>
      )}

      {/* Step 1 Completion / Start Deal CTA */}
      <button
        onClick={onStartDeal}
        disabled={!isReady}
        className={`w-full min-h-[56px] py-4 px-6 rounded-2xl font-black text-lg shadow-lg flex items-center justify-center gap-3 transition-all ${
          isReady
            ? 'bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-slate-950 shadow-amber-500/30'
            : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
        }`}
      >
        <span>{t('setup.startDealBtn')}</span>
        <ArrowRight className="w-5 h-5" />
      </button>
    </div>
  );
};
