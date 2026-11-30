import React from 'react';
import { Mic, History, CheckCircle2, Sparkles, ChevronRight } from 'lucide-react';
import { DealRecord } from '../types';
import { DEMO_DEALS, getLocalizedDemoDeal } from '../utils/demoData';
import { useLanguage } from '../i18n';
import { LanguageSwitcher } from '../components/LanguageSwitcher';

interface HomeScreenProps {
  onStartNewDeal: () => void;
  onSelectDeal: (deal: DealRecord) => void;
  savedDeals: DealRecord[];
  onOpenHistory: () => void;
  onOpenDemoSelector: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onStartNewDeal,
  onSelectDeal,
  savedDeals,
  onOpenHistory,
  onOpenDemoSelector
}) => {
  const { t, uiLang } = useLanguage();

  return (
    <div className="flex flex-col gap-4 pb-10">
      {/* Home Screen Language Selector for first-time user visibility */}
      <LanguageSwitcher variant="home" />

      {/* Hero Action Card */}
      <div className="bg-gradient-to-br from-teal-700 via-teal-800 to-slate-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-8 -mt-8 w-44 h-44 rounded-full bg-teal-500/20 blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-8 -mb-8 w-36 h-36 rounded-full bg-amber-500/20 blur-xl pointer-events-none" />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-900/80 border border-teal-500/40 text-amber-300 text-xs font-bold mb-3 shadow-inner">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('home.heroBadge')}</span>
          </div>

          <h2 className="text-2xl font-black tracking-tight leading-tight mb-1">
            {t('home.heroTitle')}
          </h2>
          <p className="text-sm text-teal-100 font-medium mb-5">
            {t('home.heroDesc')}
          </p>

          <button
            onClick={onStartNewDeal}
            className="w-full min-h-[56px] py-4 px-6 rounded-2xl bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-slate-950 font-black text-lg shadow-lg shadow-amber-500/30 flex items-center justify-center gap-3 transition-all"
          >
            <div className="w-10 h-10 rounded-full bg-slate-950/10 flex items-center justify-center">
              <Mic className="w-6 h-6 text-slate-950" />
            </div>
            <span>{t('home.startDeal')}</span>
          </button>
        </div>
      </div>

      {/* 3 Seeded Demo Deals Quick Launcher */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-extrabold text-slate-800 text-base flex items-center gap-2">
            <span>{t('home.demoDealsTitle')}</span>
          </h3>
          <button
            onClick={onOpenDemoSelector}
            className="text-xs font-bold text-teal-700 hover:text-teal-900 flex items-center gap-1 min-h-[44px] px-2"
          >
            <span>{t('home.viewAll')}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {DEMO_DEALS.map((deal) => {
            const localizedDeal = getLocalizedDemoDeal(deal, uiLang);
            const roleIcons: Record<string, string> = {
              Plumber: '🔧',
              Tailor: '✂️',
              'Vegetable Vendor': '🥬'
            };
            const icon = roleIcons[deal.parties.provider.roleType || ''] || '🤝';

            return (
              <div
                key={deal.id}
                onClick={() => onSelectDeal(localizedDeal)}
                className="bg-white border border-slate-200/80 hover:border-teal-600 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all active:scale-[0.99] cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-2xl border border-slate-200/60 shadow-inner">
                    {icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">
                        {localizedDeal.parties.provider.name} ({localizedDeal.parties.provider.roleType})
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-teal-100 text-teal-800">
                        ₹{localizedDeal.fields.price}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-1 mt-0.5">
                      {localizedDeal.fields.work}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5 font-medium">
                      {t('home.customerLabel')}: {localizedDeal.parties.customer.name} • {localizedDeal.fields.deadline}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    <span>{t('home.dealConfirmed')}</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {localizedDeal.id}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Feature Highlights for Low Literacy & Budget Phone users */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
        <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-2.5">
          {t('home.howItWorks')}
        </h4>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-slate-100 shadow-2xs">
            <span className="text-lg">🗣️</span>
            <div>
              <p className="font-bold text-slate-800">{t('home.feature1Title')}</p>
              <p className="text-slate-500 text-[11px] leading-tight">{t('home.feature1Desc')}</p>
            </div>
          </div>
          <div className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-slate-100 shadow-2xs">
            <span className="text-lg">🇮🇳</span>
            <div>
              <p className="font-bold text-slate-800">{t('home.feature2Title')}</p>
              <p className="text-slate-500 text-[11px] leading-tight">{t('home.feature2Desc')}</p>
            </div>
          </div>
          <div className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-slate-100 shadow-2xs">
            <span className="text-lg">⚖️</span>
            <div>
              <p className="font-bold text-slate-800">{t('home.feature3Title')}</p>
              <p className="text-slate-500 text-[11px] leading-tight">{t('home.feature3Desc')}</p>
            </div>
          </div>
          <div className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-slate-100 shadow-2xs">
            <span className="text-lg">📱</span>
            <div>
              <p className="font-bold text-slate-800">{t('home.feature4Title')}</p>
              <p className="text-slate-500 text-[11px] leading-tight">{t('home.feature4Desc')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* View All History Button */}
      <button
        onClick={onOpenHistory}
        className="w-full min-h-[48px] py-3.5 px-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-300 active:scale-[0.99] text-slate-800 font-bold text-sm shadow-sm flex items-center justify-center gap-2"
      >
        <History className="w-4 h-4 text-teal-700" />
        <span>{t('home.viewHistory', { count: savedDeals.length })}</span>
      </button>
    </div>
  );
};
