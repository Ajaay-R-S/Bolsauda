import React from 'react';
import { Share2, CheckCircle2, RotateCw, History, ArrowLeft, Volume2 } from 'lucide-react';
import { DealRecord } from '../types';
import { QRCode } from '../components/QRCode';
import { buildSpokenReadback } from '../utils/languages';
import { speechService } from '../utils/speech';
import { useLanguage } from '../i18n';

interface DealCardScreenProps {
  deal: DealRecord;
  onUpdateDeal: () => void;
  onViewHistory: () => void;
  onBackToHome: () => void;
  soundEnabled: boolean;
}

export const DealCardScreen: React.FC<DealCardScreenProps> = ({
  deal,
  onUpdateDeal,
  onViewHistory,
  onBackToHome,
  soundEnabled
}) => {
  const { t } = useLanguage();
  const customerLang = deal.parties.customer.language;

  const handleShareWhatsApp = () => {
    const text = `${t('whatsapp.header')}\n` +
      `${t('whatsapp.dealId')} ${deal.id} (${t('dealCard.version', { version: deal.version })})\n` +
      `━━━━━━━━━━━━━━━━━━━━\n` +
      `${t('whatsapp.customer')} ${deal.parties.customer.name} ${deal.parties.customer.confirmedAt ? t('whatsapp.confirmed', { time: deal.parties.customer.confirmedAt }) : ''}\n` +
      `${t('whatsapp.provider')} ${deal.parties.provider.name} (${deal.parties.provider.roleType || t('setup.provider')}) ${deal.parties.provider.confirmedAt ? t('whatsapp.confirmed', { time: deal.parties.provider.confirmedAt }) : ''}\n` +
      `━━━━━━━━━━━━━━━━━━━━\n` +
      `${t('whatsapp.work')} ${deal.fields.work}\n` +
      `${t('whatsapp.price')} ₹${deal.fields.price} (${deal.fields.materials})\n` +
      `${t('whatsapp.deadline')} ${deal.fields.deadline}\n` +
      `${t('whatsapp.payment')} ${deal.fields.paymentTerms}\n` +
      (deal.fields.extraCharges && deal.fields.extraCharges !== 'None' ? `${t('whatsapp.extra')} ${deal.fields.extraCharges}\n` : '') +
      `━━━━━━━━━━━━━━━━━━━━\n` +
      `${t('whatsapp.footer')}`;

    const encoded = encodeURIComponent(text);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
  };

  const handlePlayAgain = () => {
    const readback = buildSpokenReadback(deal.fields, customerLang);
    speechService.speak(readback, customerLang);
  };

  const qrReceiptData = `BolSauda Digital Agreement Receipt\n` +
    `Deal ID: ${deal.id} (v${deal.version})\n` +
    `Customer: ${deal.parties.customer.name} (Confirmed)\n` +
    `Provider: ${deal.parties.provider.name} (${deal.parties.provider.roleType || 'Provider'}, Confirmed)\n` +
    `Work: ${deal.fields.work}\n` +
    `Price: ₹${deal.fields.price}\n` +
    `Materials: ${deal.fields.materials}\n` +
    `Deadline: ${deal.fields.deadline}\n` +
    `Payment: ${deal.fields.paymentTerms}\n` +
    `Status: Mutually Confirmed`;

  return (
    <div className="flex flex-col gap-4 pb-12 animate-fadeIn">
      {/* Top Confirmed Hero Banner */}
      <div className="bg-gradient-to-br from-emerald-600 to-teal-800 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden text-center">
        <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center mx-auto mb-3 shadow-inner">
          <CheckCircle2 className="w-9 h-9 text-emerald-200" />
        </div>

        <span className="inline-block px-3 py-1 rounded-full bg-emerald-900/60 border border-emerald-300/40 text-emerald-100 text-xs font-black tracking-wider uppercase mb-1">
          {t('dealCard.bannerTag')}
        </span>

        <h2 className="text-2xl font-black tracking-tight leading-tight">
          {t('dealCard.bannerTitle')}
        </h2>
        <p className="text-xs text-emerald-100 font-medium mt-1">
          {t('dealCard.bannerDesc', {
            customer: deal.parties.customer.name,
            provider: deal.parties.provider.name
          })}
        </p>

        <div className="inline-flex items-center gap-2 mt-4 px-3 py-1.5 rounded-xl bg-black/20 text-white/90 text-xs font-mono font-bold">
          <span>{t('dealCard.dealId', { id: deal.id })}</span>
          <span className="px-1.5 py-0.5 rounded bg-emerald-500/40 text-[10px]">
            {t('dealCard.version', { version: deal.version })}
          </span>
        </div>
      </div>

      {/* Scannable QR Code and Shareable Receipt Card */}
      <div className="bg-white rounded-3xl p-5 border-2 border-slate-200/80 shadow-md flex flex-col items-center text-center">
        <QRCode value={qrReceiptData} size={180} title={`BolSauda Deal ${deal.id}`} />
        
        <p className="text-xs font-bold text-slate-500 mt-2 font-mono">
          {t('dealCard.scanQr')}
        </p>

        {/* Action Buttons: WhatsApp Share & Play Again */}
        <div className="w-full grid grid-cols-2 gap-2 mt-4">
          <button
            onClick={handleShareWhatsApp}
            className="min-h-[48px] py-3 px-3 rounded-2xl bg-[#25D366] hover:bg-[#20ba59] active:scale-95 text-white font-extrabold text-xs shadow-md shadow-emerald-500/20 flex items-center justify-center gap-1.5"
          >
            <Share2 className="w-4 h-4" />
            <span>{t('dealCard.shareWhatsApp')}</span>
          </button>

          <button
            onClick={handlePlayAgain}
            className="min-h-[48px] py-3 px-3 rounded-2xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-extrabold text-xs shadow-md shadow-amber-500/20 flex items-center justify-center gap-1.5"
          >
            <Volume2 className="w-4 h-4" />
            <span>{t('dealCard.playAgain')}</span>
          </button>
        </div>
      </div>

      {/* Full Agreement Audit Details */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm flex flex-col gap-3 text-left">
        <h3 className="font-extrabold text-slate-900 text-sm border-b border-slate-100 pb-2">
          {t('dealCard.summaryTitle')}
        </h3>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-100">
            <span className="text-[10px] text-blue-700 font-bold block">{t('setup.customer')}</span>
            <span className="font-extrabold text-slate-900 truncate block">{deal.parties.customer.name}</span>
            <span className="text-[10px] text-slate-500 block mt-0.5">
              {deal.parties.customer.confirmedAt || 'Recorded'}
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-100">
            <span className="text-[10px] text-emerald-700 font-bold block">{t('setup.provider')}</span>
            <span className="font-extrabold text-slate-900 truncate block">{deal.parties.provider.name}</span>
            <span className="text-[10px] text-slate-500 block mt-0.5">
              {deal.parties.provider.confirmedAt || 'Recorded'}
            </span>
          </div>
        </div>

        <div className="space-y-2 text-xs pt-1">
          <div className="flex justify-between py-1 border-b border-slate-100">
            <span className="text-slate-500 font-medium">{t('dealCard.work')}</span>
            <span className="font-bold text-slate-900 text-right">{deal.fields.work}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-slate-100">
            <span className="text-slate-500 font-medium">{t('dealCard.price')}</span>
            <span className="font-black text-slate-950 text-sm">₹{deal.fields.price}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-slate-100">
            <span className="text-slate-500 font-medium">{t('dealCard.materials')}</span>
            <span className="font-bold text-slate-900">{deal.fields.materials}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-slate-100">
            <span className="text-slate-500 font-medium">{t('dealCard.deadline')}</span>
            <span className="font-bold text-slate-900">{deal.fields.deadline}</span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-slate-500 font-medium">{t('dealCard.payment')}</span>
            <span className="font-bold text-slate-900">{deal.fields.paymentTerms}</span>
          </div>
        </div>
      </div>

      {/* Step 8: Update Deal (Starts steps 2-6 on existing deal, keeps history) */}
      <div className="flex flex-col gap-2">
        <button
          onClick={onUpdateDeal}
          className="w-full min-h-[52px] py-3.5 px-4 rounded-2xl bg-teal-800 hover:bg-teal-700 active:scale-[0.98] text-white font-extrabold text-base shadow-lg shadow-teal-900/20 flex items-center justify-center gap-2 transition-all"
        >
          <RotateCw className="w-5 h-5 text-amber-300" />
          <span>{t('dealCard.updateDeal')}</span>
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onViewHistory}
            className="min-h-[48px] py-3 px-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5"
          >
            <History className="w-4 h-4 text-teal-700" />
            <span>{t('dealCard.historyBtn', { count: deal.history?.length || 0 })}</span>
          </button>

          <button
            onClick={onBackToHome}
            className="min-h-[48px] py-3 px-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4 text-slate-600" />
            <span>{t('dealCard.homeBtn')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
