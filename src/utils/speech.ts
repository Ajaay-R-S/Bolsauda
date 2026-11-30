import { LanguageCode } from '../types';
import { SUPPORTED_LANGUAGES, UI_STRINGS } from './languages';

export interface SpeechRecognitionResultPayload {
  transcript: string;
  confidence: number;
  isFinal: boolean;
}

// Typing for Web Speech API
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

class SpeechService {
  private recognition: any = null;
  private isListening = false;
  private currentSpeakerLang: LanguageCode = 'en';
  private consecutiveLowConfidenceCount = 0;
  private silenceTimer: any = null;
  private silenceRepromptCount = 0;
  private onResultCallback: ((result: SpeechRecognitionResultPayload) => void) | null = null;
  private onErrorCallback: ((errorMsg: string, isNoise: boolean) => void) | null = null;
  private onSilenceCallback: ((repromptCount: number) => void) | null = null;

  constructor() {
    this.initRecognition();
  }

  private initRecognition() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      try {
        this.recognition = new SpeechRec();
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.maxAlternatives = 1;

        this.recognition.onresult = (event: any) => {
          this.resetSilenceTimer();
          let interimTranscript = '';
          let finalTranscript = '';
          let confidence = 0.9;

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            const item = event.results[i];
            if (item.isFinal) {
              finalTranscript += item[0].transcript;
              if (item[0].confidence !== undefined && item[0].confidence > 0) {
                confidence = item[0].confidence;
              }
            } else {
              interimTranscript += item[0].transcript;
            }
          }

          const text = finalTranscript || interimTranscript;
          const isFinal = Boolean(finalTranscript);

          if (isFinal) {
            // Check confidence
            if (confidence < 0.7 && text.trim().length > 0) {
              this.consecutiveLowConfidenceCount++;
              if (this.onErrorCallback) {
                const prompt = this.consecutiveLowConfidenceCount >= 2
                  ? 'low_confidence_fallback'
                  : 'low_confidence';
                this.onErrorCallback(prompt, false);
              }
            } else {
              this.consecutiveLowConfidenceCount = 0;
            }
          }

          if (this.onResultCallback && text.trim().length > 0) {
            this.onResultCallback({
              transcript: text,
              confidence,
              isFinal
            });
          }
        };

        this.recognition.onerror = (event: any) => {
          console.warn('Speech recognition event error:', event.error);
          if (event.error === 'no-speech') {
            this.handleSilence();
          } else if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            if (this.onErrorCallback) {
              this.onErrorCallback('permission_denied', false);
            }
          } else if (event.error === 'audio-capture' || event.error === 'network') {
            if (this.onErrorCallback) {
              this.onErrorCallback('too_noisy', true);
            }
          }
        };

        this.recognition.onend = () => {
          if (this.isListening) {
            // Attempt restart if still flagged as listening (push-to-talk still held)
            try {
              this.recognition.start();
            } catch (e) {
              this.isListening = false;
            }
          }
        };
      } catch (err) {
        console.error('Failed to init Web Speech Recognition:', err);
      }
    }
  }

  public isAvailable(): boolean {
    return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  public startListening(
    lang: LanguageCode,
    onResult: (result: SpeechRecognitionResultPayload) => void,
    onError?: (errorMsg: string, isNoise: boolean) => void,
    onSilence?: (repromptCount: number) => void
  ) {
    this.currentSpeakerLang = lang;
    this.onResultCallback = onResult;
    this.onErrorCallback = onError || null;
    this.onSilenceCallback = onSilence || null;
    this.consecutiveLowConfidenceCount = 0;
    this.silenceRepromptCount = 0;

    const langInfo = SUPPORTED_LANGUAGES.find(l => l.code === lang);
    const locale = langInfo ? langInfo.locale : 'en-IN';

    if (this.recognition) {
      try {
        this.recognition.lang = locale;
        this.recognition.start();
        this.isListening = true;
      } catch (e) {
        // Recognition might already be running
        this.isListening = true;
      }
    } else {
      if (this.onErrorCallback) {
        this.onErrorCallback('speech_unsupported', false);
      }
    }

    this.startSilenceTimer();
  }

  public stopListening() {
    this.isListening = false;
    this.clearSilenceTimer();
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {
        // ignore
      }
    }
  }

  private startSilenceTimer() {
    this.clearSilenceTimer();
    // 8-second silence rule from prompt: "Silence: After 8 seconds, re-prompt. After two re-prompts, offer tap-to-answer buttons."
    this.silenceTimer = setTimeout(() => {
      this.handleSilence();
    }, 8000);
  }

  private resetSilenceTimer() {
    if (this.isListening) {
      this.startSilenceTimer();
    }
  }

  private clearSilenceTimer() {
    if (this.silenceTimer) {
      clearTimeout(this.silenceTimer);
      this.silenceTimer = null;
    }
  }

  private handleSilence() {
    this.silenceRepromptCount++;
    if (this.onSilenceCallback) {
      this.onSilenceCallback(this.silenceRepromptCount);
    }
    if (this.silenceRepromptCount < 2) {
      // Re-prompt politely in user's language
      const msg = UI_STRINGS[this.currentSpeakerLang]?.silencePrompt || UI_STRINGS['en'].silencePrompt;
      this.speak(msg, this.currentSpeakerLang);
      this.startSilenceTimer();
    }
  }

  /**
   * Text-to-Speech synthesis
   * If a TTS voice for a language is not installed, fall back to en-IN or hi-IN and still show the text on screen.
   */
  public speak(text: string, lang: LanguageCode, onEnd?: () => void): Promise<void> {
    return new Promise((resolve) => {
      if (!('speechSynthesis' in window)) {
        if (onEnd) onEnd();
        resolve();
        return;
      }

      window.speechSynthesis.cancel(); // Stop any pending speech

      const utterance = new SpeechSynthesisUtterance(text);
      const langInfo = SUPPORTED_LANGUAGES.find(l => l.code === lang);
      utterance.lang = langInfo ? langInfo.locale : 'en-IN';
      utterance.rate = 0.95; // slightly slower for maximum clarity in budget phone speakers
      utterance.pitch = 1.0;

      // Try to find matching voice, with fallbacks to en-IN or hi-IN
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        let matchingVoice = voices.find(v => v.lang === langInfo?.locale || v.lang.startsWith(lang));
        if (!matchingVoice) {
          matchingVoice = voices.find(v => v.lang.includes('en-IN') || v.lang.startsWith('en')) ||
                          voices.find(v => v.lang.includes('hi-IN') || v.lang.startsWith('hi'));
        }
        if (matchingVoice) {
          utterance.voice = matchingVoice;
        }
      }

      utterance.onend = () => {
        if (onEnd) onEnd();
        resolve();
      };

      utterance.onerror = (e) => {
        console.warn('Speech synthesis error:', e);
        if (onEnd) onEnd();
        resolve();
      };

      window.speechSynthesis.speak(utterance);
    });
  }

  public stopSpeaking() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }
}

export const speechService = new SpeechService();
