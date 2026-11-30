import React from 'react';
import { History, ArrowLeft, CheckCircle2, ChevronRight, RotateCcw, Clock } from 'lucide-react';
import { DealRecord } from '../types';
import { useLanguage } from '../i18n';

interface HistoryScreenProps {
  deals: DealRecord[];
  onSelectDeal: (deal: DealRecord) => void;
  onBack: () => void;
}

export const HistoryScreen: React.FC<HistoryScreenProps> = ({
  deals,
  onSelectDeal,
  onBack
}) => {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col gap-4 pb-10 animate-fadeIn">
      {/* Header */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
            {t('history.tag')}
          </span>
          <h2 className="text-lg font-black text-slate-900 mt-1">
            {t('history.title')}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {t('history.count', { count: deals.length })}
          </p>
        </div>

        <button
          onClick={onBack}
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700"
          title={t('nav.back')}
          aria-label={t('nav.back')}
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
      </div>

      {/* List of Deals */}
      <div className="flex flex-col gap-3">
        {deals.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center border-2 border-dashed border-slate-200">
            <History className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="font-bold text-slate-600 text-sm">{t('history.emptyTitle')}</p>
            <p className="text-xs text-slate-400 mt-1">
              {t('history.emptyDesc')}
            </p>
          </div>
        ) : (
          deals.map((deal) => {
            const isConfirmed = deal.status === 'confirmed' ||
              (deal.parties.customer.confirmed && deal.parties.provider.confirmed);

            return (
              <div
                key={deal.id}
                onClick={() => onSelectDeal(deal)}
                className="bg-white rounded-3xl p-4 border-2 border-slate-200/80 hover:border-teal-600 shadow-sm hover:shadow-md transition-all active:scale-[0.99] cursor-pointer flex flex-col gap-2.5"
              >
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-extrabold text-xs text-slate-900">
                      {deal.id}
                    </span>
                    <span className="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">
                      v{deal.version}
                    </span>
                    {deal.history && deal.history.length > 0 && (
                      <span className="px-1.5 py-0.5 bg-amber-100 text-amber-900 text-[10px] font-bold rounded">
                        {t('history.previousVersions', { count: deal.history.length })}
                      </span>
                    )}
                  </div>

                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-black flex items-center gap-1 ${
                    isConfirmed
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-900'
                  }`}>
                    {isConfirmed ? (
                      <>
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>{t('home.dealConfirmed')}</span>
                      </>
                    ) : (
                      <>
                        <RotateCcw className="w-3 h-3 text-amber-700" />
                        <span>{t('readback.waiting')}</span>
                      </>
                    )}
                  </span>
                </div>

                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 leading-snug line-clamp-1">
                    {deal.fields.work || deal.id}
                  </h3>
                  <div className="flex items-center justify-between mt-1 text-xs text-slate-600">
                    <span>
                      {deal.parties.customer.name} ↔ {deal.parties.provider.name}
                    </span>
                    <span className="font-black text-slate-950 text-sm">
                      ₹{deal.fields.price}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{deal.updatedAt || deal.createdAt}</span>
                  </span>
                  <span className="text-teal-700 font-bold flex items-center gap-0.5">
                    <span>{t('history.viewDetails')}</span>
                    <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
