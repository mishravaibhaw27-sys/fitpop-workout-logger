import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import {
  BODY_TYPE_HONEST_NOTE,
  BODY_TYPES,
  suggestBodyTypeFromQuiz,
  type BodyTypeLang,
  type BodyTypeQuizAnswers,
} from '../data/bodyTypes';
import type { AppLocale, BodyTypeId, ThemeMode } from '../types/workout';
import { AccessibleOverlay } from './AccessibleOverlay';
import { BackButton } from './BackButton';

interface BodyTypeReferenceOverlayProps {
  isOpen: boolean;
  selectedBodyType: BodyTypeId | null | undefined;
  sex?: 'male' | 'female' | null;
  theme: ThemeMode;
  appLocale: AppLocale;
  onSelect: (id: BodyTypeId) => void;
  onSkip?: () => void;
  onClose: () => void;
}

/**
 * Clean flat inline geometric SVG silhouettes (NO blur, NO filters, NO gradients, NO drop-shadow).
 * Distinct shoulder width, waist ratio, ribcage thickness, and limb proportions per body type.
 */
export function BodyTypeSilhouette({
  id,
  sex,
  isDark,
  active = false,
  size = 64,
}: {
  id: BodyTypeId;
  sex?: 'male' | 'female' | null;
  isDark: boolean;
  active?: boolean;
  size?: number;
}) {
  const isFemale = sex === 'female';
  const fill = active
    ? isDark
      ? '#4A2026'
      : '#FDE8E8'
    : isDark
    ? '#232B3A'
    : '#E6EAF2';
  const stroke = active ? '#E5484D' : isDark ? '#64748B' : '#475569';

  // Proportions (center X = 32, total viewBox = 0 0 64 96)
  const dims: Record<
    BodyTypeId,
    { sh: number; chest: number; waist: number; hip: number; arm: number; leg: number }
  > = {
    ectomorph: { sh: 10.5, chest: 8.5, waist: 7.2, hip: 8.2, arm: 3.1, leg: 3.9 },
    ecto_mesomorph: { sh: 13.5, chest: 10.8, waist: 8.0, hip: 9.2, arm: 3.8, leg: 4.5 },
    mesomorph: { sh: 15.0, chest: 12.2, waist: 8.6, hip: 9.8, arm: 4.6, leg: 5.2 },
    meso_endomorph: { sh: 16.0, chest: 13.8, waist: 12.2, hip: 12.8, arm: 5.2, leg: 5.8 },
    endomorph: { sh: 14.2, chest: 13.6, waist: 14.0, hip: 14.6, arm: 5.0, leg: 5.8 },
    ecto_endomorph: { sh: 10.8, chest: 9.8, waist: 12.2, hip: 11.4, arm: 3.2, leg: 4.0 },
  };

  const base = dims[id];
  const sh = isFemale ? base.sh * 0.88 : base.sh;
  const hip = isFemale ? base.hip * 1.12 : base.hip;
  const waist = isFemale && id !== 'ecto_endomorph' && id !== 'endomorph' ? base.waist * 0.88 : base.waist;
  const cx = 32;

  const torsoPath = `
    M ${cx - sh} 25
    Q ${cx} 20 ${cx + sh} 25
    L ${cx + base.chest} 36
    Q ${cx + waist} 44 ${cx + hip} 54
    L ${cx + hip - 1} 58
    L ${cx - hip + 1} 58
    L ${cx - hip} 54
    Q ${cx - waist} 44 ${cx - base.chest} 36
    Z
  `;

  return (
    <svg
      width={size}
      height={Math.round(size * 1.45)}
      viewBox="0 0 64 96"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Head */}
      <circle cx={cx} cy="12" r="7" fill={fill} stroke={stroke} strokeWidth="2" />
      {/* Neck */}
      <rect x={cx - 3.2} y="19" width="6.4" height="5" rx="2" fill={fill} stroke={stroke} strokeWidth="1.6" />
      {/* Left & Right Arms */}
      <rect
        x={cx - sh - base.arm - 1}
        y="26"
        width={base.arm + 1}
        height="27"
        rx={base.arm / 2 + 0.5}
        fill={fill}
        stroke={stroke}
        strokeWidth="1.8"
      />
      <rect
        x={cx + sh}
        y="26"
        width={base.arm + 1}
        height="27"
        rx={base.arm / 2 + 0.5}
        fill={fill}
        stroke={stroke}
        strokeWidth="1.8"
      />
      {/* Left & Right Legs */}
      <rect
        x={cx - hip * 0.72 - base.leg * 0.25}
        y="56"
        width={base.leg * 1.5}
        height="34"
        rx={base.leg * 0.75}
        fill={fill}
        stroke={stroke}
        strokeWidth="1.8"
      />
      <rect
        x={cx + hip * 0.72 - base.leg * 1.25}
        y="56"
        width={base.leg * 1.5}
        height="34"
        rx={base.leg * 0.75}
        fill={fill}
        stroke={stroke}
        strokeWidth="1.8"
      />
      {/* Torso */}
      <path d={torsoPath} fill={fill} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
      {/* Belly highlight ring cue ONLY for ecto_endomorph skinny-fat clarity */}
      {id === 'ecto_endomorph' && (
        <ellipse
          cx={cx}
          cy="47.5"
          rx={waist * 0.62}
          ry="5.2"
          fill={active ? 'rgba(229,72,77,0.22)' : isDark ? 'rgba(248,250,252,0.12)' : 'rgba(71,85,105,0.14)'}
          stroke={stroke}
          strokeWidth="1.2"
          strokeDasharray="2 2"
        />
      )}
    </svg>
  );
}

