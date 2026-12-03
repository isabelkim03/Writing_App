import { useEffect, useRef, useState } from 'react';
import { Search, ShoppingBasket } from 'lucide-react';
import CoachDinoPanel from './CoachDinoPanel';
import MiniDinoHighlight from './MiniDinoHighlight';
import StrangeMarkBanner from './StrangeMarkBanner';
import { countWords } from '../utils/diffHelper';
import { playTapSound, speakText } from '../utils/soundAndSpeech';
import type { DinoHintResponse, TopicConfig } from '../types/dino';

interface Step4FixProps {
  topic: TopicConfig;
  roundDraft: string;
  rewrittenDraft: string;
  hint: DinoHintResponse | null;
  hintLevel: 1 | 2 | 3;
  round: number;
  basketWords: string[];
  soundEnabled: boolean;
  strangeSymbolWarning?: boolean;
  aiQuotaNotice?: string | null;
  stuckMessage: string | null;
  onChangeRewrite: (next: string) => void;
  onRequestNextHint: () => void;
}

export default function Step4Fix({
  topic,
  roundDraft,
  rewrittenDraft,
  hint,
  hintLevel,
  round,
  basketWords,
  soundEnabled,
  strangeSymbolWarning = false,
  aiQuotaNotice,
  stuckMessage,
  onChangeRewrite,
  onRequestNextHint,
}: Step4FixProps) {
  const [interactedWithTarget, setInteractedWithTarget] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const wordCount = countWords(rewrittenDraft);
  const isOffTopic = hint?.issueType === 'off_topic';
  const topicRow1 = topic.rows[0];

  // Reset blink & interaction whenever a new round starts in Step 4
  useEffect(() => {
    setInteractedWithTarget(false);
  }, [round, hint?.targetSentence, hint?.targetPart]);

  const findTargetSpan = (): { start: number; length: number } | null => {
    const lowerText = rewrittenDraft.toLowerCase();
    const sent = (hint?.targetSentence || '').trim();
    const part = (hint?.targetPart || '').trim();
    if (sent && part) {
      const sentIdx = lowerText.indexOf(sent.toLowerCase());
      if (sentIdx !== -1) {
        const localIdx = sent.toLowerCase().indexOf(part.toLowerCase());
        if (localIdx !== -1) {
          return { start: sentIdx + localIdx, length: part.length };
        }
      }
    }
    const fallback = (part || sent).trim();
    if (!fallback) return null;
    const idx = lowerText.indexOf(fallback.toLowerCase());
    return idx !== -1 ? { start: idx, length: fallback.length } : null;
  };

  const handleTapHighlightedPart = () => {
    setInteractedWithTarget(true);
    const el = textareaRef.current;
    if (!el) return;
    el.focus();
    const span = findTargetSpan();
    if (span) {
      el.setSelectionRange(span.start, span.start + span.length);
    }
  };

  const handleTextareaChange = (nextVal: string) => {
    onChangeRewrite(nextVal);
    // Stop blinking and give thumbs up when student starts typing/fixing in the highlighted part
    if (!interactedWithTarget && nextVal !== roundDraft) {
      setInteractedWithTarget(true);
    }
  };

  const handleTextareaFocusOrClick = () => {
    const el = textareaRef.current;
    const span = findTargetSpan();
    if (!el || !span) return;
    const pos = el.selectionStart ?? -1;
    if (pos >= span.start && pos <= span.start + span.length + 1) {
      setInteractedWithTarget(true);
    }
  };

  const handleAddWord = (word: string) => {
    playTapSound(soundEnabled);
    setInteractedWithTarget(true);
    const sep = rewrittenDraft.trim() ? ' ' : '';
    onChangeRewrite(`${rewrittenDraft.trimEnd()}${sep}${word}`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-emerald-700">
            {isOffTopic
              ? `Step 4 · Write About ${topic.title}`
              : `Step 4 · Fix it Yourself ${round > 1 ? `· Round ${round} of 3` : ''}`}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            {isOffTopic ? `Try writing about ${topic.title}!` : 'Make your sentence even better!'}
          </h1>
        </div>

        <div className="px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 font-display font-bold text-base text-amber-950 tabular-nums">
          ⭐ {wordCount} {wordCount === 1 ? 'word' : 'words'}
        </div>
      </div>

      {strangeSymbolWarning && <StrangeMarkBanner text={rewrittenDraft} />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 space-y-4">
          {/* Persistent Glowing Guide + Mini Dino Pointing (re-blinks on entering Step 4, stops & gives 👍 on tap/type) */}
          <div className="bg-white border border-amber-200 rounded-2xl p-4 sm:p-5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-amber-900">
                Glowing Spot to Check 🔍 (tap it to jump right there!)
              </p>
              {interactedWithTarget && (
                <span className="text-xs font-bold text-emerald-800">
                  👍 Working on it!
                </span>
              )}
            </div>
            <MiniDinoHighlight
              text={roundDraft}
              targetPart={hint?.targetPart}
              targetSentence={hint?.targetSentence}
              blinkKey={`step4-round-${round}`}
              stopBlinking={interactedWithTarget}
              showThumbsUp={interactedWithTarget}
              onTapHighlight={handleTapHighlightedPart}
            />
          </div>

          {/* Off-topic Topic Picture Cards (replaces hint ladder when off-topic) */}
          {isOffTopic && topicRow1 && (
            <div className="bg-white border border-amber-200 rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-slate-900">
                  {topic.emoji} Tap a {topicRow1.title} card to add it!
                </p>
                <span className="text-xs text-slate-500">{topicRow1.koreanTitle}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {topicRow1.cards.map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => {
                      speakText(card.word, 'en-US', soundEnabled);
                      handleAddWord(card.word);
                    }}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-emerald-50 border border-amber-200 text-slate-900 font-semibold text-sm flex items-center gap-1.5 transition-colors"
                  >
                    <span>{card.emoji}</span>
                    <span>+ {card.word}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Editable Box */}
          <div className="bg-white border border-[#E2E8E1] rounded-2xl p-5 space-y-3">
            <label htmlFor="fix-box" className="block font-display font-bold text-lg text-slate-900">
              Fix Your Writing Here
            </label>
            <textarea
              ref={textareaRef}
              id="fix-box"
              rows={5}
              value={rewrittenDraft}
              onClick={handleTextareaFocusOrClick}
              onKeyUp={handleTextareaFocusOrClick}
              onChange={(e) => handleTextareaChange(e.target.value)}
              className="w-full p-4 rounded-2xl border border-[#E2E8E1] bg-[#F8FAF7] text-lg sm:text-xl leading-relaxed text-slate-900 focus:bg-white focus:outline-2 focus:outline-emerald-600 resize-y"
            />

            {/* Hint Ladder Button (not used for off-topic) */}
            {!isOffTopic && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  disabled={hintLevel >= 3}
                  onClick={() => {
                    playTapSound(soundEnabled);
                    onRequestNextHint();
                  }}
                  className="min-h-[48px] px-5 py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 disabled:opacity-60 border border-amber-300 text-amber-950 font-bold text-base flex items-center gap-2 transition-colors"
                >
                  <Search className="w-5 h-5" />
                  <span>
                    {hintLevel < 3
                      ? `Hint please 🔍 (Get Hint ${hintLevel + 1})`
                      : 'Hint 3 shown · Ready to continue'}
                  </span>
                </button>

                <span className="text-xs text-slate-500 font-medium">
                  {hintLevel >= 3
                    ? 'Still tricky? Tap "Check with Dino" below to move on!'
                    : 'Sample stays hidden until Step 5!'}
                </span>
              </div>
            )}

            {stuckMessage && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-sm font-semibold">
                {stuckMessage}
              </div>
            )}
          </div>

          {/* Word Basket quick helper */}
          {basketWords.length > 0 && (
            <div className="bg-white border border-[#E2E8E1] rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
                <ShoppingBasket className="w-4 h-4 text-amber-700" />
                <span>Your Word Basket</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {basketWords.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => handleAddWord(w)}
                    className="min-h-[42px] px-3.5 py-1.5 rounded-xl bg-[#F8FAF7] hover:bg-emerald-50 border border-[#E2E8E1] text-slate-900 font-semibold text-sm"
                  >
                    + {w}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        <div className="lg:col-span-5">
          <CoachDinoPanel
            hint={hint}
            hintLevel={isOffTopic ? 1 : hintLevel}
            soundEnabled={soundEnabled}
            aiQuotaNotice={aiQuotaNotice}
          />
        </div>
      </div>
    </div>
  );
}
