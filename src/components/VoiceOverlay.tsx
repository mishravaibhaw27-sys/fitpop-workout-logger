import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Mic, MicOff, Send, Sparkles, X } from 'lucide-react';
import type { ThemeMode, VoiceLang } from '../types/workout';
import { triggerHaptic } from '../utils/haptics';

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

interface SpeechRecognitionResultEvent {
  results: ArrayLike<{
    isFinal: boolean;
    [index: number]: { transcript: string };
  }>;
}

interface VoiceOverlayProps {
  isOpen: boolean;
  voiceLang: VoiceLang;
  theme: ThemeMode;
  onChangeLang: (lang: VoiceLang) => void;
  onClose: () => void;
  onSubmitTranscript: (transcript: string) => void;
}

const SAMPLE_COMMANDS = [
  'मैंने 75 केजी से चार रेपिटेशंस बेंच प्रेस किए',
  'Bench press 75 kg 4 reps',
  'Pull ups 15 reps',
  '75 kilo 8 rep squats',
];

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionInstance) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function VoiceOverlay({
  isOpen,
  voiceLang,
  theme,
  onChangeLang,
  onClose,
  onSubmitTranscript,
}: VoiceOverlayProps) {
  const isDark = theme === 'dark';
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const [listening, setListening] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [textInput, setTextInput] = useState('');
  const [statusError, setStatusError] = useState<string | null>(null);
  const speechSupported = Boolean(getSpeechRecognitionCtor());

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }
    setListening(false);
  };

  const startListening = () => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setStatusError('Voice mic is unavailable in this browser. Type your set below instead!');
      return;
    }
    stopListening();
    setStatusError(null);
    setLiveTranscript('');

    let finalText = '';
    const rec = new Ctor();
    rec.lang = voiceLang;
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;

    rec.onresult = (event) => {
      let combined = '';
      for (let i = 0; i < event.results.length; i++) {
        combined += event.results[i][0]?.transcript ?? '';
        if (event.results[i].isFinal) {
          finalText = combined;
        }
      }
      setLiveTranscript(combined.trim());
    };

    rec.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setStatusError('Microphone permission denied. Allow mic access over HTTPS or type below.');
      } else if (event.error === 'no-speech') {
        setStatusError('No speech heard — tap the mic to try again or type below.');
      } else {
        setStatusError(`Voice error (${event.error}). You can type your set below.`);
      }
      setListening(false);
    };

    rec.onend = () => {
      setListening(false);
      const picked = (finalText || '').trim();
      if (picked) {
        onSubmitTranscript(picked);
      }
    };

    try {
      rec.start();
      recognitionRef.current = rec;
      setListening(true);
    } catch {
      setStatusError('Could not start microphone. Try typing your set below.');
      setListening(false);
    }
  };

  useEffect(() => {
    if (!isOpen) {
      stopListening();
      setLiveTranscript('');
      setTextInput('');
      setStatusError(null);
      return;
    }
    if (speechSupported) {
      startListening();
    } else {
      setStatusError('Live mic isn’t supported here — type a Hindi, Hinglish, or English command below!');
    }
    return () => {
      stopListening();
    };
  }, [isOpen, voiceLang]);

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = textInput.trim() || liveTranscript.trim();
    if (!cleaned) return;
    triggerHaptic('tap');
    stopListening();
    onSubmitTranscript(cleaned);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 bg-black/38 backdrop-blur-[6px] flex items-end justify-center"
          onClick={() => {
            stopListening();
            onClose();
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Voice workout logger"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.45 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 100 || info.velocity.y > 480) {
                stopListening();
                onClose();
              }
            }}
            className="w-full max-w-lg rounded-t-[34px] px-5 pt-2.5 pb-6 pb-safe space-y-4 surface-solid"
            style={{
              backgroundColor: 'var(--bg-surface-solid)',
              color: 'var(--text-primary)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Rubber-band swipe handle */}
            <div className="flex justify-center pt-0.5 pb-1">
              <div className="w-11 h-1.5 rounded-full bg-slate-300/80 dark:bg-slate-600/80" />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-bold flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-orange-500" />
                  Voice Logger
                </h2>
                <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  Hindi, Hinglish & English — offline smart parsing
                </p>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  stopListening();
                  onClose();
                }}
                className="w-10 h-10 rounded-full surface-soft flex items-center justify-center"
                aria-label="Close voice logger"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Language Toggle */}
            <div className="flex items-center justify-center gap-2">
              {(['hi-IN', 'en-IN'] as VoiceLang[]).map((lang) => {
                const active = voiceLang === lang;
                return (
                  <motion.button
                    key={lang}
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    id={`voice-lang-${lang}`}
                    onClick={() => {
                      triggerHaptic('tap');
                      onChangeLang(lang);
                    }}
                    className="px-4 min-h-[40px] rounded-full text-xs font-bold transition-colors"
                    style={
                      active
                        ? {
                            background: 'linear-gradient(135deg, #FF6B4A 0%, #EC4899 100%)',
                            color: '#FFFFFF',
                          }
                        : {
                            backgroundColor: 'var(--bg-surface-2)',
                            color: 'var(--text-secondary)',
                          }
                    }
                  >
                    {lang === 'hi-IN' ? 'हिन्दी / Hinglish (hi-IN)' : 'English (en-IN)'}
                  </motion.button>
                );
              })}
            </div>

            {/* Organic Multi-Ring Pulsing Voice Wave */}
            <div className="flex flex-col items-center py-3">
              <div className="relative flex items-center justify-center w-32 h-32">
                {listening && (
                  <>
                    <span
                      className="absolute inset-0 rounded-full animate-pulse-ring"
                      style={{ background: 'linear-gradient(135deg, #FF6B4A, #EC4899)' }}
                    />
                    <span
                      className="absolute inset-2 rounded-full animate-pulse-ring"
                      style={{
                        background: 'linear-gradient(135deg, #EC4899, #7C5CFF)',
                        animationDelay: '0.45s',
                      }}
                    />
                    <span
                      className="absolute inset-4 rounded-full animate-pulse-ring"
                      style={{
                        background: 'linear-gradient(135deg, #38BDF8, #7C5CFF)',
                        animationDelay: '0.9s',
                      }}
                    />
                  </>
                )}
                <motion.button
                  type="button"
                  id="voice-mic-toggle-btn"
                  whileTap={{ scale: 0.9 }}
                  animate={listening ? { scale: [1, 1.06, 1] } : { scale: 1 }}
                  transition={listening ? { duration: 1.4, repeat: Infinity } : { duration: 0.2 }}
                  onClick={() => {
                    triggerHaptic('tap');
                    if (listening) stopListening();
                    else startListening();
                  }}
                  className="relative w-20 h-20 rounded-full text-white flex items-center justify-center shadow-xl"
                  style={{
                    background: listening
                      ? 'linear-gradient(135deg, #FF6B4A 0%, #EC4899 60%, #7C5CFF 100%)'
                      : 'linear-gradient(135deg, #64748B 0%, #475569 100%)',
                  }}
                  aria-label={listening ? 'Stop listening' : 'Start listening'}
                >
                  {listening ? <Mic className="w-9 h-9" /> : <MicOff className="w-8 h-8" />}
                </motion.button>
              </div>

              <p
                className="mt-1 font-display text-sm font-bold"
                style={{ color: listening ? '#FF6B4A' : 'var(--text-secondary)' }}
              >
                {listening
                  ? 'Listening… speak your set!'
                  : speechSupported
                  ? 'Tap mic to speak again'
                  : 'Use the command box below'}
              </p>

              {liveTranscript && (
                <div className="mt-2 w-full rounded-2xl surface-soft px-4 py-2.5 text-center font-bold text-sm">
                  “{liveTranscript}”
                </div>
              )}

              {statusError && (
                <p className="mt-2 text-xs font-medium text-center text-amber-600 dark:text-amber-400 px-2">
                  {statusError}
                </p>
              )}
            </div>

            {/* Type-to-test / Noisy gym input */}
            <form onSubmit={handleTextSubmit} className="space-y-2">
              <label
                htmlFor="voice-text-command-input"
                className="text-xs font-bold uppercase tracking-wide block"
                style={{ color: 'var(--text-muted)' }}
              >
                Type Command (Noisy Gym / Test)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="voice-text-command-input"
                  type="text"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="e.g. Bench press 75 kg 4 reps"
                  className="flex-1 h-[48px] rounded-2xl surface-soft px-3.5 font-semibold outline-none border focus:ring-2"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                    ['--tw-ring-color' as string]: '#FF6B4A',
                  }}
                />
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.92 }}
                  id="voice-text-submit-btn"
                  className="w-12 h-12 rounded-2xl text-white flex items-center justify-center shrink-0 shadow-md"
                  style={{ background: 'linear-gradient(135deg, #FF6B4A 0%, #EC4899 100%)' }}
                  aria-label="Parse command"
                >
                  <Send className="w-5 h-5" />
                </motion.button>
              </div>
            </form>

            {/* Quick Sample Chips */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                Try tapping a sample:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_COMMANDS.map((cmd) => (
                  <motion.button
                    key={cmd}
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => {
                      triggerHaptic('tap');
                      stopListening();
                      onSubmitTranscript(cmd);
                    }}
                    className="px-3 py-1.5 min-h-[34px] rounded-full text-[11.5px] font-semibold"
                    style={{
                      backgroundColor: isDark ? 'rgba(38,45,65,0.9)' : '#ECEFF6',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {cmd}
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
