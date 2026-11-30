import React, { useState, useEffect } from 'react';
import { HelpCircle, Mic, Volume2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { ClarificationQuestion, DealRecord, LanguageCode } from '../types';
import { speechService } from '../utils/speech';
import { applyClarificationAnswer } from '../utils/extractor';
import { AudioVisualizer } from '../components/AudioVisualizer';
import { useLanguage } from '../i18n';

interface ClarificationScreenProps {
  deal: DealRecord;
  currentQuestion: ClarificationQuestion;
  questionIndex: number;
  totalQuestions: number;
  onAnswerQuestion: (updatedFields: any, answer: string) => void;
  onSkipOrFinish: () => void;
  soundEnabled: boolean;
}

export const ClarificationScreen: React.FC<ClarificationScreenProps> = ({
  deal,
  currentQuestion,
  questionIndex,
  totalQuestions,
  onAnswerQuestion,
  onSkipOrFinish,
  soundEnabled
}) => {
  const { t, uiLang } = useLanguage();
  const [isListening, setIsListening] = useState(false);
  const [spokenText, setSpokenText] = useState('');

  // Target party language (for mic and voice)
  const targetLang: LanguageCode = currentQuestion.targetParty === 'customer'
    ? deal.parties.customer.language
    : currentQuestion.targetParty === 'provider'
    ? deal.parties.provider.language
    : (uiLang as LanguageCode);

  const targetName = currentQuestion.targetParty === 'customer'
    ? deal.parties.customer.name
    : currentQuestion.targetParty === 'provider'
    ? deal.parties.provider.name
    : `${deal.parties.customer.name} & ${deal.parties.provider.name}`;

  // Use the UI language for on-screen text, and target party's language for speech
  const displayQuestion = currentQuestion.questionLocalized[uiLang as LanguageCode] || currentQuestion.questionEn;
  const spokenQuestion = currentQuestion.questionLocalized[targetLang] || displayQuestion;
  const quickOptions = currentQuestion.quickOptions[uiLang as LanguageCode] || currentQuestion.quickOptions['en'] || [];

  // Automatically speak question on mount in target party's language
  useEffect(() => {
    if (soundEnabled && spokenQuestion) {
      speechService.speak(spokenQuestion, targetLang);
    }
    return () => {
      speechService.stopSpeaking();
    };
  }, [currentQuestion.id, soundEnabled, targetLang]);

  const handlePlayQuestionAudio = () => {
    speechService.speak(spokenQuestion, targetLang);
  };

  const handleSelectOption = (option: string) => {
    const updated = applyClarificationAnswer(deal.fields, currentQuestion, option);
    onAnswerQuestion(updated, option);
  };

  const handleStartPushToTalk = () => {
    setIsListening(true);
    setSpokenText('');

    speechService.startListening(
      targetLang,
      (res) => {
        setSpokenText(res.transcript);
        if (res.isFinal && res.transcript.trim()) {
          const finalAnswer = res.transcript.trim();
          setIsListening(false);
          speechService.stopListening();
          const updated = applyClarificationAnswer(deal.fields, currentQuestion, finalAnswer);
          onAnswerQuestion(updated, finalAnswer);
        }
      },
      () => {
        setIsListening(false);
      }
    );
  };

  const handleStopPushToTalk = () => {
    setIsListening(false);
    speechService.stopListening();
    if (spokenText.trim()) {
      const updated = applyClarificationAnswer(deal.fields, currentQuestion, spokenText.trim());
      onAnswerQuestion(updated, spokenText.trim());
    }
  };

  return (
    <div className="flex flex-col gap-4 pb-8 animate-fadeIn">
      {/* Top Header Card */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              {t('clarification.stepBadge')}
            </span>
            <h2 className="text-lg font-black text-slate-900 mt-1">
              {t('clarification.title')}
            </h2>
          </div>
          <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center font-bold text-amber-800 text-sm">
            {questionIndex + 1}/{totalQuestions}
          </div>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          {t('clarification.desc')}
        </p>
      </div>

      {/* Conflicting Statements Alert Box if conflict */}
      {currentQuestion.isConflict && currentQuestion.conflictDetails && (
        <div className="bg-rose-50 border-2 border-rose-300 rounded-3xl p-4 shadow-sm animate-fadeIn">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <h3 className="text-sm font-black text-rose-950">
              {t('clarification.conflictTitle')}
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs font-bold mb-3">
            <div className="p-2.5 rounded-xl bg-white border border-rose-200 text-blue-900">
              <span className="block text-[10px] text-slate-400">{t('clarification.customerSaid')}</span>
              <span className="text-base font-extrabold text-blue-600">
                {currentQuestion.conflictDetails.customerSays}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-rose-200 text-emerald-900">
              <span className="block text-[10px] text-slate-400">{t('clarification.providerSaid')}</span>
              <span className="text-base font-extrabold text-emerald-600">
                {currentQuestion.conflictDetails.providerSays}
              </span>
            </div>
          </div>
          <p className="text-xs text-rose-800 font-medium">
            {t('clarification.conflictDesc')}
          </p>
        </div>
      )}

      {/* Main Question Card */}
      <div className="bg-white rounded-3xl p-5 border-2 border-amber-200 shadow-md">
        <div className="flex items-center justify-between mb-3">
          <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-950 flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-amber-700" />
            <span>{t('clarification.questionFrom', { name: targetName })}</span>
          </span>

          <button
            onClick={handlePlayQuestionAudio}
            className="min-h-[44px] flex items-center gap-1 px-3 py-1 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold active:scale-95 transition-transform"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{t('setup.listen')}</span>
          </button>
        </div>

        {/* Question Text in Localized UI Language */}
        <p className="text-xl font-black text-slate-900 leading-snug mb-2">
          "{displayQuestion}"
        </p>

        {/* 1-Tap Quick Option Buttons (Large buttons) */}
        <div className="mt-5">
          <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
            {t('clarification.tapToAnswer')}
          </label>
          <div className="flex flex-col gap-2">
            {quickOptions.map((opt, idx) => (
              <button
                key={idx}
                onClick={() => handleSelectOption(opt)}
                className="w-full min-h-[48px] py-3.5 px-4 rounded-2xl bg-slate-50 hover:bg-teal-50 border-2 border-slate-200 hover:border-teal-500 active:scale-[0.99] text-left font-extrabold text-sm text-slate-800 hover:text-teal-950 shadow-2xs flex items-center justify-between transition-all"
              >
                <span>{opt}</span>
                <CheckCircle2 className="w-4 h-4 text-teal-600 opacity-60" />
              </button>
            ))}
          </div>
        </div>

        {/* Voice Answer (Push-to-Talk) */}
        <div className="mt-5 pt-4 border-t border-slate-100">
          <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
            {t('clarification.orSpeakAnswer')}
          </label>
          
          <button
            onMouseDown={handleStartPushToTalk}
            onMouseUp={handleStopPushToTalk}
            onTouchStart={(e) => {
              e.preventDefault();
              handleStartPushToTalk();
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              handleStopPushToTalk();
            }}
            className={`w-full min-h-[52px] py-3.5 px-4 rounded-2xl flex items-center justify-center gap-3 font-bold select-none transition-all ${
              isListening
                ? 'bg-rose-600 text-white animate-pulse shadow-lg ring-4 ring-rose-200'
                : 'bg-teal-700 hover:bg-teal-800 text-white shadow-md'
            }`}
          >
            <Mic className="w-6 h-6" />
            <span className="text-sm font-extrabold">
              {isListening ? t('clarification.listeningAnswer') : t('clarification.holdToSpeakAnswer')}
            </span>
          </button>

          {isListening && spokenText && (
            <p className="text-xs text-slate-600 font-medium text-center mt-2 animate-fadeIn">
              {t('clarification.hearing', { text: spokenText })}
            </p>
          )}

          <AudioVisualizer isActive={isListening} color="emerald" />
        </div>
      </div>

      {/* Skip / Next */}
      <button
        onClick={onSkipOrFinish}
        className="w-full min-h-[44px] py-2.5 px-4 rounded-xl text-slate-500 hover:text-slate-700 text-xs font-bold text-center"
      >
        {t('clarification.skipBtn')}
      </button>
    </div>
  );
};
