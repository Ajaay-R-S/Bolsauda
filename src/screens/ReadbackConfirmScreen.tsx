import React, { useState, useEffect } from 'react';
import { Volume2, CheckCircle2, XCircle, RotateCcw, Wrench, IndianRupee, Calendar, CreditCard, Package, Edit3 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { DealRecord, DealFields } from '../types';
import { UI_STRINGS, buildSpokenReadback, ACTIVE_SELECTABLE_LANGUAGES } from '../utils/languages';
import { speechService } from '../utils/speech';
import { useLanguage } from '../i18n';

interface ReadbackConfirmScreenProps {
  deal: DealRecord;
  onConfirmParty: (party: 'customer' | 'provider') => void;
  onRejectParty: (party: 'customer' | 'provider') => void;
  onUpdateField: (field: keyof DealFields, value: any) => void;
  soundEnabled: boolean;
}

export const ReadbackConfirmScreen: React.FC<ReadbackConfirmScreenProps> = ({
  deal,
  onConfirmParty,
  onRejectParty,
  onUpdateField,
  soundEnabled
}) => {
  const { t } = useLanguage();
  const [editingField, setEditingField] = useState<keyof DealFields | null>(null);
  const [editValue, setEditValue] = useState('');
  const [spokenFeedback, setSpokenFeedback] = useState<string | null>(null);

  const customerLang = deal.parties.customer.language;
  const providerLang = deal.parties.provider.language;

  // Auto read-back on initial entry (plays for customer first, then provider if languages differ)
  useEffect(() => {
    if (soundEnabled) {
      playDualReadback();
    }
    return () => {
      speechService.stopSpeaking();
    };
  }, []);

  // When both confirm, trigger celebratory confetti!
  useEffect(() => {
    if (deal.parties.customer.confirmed && deal.parties.provider.confirmed) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {
        // ignore
      }
      if (soundEnabled) {
        const msg = UI_STRINGS[customerLang]?.dealConfirmedBoth || UI_STRINGS['en'].dealConfirmedBoth;
        speechService.speak(msg, customerLang);
      }
    }
  }, [deal.parties.customer.confirmed, deal.parties.provider.confirmed, customerLang, soundEnabled]);

  const playFullReadback = (party: 'customer' | 'provider', onFinished?: () => void) => {
    const lang = party === 'customer' ? customerLang : providerLang;
    const name = party === 'customer' ? deal.parties.customer.name : deal.parties.provider.name;
    const readbackText = buildSpokenReadback(deal.fields, lang);
    const verificationText = deal.fields.price ? (UI_STRINGS[lang]?.digitVerification(deal.fields.price) || `${deal.fields.price} rupees, correct?`) : '';
    const askConfirmationText = UI_STRINGS[lang]?.spokenConfirmationAsk(name) || `${name}, do you confirm this deal?`;

    const fullUtterance = `${readbackText} ${verificationText} ${askConfirmationText}`;
    setSpokenFeedback(t('readback.playingFor', { name }));
    speechService.speak(fullUtterance, lang, () => {
      setSpokenFeedback(null);
      if (onFinished) onFinished();
    });
  };

  // Plays customer's language first, then provider's language if different
  const playDualReadback = () => {
    playFullReadback('customer', () => {
      if (customerLang !== providerLang) {
        setTimeout(() => {
          playFullReadback('provider');
        }, 600);
      }
    });
  };

  const handleSaveFieldEdit = (field: keyof DealFields) => {
    if (field === 'price') {
      const num = parseInt(editValue.replace(/\D/g, ''), 10);
      onUpdateField(field, isNaN(num) ? 0 : num);
    } else {
      onUpdateField(field, editValue);
    }
    setEditingField(null);
    setEditValue('');
    // Re-read back updated field as per prompt requirement
    if (soundEnabled) {
      const msg = t('readback.correctionRecorded', { field, value: editValue });
      speechService.speak(msg, customerLang);
    }
  };

  const isBothConfirmed = deal.parties.customer.confirmed && deal.parties.provider.confirmed;

  const customerLangName = ACTIVE_SELECTABLE_LANGUAGES.find(l => l.code === customerLang)?.nativeName || customerLang;
  const providerLangName = ACTIVE_SELECTABLE_LANGUAGES.find(l => l.code === providerLang)?.nativeName || providerLang;

  return (
    <div className="flex flex-col gap-4 pb-10 animate-fadeIn">
      {/* Top Readback Status Banner */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
              {t('readback.stepBadge')}
            </span>
            <h2 className="text-lg font-black text-slate-900 mt-1">
              {t('readback.title')}
            </h2>
          </div>
          
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => playFullReadback('customer')}
              className="min-h-[44px] px-2.5 py-1.5 rounded-xl bg-blue-100 hover:bg-blue-200 text-blue-900 text-xs font-bold flex items-center gap-1 active:scale-95 transition-transform"
              title={`${deal.parties.customer.name} (${customerLangName})`}
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>{customerLangName}</span>
            </button>

            {customerLang !== providerLang && (
              <button
                onClick={() => playFullReadback('provider')}
                className="min-h-[44px] px-2.5 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-xs font-bold flex items-center gap-1 active:scale-95 transition-transform"
                title={`${deal.parties.provider.name} (${providerLangName})`}
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>{providerLangName}</span>
              </button>
            )}
          </div>
        </div>

        {spokenFeedback && (
          <p className="text-xs text-amber-700 font-bold mt-2 flex items-center gap-1.5 animate-pulse">
            <Volume2 className="w-4 h-4" />
            <span>{spokenFeedback}</span>
          </p>
        )}
      </div>

      {/* Deal Card with Large Text & Icons */}
      <div className="bg-white rounded-3xl p-5 border-2 border-slate-200/90 shadow-md flex flex-col gap-3.5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 font-mono">
              {t('readback.dealId')} {deal.id}
            </span>
            <span className="text-[10px] font-extrabold px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded">
              {t('readback.version', { version: deal.version })}
            </span>
          </div>

          <span className={`px-2.5 py-1 rounded-full text-xs font-extrabold flex items-center gap-1 ${
            isBothConfirmed
              ? 'bg-emerald-100 text-emerald-800'
              : 'bg-amber-100 text-amber-900'
          }`}>
            {isBothConfirmed ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>{t('readback.confirmedBadge')}</span>
              </>
            ) : (
              <>
                <RotateCcw className="w-3.5 h-3.5 text-amber-700 animate-spin" />
                <span>{t('readback.waitingBadge')}</span>
              </>
            )}
          </span>
        </div>

        {/* 1. Work / Service */}
        <div className="flex items-start justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center shrink-0">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                {t('readback.fieldWork')}
              </span>
              <span className="text-base font-black text-slate-900">
                {deal.fields.work || '—'}
              </span>
            </div>
          </div>
          <button
            onClick={() => {
              setEditingField('work');
              setEditValue(deal.fields.work);
            }}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-slate-600"
            title={t('readback.edit')}
          >
            <Edit3 className="w-4 h-4" />
          </button>
        </div>

        {/* 2. Price (₹) with digit verification */}
        <div className="flex items-start justify-between p-3 rounded-2xl bg-amber-50/80 border border-amber-200">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black text-lg shrink-0">
              ₹
            </div>
            <div>
              <span className="text-[11px] font-bold text-amber-900 uppercase tracking-wider block">
                {t('readback.fieldPrice')}
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-slate-950">
                  {deal.fields.price ? `₹${deal.fields.price}` : '—'}
                </span>
                {deal.fields.price ? (
                  <span className="text-xs font-bold text-amber-800">
                    ({deal.fields.price})
                  </span>
                ) : null}
              </div>
            </div>
          </div>
          <button
            onClick={() => {
              setEditingField('price');
              setEditValue(String(deal.fields.price || ''));
            }}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-amber-700 hover:text-amber-900"
            title={t('readback.edit')}
          >
            <Edit3 className="w-4 h-4" />
          </button>
        </div>

        {/* 3. Materials */}
        <div className="flex items-start justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center shrink-0">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                {t('readback.fieldMaterials')}
              </span>
              <span className="text-sm font-bold text-slate-800">
                {deal.fields.materials || '—'}
              </span>
            </div>
          </div>
          <button
            onClick={() => {
              setEditingField('materials');
              setEditValue(deal.fields.materials);
            }}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-slate-600"
            title={t('readback.edit')}
          >
            <Edit3 className="w-4 h-4" />
          </button>
        </div>

        {/* 4. Deadline */}
        <div className="flex items-start justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                {t('readback.fieldDeadline')}
              </span>
              <span className="text-sm font-bold text-slate-800">
                {deal.fields.deadline || '—'}
              </span>
            </div>
          </div>
          <button
            onClick={() => {
              setEditingField('deadline');
              setEditValue(deal.fields.deadline);
            }}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-slate-600"
            title={t('readback.edit')}
          >
            <Edit3 className="w-4 h-4" />
          </button>
        </div>

        {/* 5. Payment terms & extra charges */}
        <div className="flex items-start justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                {t('readback.fieldPayment')}
              </span>
              <span className="text-sm font-bold text-slate-800">
                {deal.fields.paymentTerms || '—'}
              </span>
              {deal.fields.extraCharges && deal.fields.extraCharges !== 'None' && (
                <span className="block text-xs font-semibold text-rose-600 mt-0.5">
                  {t('readback.fieldExtra')}: {deal.fields.extraCharges}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={() => {
              setEditingField('paymentTerms');
              setEditValue(deal.fields.paymentTerms);
            }}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-slate-600"
            title={t('readback.edit')}
          >
            <Edit3 className="w-4 h-4" />
          </button>
        </div>

        {/* In-place Field Editor if user clicked edit or misheard */}
        {editingField && (
          <div className="p-3 bg-amber-50 border-2 border-amber-300 rounded-2xl animate-fadeIn">
            <label className="block text-xs font-bold text-amber-900 mb-1">
              {t('readback.correctionTitle', { field: editingField })}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                className="flex-1 min-h-[44px] px-3 py-2 bg-white rounded-xl border border-amber-300 text-sm font-bold text-slate-900 outline-none"
              />
              <button
                onClick={() => handleSaveFieldEdit(editingField)}
                className="min-h-[44px] px-4 py-2 bg-amber-500 hover:bg-amber-400 rounded-xl font-bold text-xs text-slate-950"
              >
                {t('readback.save')}
              </button>
              <button
                onClick={() => setEditingField(null)}
                className="min-h-[44px] px-2 py-2 text-slate-500 text-xs"
              >
                {t('readback.cancel')}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Dual Confirmation Section (Separate confirmation for each party) */}
      <div className="flex flex-col gap-3">
        <h3 className="font-extrabold text-slate-900 text-base px-1">
          {t('readback.separateConfirmTitle')}
        </h3>

        {/* 1. Customer Confirmation Card */}
        <div className={`p-4 rounded-3xl border-2 transition-all ${
          deal.parties.customer.confirmed
            ? 'bg-blue-50/80 border-blue-500 shadow-sm'
            : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <div>
              <span className="text-[10px] font-black uppercase text-blue-800 tracking-wider">
                {t('setup.customer')}
              </span>
              <h4 className="text-base font-extrabold text-slate-900">
                {deal.parties.customer.name}
              </h4>
            </div>

            <span className={`px-2.5 py-1 rounded-full text-xs font-extrabold ${
              deal.parties.customer.confirmed
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-600'
            }`}>
              {deal.parties.customer.confirmed
                ? t('readback.confirmedAt', { time: deal.parties.customer.confirmedAt || 'Recorded' })
                : t('readback.waiting')}
            </span>
          </div>

          {!deal.parties.customer.confirmed ? (
            <div className="grid grid-cols-2 gap-2 mt-3">
              <button
                onClick={() => onConfirmParty('customer')}
                className="min-h-[48px] py-3 px-3 rounded-2xl bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-extrabold text-sm shadow-md flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{t('readback.confirmYes')}</span>
              </button>

              <button
                onClick={() => onRejectParty('customer')}
                className="min-h-[48px] py-3 px-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-1"
              >
                <XCircle className="w-4 h-4 text-rose-500" />
                <span>{t('readback.confirmNo')}</span>
              </button>
            </div>
          ) : (
            <p className="text-xs text-blue-700 font-bold flex items-center gap-1 mt-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>{t('readback.customerConfirmedMsg')}</span>
            </p>
          )}
        </div>

        {/* 2. Provider Confirmation Card */}
        <div className={`p-4 rounded-3xl border-2 transition-all ${
          deal.parties.provider.confirmed
            ? 'bg-emerald-50/80 border-emerald-500 shadow-sm'
            : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <div>
              <span className="text-[10px] font-black uppercase text-emerald-800 tracking-wider">
                {t('setup.provider')}
              </span>
              <h4 className="text-base font-extrabold text-slate-900">
                {deal.parties.provider.name} ({deal.parties.provider.roleType || t('setup.provider')})
              </h4>
            </div>

            <span className={`px-2.5 py-1 rounded-full text-xs font-extrabold ${
              deal.parties.provider.confirmed
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 text-slate-600'
            }`}>
              {deal.parties.provider.confirmed
                ? t('readback.confirmedAt', { time: deal.parties.provider.confirmedAt || 'Recorded' })
                : t('readback.waiting')}
            </span>
          </div>

          {!deal.parties.provider.confirmed ? (
            <div className="grid grid-cols-2 gap-2 mt-3">
              <button
                onClick={() => onConfirmParty('provider')}
                className="min-h-[48px] py-3 px-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-extrabold text-sm shadow-md flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{t('readback.confirmYes')}</span>
              </button>

              <button
                onClick={() => onRejectParty('provider')}
                className="min-h-[48px] py-3 px-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-1"
              >
                <XCircle className="w-4 h-4 text-rose-500" />
                <span>{t('readback.confirmNo')}</span>
              </button>
            </div>
          ) : (
            <p className="text-xs text-emerald-700 font-bold flex items-center gap-1 mt-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>{t('readback.providerConfirmedMsg')}</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
