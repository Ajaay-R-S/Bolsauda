import React, { useState, useEffect, useRef } from 'react';
import { Mic, CheckCheck, AlertTriangle, Sparkles } from 'lucide-react';
import { DealRecord, TranscriptItem, LanguageCode } from '../types';
import { UI_STRINGS } from '../utils/languages';
import { speechService } from '../utils/speech';
import { AudioVisualizer } from '../components/AudioVisualizer';
import { DEMO_SCRIPTS } from '../utils/demoData';
import { useLanguage } from '../i18n';

interface ConversationScreenProps {
  deal: DealRecord;
  onAddTranscriptItem: (item: Omit<TranscriptItem, 'id' | 'timestamp'>) => void;
  onFinishConversation: () => void;
  soundEnabled: boolean;
}

export const ConversationScreen: React.FC<ConversationScreenProps> = ({
  deal,
  onAddTranscriptItem,
  onFinishConversation,
  soundEnabled
}) => {
  const { t } = useLanguage();
  const [activeSpeaker, setActiveSpeaker] = useState<'customer' | 'provider' | null>(null);
  const [currentInterimText, setCurrentInterimText] = useState('');
  const [noiseAlert, setNoiseAlert] = useState<string | null>(null);
  const [showFallbackOptions, setShowFallbackOptions] = useState(false);
  const [manualInput, setManualInput] = useState('');
  const [showDemoScriptsDrawer, setShowDemoScriptsDrawer] = useState(false);
  const [speechUnavailable, setSpeechUnavailable] = useState(false);

  const transcriptEndRef = useRef<HTMLDivElement>(null);

  // Check speech API availability once on mount
  useEffect(() => {
    if (!speechService.isAvailable()) {
      setSpeechUnavailable(true);
    }
  }, []);

  // Auto scroll transcript to bottom
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [deal.transcript, currentInterimText]);

  // Start Push-to-Talk for speaker
  const handleStartPushToTalk = (speaker: 'customer' | 'provider') => {
    setActiveSpeaker(speaker);
    setCurrentInterimText('');
    setNoiseAlert(null);

    const lang: LanguageCode = speaker === 'customer'
      ? deal.parties.customer.language
      : deal.parties.provider.language;

    speechService.startListening(
      lang,
      (res) => {
        setCurrentInterimText(res.transcript);

        if (res.isFinal && res.transcript.trim()) {
          const speakerName = speaker === 'customer'
            ? deal.parties.customer.name
            : deal.parties.provider.name;

          onAddTranscriptItem({
            speaker,
            speakerName,
            text: res.transcript.trim(),
            confidence: res.confidence
          });
          setCurrentInterimText('');
        }
      },
      (errorMsg, isNoise) => {
        if (isNoise) {
          const prompt = UI_STRINGS[lang]?.tooNoisy || t('alerts.tooNoisy');
          setNoiseAlert(prompt);
          if (soundEnabled) speechService.speak(prompt, lang);
        } else if (errorMsg === 'low_confidence_fallback') {
          setShowFallbackOptions(true);
        } else if (errorMsg === 'permission_denied') {
          setSpeechUnavailable(false); // speech API exists, just permission issue
          setNoiseAlert(t('alerts.permissionDenied'));
        } else if (errorMsg === 'speech_unsupported') {
          setSpeechUnavailable(true);
          setNoiseAlert(t('alerts.unsupportedBrowser'));
        } else {
          const prompt = UI_STRINGS[lang]?.didNotCatch || t('alerts.didNotCatch');
          setNoiseAlert(prompt);
          if (soundEnabled) speechService.speak(prompt, lang);
        }
      },
      (reprompts) => {
        if (reprompts >= 2) {
          setShowFallbackOptions(true);
        }
      }
    );
  };

  // Stop Push-to-Talk
  const handleStopPushToTalk = () => {
    if (!activeSpeaker) return;
    
    // If there was interim text that wasn't finalized yet, commit it
    if (currentInterimText.trim()) {
      const speakerName = activeSpeaker === 'customer'
        ? deal.parties.customer.name
        : deal.parties.provider.name;

      onAddTranscriptItem({
        speaker: activeSpeaker,
        speakerName,
        text: currentInterimText.trim(),
        confidence: 0.95
      });
      setCurrentInterimText('');
    }

    speechService.stopListening();
    setActiveSpeaker(null);
  };

  // Manual phrase injection (for testing without a microphone)
  const handleInjectPhrase = (speaker: 'customer' | 'provider', phrase: string) => {
    const speakerName = speaker === 'customer'
      ? deal.parties.customer.name
      : deal.parties.provider.name;

    onAddTranscriptItem({
      speaker,
      speakerName,
      text: phrase,
      confidence: 0.99
    });
  };

  const handleCustomManualSubmit = (speaker: 'customer' | 'provider') => {
    if (!manualInput.trim()) return;
    handleInjectPhrase(speaker, manualInput.trim());
    setManualInput('');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-6.5rem)] max-w-md mx-auto justify-between pb-3">
      {/* Speech API Unavailable — persistent yellow banner */}
      {speechUnavailable && (
        <div className="mb-2 p-3 rounded-2xl bg-yellow-50 border border-yellow-400 flex items-start gap-2 text-xs text-yellow-900 font-semibold">
          <AlertTriangle className="w-4 h-4 text-yellow-600 shrink-0 mt-0.5" />
          <span>{t('alerts.unsupportedBrowser')}</span>
        </div>
      )}
      {/* Top Header / Instructions */}
      <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
            <span className="text-xs font-black uppercase text-teal-800 tracking-wider">
              {t('conversation.stepBadge')}
            </span>
          </div>

          <button
            onClick={() => setShowDemoScriptsDrawer(!showDemoScriptsDrawer)}
            className="flex items-center gap-1 text-[11px] font-bold text-teal-700 bg-teal-50 px-2.5 py-1.5 rounded-lg border border-teal-200 min-h-[36px]"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>{t('conversation.demoScripts')}</span>
          </button>
        </div>

        <p className="text-xs text-slate-600 font-medium leading-relaxed">
          {t('conversation.instructions')}
        </p>

        {/* Noise / Unclear Audio Warning Banner */}
        {noiseAlert && (
          <div className="mt-2 p-2.5 rounded-xl bg-amber-50 border border-amber-300 flex items-center gap-2 text-xs text-amber-900 font-bold animate-fadeIn">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{noiseAlert}</span>
          </div>
        )}
      </div>

      {/* Demo Scripts Drawer (Quick 1-tap realistic dialogues) */}
      {showDemoScriptsDrawer && (
        <div className="bg-slate-900 text-white rounded-2xl p-3 my-2 shadow-xl border border-slate-700 animate-fadeIn">
          <div className="flex items-center justify-between mb-2 pb-1 border-b border-slate-800">
            <span className="text-xs font-bold text-amber-400">
              {t('conversation.demoDrawerTitle')}
            </span>
            <button
              onClick={() => setShowDemoScriptsDrawer(false)}
              className="text-xs text-slate-400 hover:text-white min-h-[36px] px-2"
            >
              {t('conversation.close')}
            </button>
          </div>

          <div className="max-h-48 overflow-y-auto flex flex-col gap-1.5 text-xs">
            {DEMO_SCRIPTS.flatMap((s) => s.steps).map((step, idx) => (
              <button
                key={idx}
                onClick={() => {
                  handleInjectPhrase(step.speaker, step.text);
                }}
                className="text-left p-2 rounded-xl bg-slate-800 hover:bg-slate-700 active:bg-slate-600 flex items-start gap-2 transition-all border border-slate-700/60 min-h-[44px]"
              >
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold uppercase shrink-0 ${
                  step.speaker === 'customer' ? 'bg-blue-600 text-white' : 'bg-emerald-600 text-white'
                }`}>
                  {step.speaker === 'customer' ? t('setup.customer') : t('setup.provider')}
                </span>
                <span className="text-slate-200 text-xs leading-snug">
                  "{step.text}"
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Live Transcript Area */}
      <div className="flex-1 my-2 overflow-y-auto px-1 space-y-2.5">
        {deal.transcript.length === 0 && !currentInterimText && (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400 border-2 border-dashed border-slate-200 rounded-3xl">
            <Mic className="w-12 h-12 text-slate-300 mb-2 stroke-1" />
            <p className="font-bold text-sm text-slate-600">{t('conversation.emptyTitle')}</p>
            <p className="text-xs text-slate-400 max-w-xs mt-1">
              {t('conversation.emptyDesc')}
            </p>
          </div>
        )}

        {deal.transcript.map((item) => {
          const isCustomer = item.speaker === 'customer';
          return (
            <div
              key={item.id}
              className={`flex flex-col ${isCustomer ? 'items-start' : 'items-end'} animate-fadeIn`}
            >
              <div className="flex items-center gap-1.5 mb-0.5 px-1">
                <span className={`text-[10px] font-black uppercase tracking-wider ${
                  isCustomer ? 'text-blue-700' : 'text-emerald-700'
                }`}>
                  {item.speakerName} ({isCustomer ? t('setup.customer') : t('setup.provider')})
                </span>
                <span className="text-[10px] text-slate-400">
                  {item.timestamp}
                </span>
              </div>

              <div
                className={`max-w-[85%] p-3.5 rounded-2xl text-sm font-medium leading-relaxed shadow-xs ${
                  isCustomer
                    ? 'bg-blue-600 text-white rounded-tl-xs'
                    : 'bg-emerald-600 text-white rounded-tr-xs'
                }`}
              >
                {item.text}
              </div>
            </div>
          );
        })}

        {/* Interim / currently speaking preview */}
        {activeSpeaker && currentInterimText && (
          <div
            className={`flex flex-col ${
              activeSpeaker === 'customer' ? 'items-start' : 'items-end'
            } animate-pulse`}
          >
            <div className="flex items-center gap-1.5 mb-0.5 px-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-600">
                {t('conversation.listeningFor', {
                  name: activeSpeaker === 'customer' ? deal.parties.customer.name : deal.parties.provider.name
                })}
              </span>
            </div>
            <div className="max-w-[85%] p-3.5 rounded-2xl text-sm font-medium bg-amber-100 text-slate-900 border border-amber-300">
              {currentInterimText}
            </div>
          </div>
        )}

        {/* Fallback Tappable Options if audio was unclear after 2 attempts */}
        {showFallbackOptions && (
          <div className="bg-white border-2 border-amber-400 rounded-2xl p-3 shadow-md animate-fadeIn">
            <p className="text-xs font-bold text-amber-900 mb-2">
              {t('conversation.fallbackTitle')}
            </p>
            <div className="flex flex-col gap-1.5">
              {[
                t('conversation.fallbackOption1'),
                t('conversation.fallbackOption2'),
                t('conversation.fallbackOption3')
              ].map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    handleInjectPhrase('customer', opt);
                    setShowFallbackOptions(false);
                  }}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-slate-900 text-xs font-bold text-left"
                >
                  + {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        <div ref={transcriptEndRef} />
      </div>

      {/* Waveform visualizer when speaking */}
      {activeSpeaker && (
        <AudioVisualizer
          isActive={Boolean(activeSpeaker)}
          color={activeSpeaker === 'customer' ? 'blue' : 'emerald'}
          speakerName={activeSpeaker === 'customer' ? deal.parties.customer.name : deal.parties.provider.name}
        />
      )}

      {/* Quick Manual text input for complete flexibility */}
      <div className="flex items-center gap-1.5 px-1 mb-2">
        <input
          type="text"
          value={manualInput}
          onChange={(e) => setManualInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleCustomManualSubmit('customer');
          }}
          placeholder={t('conversation.manualInputPlaceholder')}
          className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium focus:border-teal-600 outline-none"
        />
        <button
          onClick={() => handleCustomManualSubmit('customer')}
          disabled={!manualInput.trim()}
          className="min-h-[44px] px-3 py-2 rounded-xl bg-blue-100 hover:bg-blue-200 text-blue-800 text-xs font-bold disabled:opacity-50"
        >
          {t('conversation.customerBtn')}
        </button>
        <button
          onClick={() => handleCustomManualSubmit('provider')}
          disabled={!manualInput.trim()}
          className="min-h-[44px] px-3 py-2 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-xs font-bold disabled:opacity-50"
        >
          {t('conversation.providerBtn')}
        </button>
      </div>

      {/* Dual Big Push-To-Talk Mic Buttons & Finish Button */}
      <div className="flex flex-col gap-2 pt-1">
        <div className="grid grid-cols-2 gap-3">
          {/* Customer Big Mic Button */}
          <button
            onMouseDown={() => handleStartPushToTalk('customer')}
            onMouseUp={handleStopPushToTalk}
            onTouchStart={(e) => {
              e.preventDefault();
              handleStartPushToTalk('customer');
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              handleStopPushToTalk();
            }}
            className={`min-h-[96px] py-3 px-3 rounded-3xl flex flex-col items-center justify-center gap-1 select-none transition-all ${
              activeSpeaker === 'customer'
                ? 'bg-blue-700 text-white scale-[1.03] shadow-xl ring-4 ring-blue-300'
                : 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 active:bg-blue-700'
            }`}
          >
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <Mic className="w-6 h-6 text-white" />
            </div>
            <span className="font-extrabold text-xs uppercase tracking-wide leading-none truncate max-w-[120px]">
              {deal.parties.customer.name || t('setup.customer')}
            </span>
            <span className="text-[11px] font-bold text-blue-100">
              {activeSpeaker === 'customer' ? t('conversation.speakingRelease') : t('conversation.holdToSpeak')}
            </span>
          </button>

          {/* Provider Big Mic Button */}
          <button
            onMouseDown={() => handleStartPushToTalk('provider')}
            onMouseUp={handleStopPushToTalk}
            onTouchStart={(e) => {
              e.preventDefault();
              handleStartPushToTalk('provider');
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              handleStopPushToTalk();
            }}
            className={`min-h-[96px] py-3 px-3 rounded-3xl flex flex-col items-center justify-center gap-1 select-none transition-all ${
              activeSpeaker === 'provider'
                ? 'bg-emerald-700 text-white scale-[1.03] shadow-xl ring-4 ring-emerald-300'
                : 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 active:bg-emerald-700'
            }`}
          >
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <Mic className="w-6 h-6 text-white" />
            </div>
            <span className="font-extrabold text-xs uppercase tracking-wide leading-none truncate max-w-[120px]">
              {deal.parties.provider.name || t('setup.provider')}
            </span>
            <span className="text-[11px] font-bold text-emerald-100">
              {activeSpeaker === 'provider' ? t('conversation.speakingRelease') : t('conversation.holdToSpeak')}
            </span>
          </button>
        </div>

        {/* Done / Extract Deal Button */}
        <button
          onClick={onFinishConversation}
          disabled={deal.transcript.length === 0}
          className={`w-full min-h-[52px] py-3 px-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all ${
            deal.transcript.length > 0
              ? 'bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-slate-950 shadow-md shadow-amber-500/30'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          <CheckCheck className="w-5 h-5" />
          <span>{t('conversation.doneBtn')}</span>
        </button>
      </div>
    </div>
  );
};