function getInitialLang(appLocale: AppLocale): BodyTypeLang {
  if (appLocale === 'hi-Latn' || appLocale === 'hi') return 'hi';
  try {
    if (window.localStorage.getItem('exerciseLawsLang_v1') === 'hi') return 'hi';
  } catch {
    // ignore
  }
  return 'en';
}

export function BodyTypeReferenceOverlay({
  isOpen,
  selectedBodyType,
  sex,
  theme,
  appLocale,
  onSelect,
  onSkip,
  onClose,
}: BodyTypeReferenceOverlayProps) {
  const isDark = theme === 'dark';
  const [lang, setLang] = useState<BodyTypeLang>(() => getInitialLang(appLocale));
  const [draft, setDraft] = useState<BodyTypeId | null>(selectedBodyType ?? null);
  const [quizOpen, setQuizOpen] = useState(false);
  const [quiz, setQuiz] = useState<BodyTypeQuizAnswers>({
    frame: null,
    gain: null,
    storage: null,
  });
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (!isOpen) return;
    setDraft(selectedBodyType ?? null);
    setLang(getInitialLang(appLocale));
  }, [isOpen, selectedBodyType, appLocale]);

  const suggestedMatch = useMemo(() => suggestBodyTypeFromQuiz(quiz), [quiz]);

  // Smoothly scroll suggested card into view when all 3 questions are answered
  useEffect(() => {
    if (!isOpen || !suggestedMatch) return;
    const el = cardRefs.current[suggestedMatch];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [isOpen, suggestedMatch]);

  const draftInfo = draft ? BODY_TYPES.find((b) => b.id === draft) : null;

  return (
    <AccessibleOverlay
      isOpen={isOpen}
      onClose={onClose}
      id="body-type-reference-overlay"
      ariaLabelledBy="body-type-guide-title"
      closeOnBack
      bare
      className="fixed inset-0 z-[120] flex flex-col"
    >
      <div
        className="w-full h-[100dvh] flex flex-col overflow-hidden"
        style={{ backgroundColor: 'var(--bg-app)', color: 'var(--text-primary)' }}
      >
        {/* Top Header */}
        <header
          className="px-4 pb-3 border-b flex items-center justify-between gap-2 shrink-0"
          style={{
            paddingTop: 'calc(env(safe-area-inset-top) + 10px)',
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="flex items-center gap-1 min-w-0">
            <BackButton onClick={onClose} ariaLabel="Close Body Type Guide" />
            <h1
              id="body-type-guide-title"
              className="font-display text-[18px] font-bold leading-none truncate"
            >
              {lang === 'hi' ? 'Body Type Guide' : 'Body Type Guide'}
            </h1>
          </div>

          <div
            role="group"
            aria-label="Language"
            className="flex items-center p-0.5 rounded-full shrink-0"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              border: '1px solid var(--border)',
            }}
          >
            <button
              id="bt-lang-en"
              type="button"
              aria-pressed={lang === 'en'}
              onClick={() => setLang('en')}
              className="h-7 px-2.5 rounded-full text-[11.5px] font-semibold tap-bounce"
              style={
                lang === 'en'
                  ? { backgroundColor: '#E5484D', color: '#FFFFFF' }
                  : { color: 'var(--text-secondary)' }
              }
            >
              English
            </button>
            <button
              id="bt-lang-hi"
              type="button"
              aria-pressed={lang === 'hi'}
              onClick={() => setLang('hi')}
              className="h-7 px-2.5 rounded-full text-[11.5px] font-semibold tap-bounce"
              style={
                lang === 'hi'
                  ? { backgroundColor: '#E5484D', color: '#FFFFFF' }
                  : { color: 'var(--text-secondary)' }
              }
            >
              Hinglish
            </button>
          </div>
        </header>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-3.5 space-y-3.5 max-w-lg w-full mx-auto">
          {/* Collapsible 3-Question Quick Matcher */}
          <section className="surface-card rounded-[22px] overflow-hidden">
            <button
              id="bt-quiz-toggle"
              type="button"
              aria-expanded={quizOpen}
              onClick={() => setQuizOpen((v) => !v)}
              className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left tap-bounce"
            >
              <span className="flex items-center gap-2 min-w-0">
                <Sparkles className="w-4 h-4 shrink-0" style={{ color: '#E5484D' }} aria-hidden="true" />
                <span className="text-[13px] font-semibold truncate">
                  {lang === 'hi'
                    ? 'Sure nahi? 15-sec check (3 sawal)'
                    : 'Not sure? Take 15-sec check (3 questions)'}
                </span>
              </span>
              {quizOpen ? (
                <ChevronUp className="w-4 h-4 shrink-0" style={{ color: 'var(--text-secondary)' }} />
              ) : (
                <ChevronDown className="w-4 h-4 shrink-0" style={{ color: 'var(--text-secondary)' }} />
              )}
            </button>

            {quizOpen && (
              <div
                className="px-4 pb-4 pt-2 space-y-3 border-t"
                style={{ borderColor: 'var(--border)' }}
              >
                {/* Q1 */}
                <div className="space-y-1.5">
                  <p className="text-[12px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {lang === 'hi' ? '1. Bone frame / shoulders & kalai?' : '1. Bone frame / shoulders & wrist?'}
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        ['slim', lang === 'hi' ? 'Slim / patla' : 'Slim / narrow'],
                        ['medium', lang === 'hi' ? 'Medium' : 'Medium'],
                        ['broad', lang === 'hi' ? 'Broad / chauda' : 'Broad / solid'],
                      ] as const
                    ).map(([val, label]) => (
                      <button
                        key={val}
                        id={`bt-q1-${val}`}
                        type="button"
                        onClick={() => setQuiz((q) => ({ ...q, frame: val }))}
                        className="min-h-[38px] px-2 rounded-full text-[11.5px] font-semibold tap-bounce"
                        style={
                          quiz.frame === val
                            ? { backgroundColor: '#E5484D', color: '#FFFFFF' }
                            : { backgroundColor: 'var(--bg-subtle)', color: 'var(--text-primary)' }
                        }
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Q2 */}
                <div className="space-y-1.5">
                  <p className="text-[12px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {lang === 'hi' ? '2. Weight gain tendency?' : '2. Gaining weight?'}
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        ['hard', lang === 'hi' ? 'Mushkil' : 'Hard to gain'],
                        ['muscle', lang === 'hi' ? 'Muscle aasaan' : 'Muscle easily'],
                        ['fat', lang === 'hi' ? 'Fat jaldi' : 'Fat easily'],
                      ] as const
                    ).map(([val, label]) => (
                      <button
                        key={val}
                        id={`bt-q2-${val}`}
                        type="button"
                        onClick={() => setQuiz((q) => ({ ...q, gain: val }))}
                        className="min-h-[38px] px-2 rounded-full text-[11.5px] font-semibold tap-bounce"
                        style={
                          quiz.gain === val
                            ? { backgroundColor: '#E5484D', color: '#FFFFFF' }
                            : { backgroundColor: 'var(--bg-subtle)', color: 'var(--text-primary)' }
                        }
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Q3 */}
                <div className="space-y-1.5">
                  <p className="text-[12px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {lang === 'hi' ? '3. Fat kahan jama hota hai?' : '3. Fat storage pattern?'}
                  </p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {(
                      [
                        ['lean', lang === 'hi' ? 'Bahut lean rehta hai' : 'Stays very lean'],
                        ['even', lang === 'hi' ? 'Even / athletic' : 'Even / athletic'],
                        [
                          'belly',
                          lang === 'hi'
                            ? 'Zyada pet / midsection (patle haath-pair ke saath bhi)'
                            : 'Mostly belly / midsection (even with slim arms)',
                        ],
                      ] as const
                    ).map(([val, label]) => (
                      <button
                        key={val}
                        id={`bt-q3-${val}`}
                        type="button"
                        onClick={() => setQuiz((q) => ({ ...q, storage: val }))}
                        className="min-h-[38px] px-3 py-1.5 rounded-full text-[11.5px] font-semibold text-left tap-bounce"
                        style={
                          quiz.storage === val
                            ? { backgroundColor: '#E5484D', color: '#FFFFFF' }
                            : { backgroundColor: 'var(--bg-subtle)', color: 'var(--text-primary)' }
                        }
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {suggestedMatch && (
                  <p className="text-[12px] font-semibold" style={{ color: '#E5484D' }}>
                    {lang === 'hi' ? 'Suggested Match: ' : 'Suggested Match: '}
                    {BODY_TYPES.find((b) => b.id === suggestedMatch)?.[lang].label}
                    {lang === 'hi' ? ' — neeche tap karke confirm karein.' : ' — tap the card below to confirm.'}
                  </p>
                )}
              </div>
            )}
          </section>

          {/* 6 Distinct Silhouette Cards */}
          <div className="space-y-3">
            {BODY_TYPES.map((bt) => {
              const copy = bt[lang];
              const isSelected = draft === bt.id;
              const isSuggested = suggestedMatch === bt.id;
              return (
                <button
                  key={bt.id}
                  ref={(el) => {
                    cardRefs.current[bt.id] = el;
                  }}
                  id={`bt-card-${bt.id}`}
                  type="button"
                  onClick={() => setDraft(bt.id)}
                  className="w-full rounded-[22px] p-3.5 text-left flex gap-3.5 items-start tap-bounce"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: isSelected
                      ? '2px solid #E5484D'
                      : isSuggested
                      ? '2px solid rgba(229, 72, 77, 0.55)'
                      : '1px solid var(--border)',
                  }}
                >
                  <div
                    className="rounded-[18px] px-2 py-2 flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'var(--bg-subtle)' }}
                  >
                    <BodyTypeSilhouette id={bt.id} sex={sex} isDark={isDark} active={isSelected} size={52} />
                  </div>

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-display text-[15.5px] font-bold leading-tight">
                        {copy.label}
                      </span>
                      <span
                        className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: 'var(--bg-subtle)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {copy.shortTag}
                      </span>
                      {isSuggested && (
                        <span
                          className="text-[11px] font-bold px-2 py-0.5 rounded-full text-white"
                          style={{ backgroundColor: '#E5484D' }}
                        >
                          {lang === 'hi' ? 'Suggested Match' : 'Suggested Match'}
                        </span>
                      )}
                      {isSelected && (
                        <span
                          className="ml-auto w-5 h-5 rounded-full flex items-center justify-center text-white shrink-0"
                          style={{ backgroundColor: '#E5484D' }}
                          aria-label="Selected"
                        >
                          <Check className="w-3.5 h-3.5" strokeWidth={2.8} />
                        </span>
                      )}
                    </div>

                    <p className="text-[12.5px] leading-snug" style={{ color: 'var(--text-primary)' }}>
                      {copy.frameDesc} {copy.gainTendency}
                    </p>
                    <p className="text-[11.5px] leading-snug" style={{ color: 'var(--text-secondary)' }}>
                      <strong>{lang === 'hi' ? 'Wrist: ' : 'Wrist: '}</strong>
                      {copy.wristCue}
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <span
                        className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: isDark ? '#2A181C' : '#FCEAEA',
                          color: isDark ? '#FF8A8E' : '#C9373D',
                        }}
                      >
                        {copy.workoutFocusLabel}
                      </span>
                    </div>

                    <p className="text-[12px] leading-snug pt-0.5" style={{ color: 'var(--text-secondary)' }}>
                      {copy.tip}
                    </p>
                    <p className="text-[11.5px] font-medium leading-snug" style={{ color: isDark ? '#93C5FD' : '#1D4ED8' }}>
                      {lang === 'hi' ? 'Food: ' : 'Food: '}
                      {copy.nutritionHint}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Honest Science Note */}
          <p
            className="text-[12px] leading-relaxed px-3 py-2.5 rounded-[16px]"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            {BODY_TYPE_HONEST_NOTE[lang]}
          </p>
        </div>

        {/* Sticky Bottom CTA */}
        <footer
          className="px-4 pt-3 border-t shrink-0 max-w-lg w-full mx-auto space-y-2"
          style={{
            paddingBottom: 'calc(env(safe-area-inset-bottom) + 14px)',
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border)',
          }}
        >
          <button
            id="bt-confirm-btn"
            type="button"
            disabled={!draftInfo}
            onClick={() => {
              if (!draftInfo) return;
              onSelect(draftInfo.id);
              onClose();
            }}
            className="w-full h-[48px] rounded-full text-white font-display text-[15.5px] font-semibold flex items-center justify-center tap-bounce disabled:opacity-40"
            style={{ backgroundColor: '#E5484D' }}
          >
            {draftInfo
              ? `${lang === 'hi' ? 'Use' : 'Use'} "${draftInfo[lang].label}"`
              : lang === 'hi'
              ? 'Ek body type chunein'
              : 'Select a body type'}
          </button>

          {onSkip && (
            <button
              type="button"
              onClick={() => {
                onSkip();
                onClose();
              }}
              className="w-full py-1 text-[12.5px] font-semibold text-center"
              style={{ color: 'var(--text-secondary)' }}
            >
              {lang === 'hi' ? 'Sure nahi · Skip' : 'Not sure · Skip'}
            </button>
          )}
        </footer>
      </div>
    </AccessibleOverlay>
  );
}
