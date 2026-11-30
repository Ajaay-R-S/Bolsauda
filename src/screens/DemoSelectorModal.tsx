import React from 'react';
import { X, Sparkles, Play } from 'lucide-react';
import { DealRecord } from '../types';
import { DEMO_DEALS, DEMO_SCRIPTS, getLocalizedDemoDeal } from '../utils/demoData';
import { useLanguage } from '../i18n';

interface DemoSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPreloadedDeal: (deal: DealRecord) => void;
  onStartInteractiveDemo: (script: typeof DEMO_SCRIPTS[0]) => void;
}

export const DemoSelectorModal: React.FC<DemoSelectorModalProps> = ({
  isOpen,
  onClose,
  onSelectPreloadedDeal,
  onStartInteractiveDemo
}) => {
  const { t, uiLang } = useLanguage();
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fadeIn">
      <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 max-h-[85vh] overflow-y-auto shadow-2xl flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-amber-600" />
            </div>
            <div>
              <h3 className="font-black text-slate-900 text-base">
                {t('demoModal.title')}
              </h3>
              <p className="text-[11px] text-slate-500">
                {t('demoModal.subtitle')}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700"
            aria-label={t('demoModal.close')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section 1: Preloaded Confirmed Deals */}
        <div>
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            {t('demoModal.section1')}
          </h4>
          <div className="flex flex-col gap-2">
            {DEMO_DEALS.map((deal) => {
              const localizedDeal = getLocalizedDemoDeal(deal, uiLang);
              const trade = localizedDeal.parties.provider.roleType;
              const emoji = deal.id.includes('PLUM') ? '🔧' : deal.id.includes('TAIL') ? '✂️' : '🥬';

              return (
                <div
                  key={deal.id}
                  onClick={() => {
                    onSelectPreloadedDeal(localizedDeal);
                    onClose();
                  }}
                  className="min-h-[48px] p-3 rounded-2xl bg-slate-50 hover:bg-teal-50 border-2 border-slate-200/80 hover:border-teal-500 cursor-pointer transition-all active:scale-[0.99] flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{emoji}</span>
                    <div>
                      <span className="font-extrabold text-sm text-slate-900 block">
                        {localizedDeal.parties.provider.name} ({trade})
                      </span>
                      <span className="text-xs text-slate-500 block truncate max-w-[200px]">
                        {localizedDeal.fields.work} • ₹{localizedDeal.fields.price}
                      </span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800">
                    {t('home.dealConfirmed')}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section 2: Interactive Voice Dialog Simulation */}
        <div>
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            {t('demoModal.section2')}
          </h4>
          <div className="flex flex-col gap-2">
            {DEMO_SCRIPTS.map((script, idx) => (
              <div
                key={idx}
                onClick={() => {
                  onStartInteractiveDemo(script);
                  onClose();
                }}
                className="min-h-[48px] p-3.5 rounded-2xl bg-amber-50/70 hover:bg-amber-100/70 border-2 border-amber-200 cursor-pointer transition-all active:scale-[0.99] flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-xs text-amber-950">
                      {script.title}
                    </span>
                    <span className="px-1.5 py-0.2 rounded text-[10px] bg-amber-200 text-amber-900 font-bold">
                      {t('demoModal.dialogues', { count: script.steps.length })}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    {script.role} • {script.defaultCustomer.name} & {script.defaultProvider.name}
                  </p>
                </div>
                <div className="w-8 h-8 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center shadow-xs">
                  <Play className="w-4 h-4 fill-slate-950 ml-0.5" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="w-full min-h-[44px] py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
        >
          {t('demoModal.close')}
        </button>
      </div>
    </div>
  );
};
