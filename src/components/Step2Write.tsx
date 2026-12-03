import { useState, useRef, useEffect } from 'react';
import { Check, ShoppingBasket, Sparkles, Volume2 } from 'lucide-react';
import { ASSETS, LEVEL_INFO } from '../data/topics';
import { countWords } from '../utils/diffHelper';
import {
  TOPIC_TARGET_DEFINITIONS,
  checkReadMineText,
  isWritingComplete,
  normalizeBlankText,
  type Step2ShortBubble,
  type WritingCompleteResult,
} from '../utils/targetSentences';
import { playTapSound, speakText, stopSpeaking } from '../utils/soundAndSpeech';
import StrangeMarkBanner from './StrangeMarkBanner';
import type { DinoLevel, TopicConfig, WordCard } from '../types/dino';

interface Step2WriteProps {
  topic: TopicConfig;
  level: DinoLevel;
  basketWords: string[];
  frameSlots: [string, string, string];
  writingBoxText: string;
  fullText: string;
  writingCheck: WritingCompleteResult;
  step2Bubble: Step2ShortBubble | null;
  soundEnabled: boolean;
  strangeSymbolWarning?: boolean;
  onChangeFrameSlot: (index: number, value: string) => void;
  onChangeWritingBox: (next: string) => void;
}

export default function Step2Write({
  topic,
  level,
  basketWords,
  frameSlots,
  writingBoxText,
  fullText,
  writingCheck: _writingCheck,
  step2Bubble,
  soundEnabled,
  strangeSymbolWarning = false,
  onChangeFrameSlot,
  onChangeWritingBox,
}: Step2WriteProps) {
  const [basketOpen, setBasketOpen] = useState(level !== 3);
  const [activeSlot, setActiveSlot] = useState<number>(0);
  const [mismatchSlot, setMismatchSlot] = useState<number | null>(null);
  const [readMineFeedback, setReadMineFeedback] = useState<
    { kind: 'empty' } | { kind: 'unreadable' } | null
  >(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const slotInputRefs = useRef<Array<HTMLInputElement | null>>([null, null, null]);

  useEffect(() => {
    setReadMineFeedback(null);
  }, [topic.id, level]);

  const levelMeta = LEVEL_INFO[level];
  const wordCount = countWords(writingBoxText);
  const targetDefs = TOPIC_TARGET_DEFINITIONS[topic.id];
  const freshWritingCheck = isWritingComplete(writingBoxText, topic, basketWords);

  // Map every Step 1 card by normalized lowercase chunk so multi-word cards work reliably
  const cardByWord = new Map<string, WordCard>();
  for (const row of topic.rows) {
    for (const card of row.cards) {
      cardByWord.set(normalizeBlankText(card.word), card);
    }
  }

  // Word Basket ✓ uses the exact same rule as isWritingComplete:
  // a word gets ✓ ONLY when its required sentence is EXACTLY correct in My Writing Box right now.
  const isWordUsedInWriting = (word: string, rowKey?: 'row1' | 'row2' | 'row3'): boolean => {
    const target = normalizeBlankText(word);
    if (!target) return false;

    return topic.level1Frames.some((frame, idx) => {
      if (rowKey && frame.suggestedRow !== rowKey) {
        return false;
      }
      if (!freshWritingCheck.sentencePassed[idx]) {
        return false;
      }
      const matched = freshWritingCheck.matchedRequiredWords[idx];
      return Boolean(matched && normalizeBlankText(matched) === target);
    });
  };

  const handleSlotChange = (index: number, value: string) => {
    setMismatchSlot(null);
    setReadMineFeedback(null);
    onChangeFrameSlot(index, value);
  };

  const handleWritingBoxChange = (nextValue: string) => {
    setReadMineFeedback(null);
    onChangeWritingBox(nextValue);
  };

  const handleReadMine = () => {
    const textToRead = writingBoxText.trim();
    const check = checkReadMineText(textToRead, topic.id);

    if (check.status === 'empty') {
      stopSpeaking();
      setReadMineFeedback({ kind: 'empty' });
      return;
    }

    if (check.status === 'unreadable') {
      stopSpeaking();
      setReadMineFeedback({ kind: 'unreadable' });
      return;
    }

    setReadMineFeedback(null);
    speakText(textToRead, 'en-US', true, 0.8);
  };

  const handleTapBasketWord = (word: string) => {
    playTapSound(soundEnabled);
    setReadMineFeedback(null);

    if (level === 1) {
      const targetSlot = activeSlot >= 0 && activeSlot < topic.level1Frames.length ? activeSlot : 0;
      const expectedRow = topic.level1Frames[targetSlot].suggestedRow;
      const card = cardByWord.get(normalizeBlankText(word));

      if (card && card.rowKey !== expectedRow) {
        setMismatchSlot(targetSlot);
        return;
      }

      setMismatchSlot(null);
      onChangeFrameSlot(targetSlot, word);

      const nextEmpty = frameSlots.findIndex((v, i) => i > targetSlot && !v.trim());
      if (nextEmpty !== -1) {
        setActiveSlot(nextEmpty);
      }
      return;
    }

    const el = textareaRef.current;
    if (el) {
      const start = el.selectionStart ?? writingBoxText.length;
      const end = el.selectionEnd ?? writingBoxText.length;
      const needsSpaceBefore = start > 0 && !/\s$/.test(writingBoxText.slice(0, start));
      const inserted = `${needsSpaceBefore ? ' ' : ''}${word}`;
      const nextText = writingBoxText.slice(0, start) + inserted + writingBoxText.slice(end);
      onChangeWritingBox(nextText);
      setTimeout(() => {
        el.focus();
        const pos = start + inserted.length;
        el.setSelectionRange(pos, pos);
      }, 0);
    } else {
      const sep = writingBoxText.trim() ? ' ' : '';
      onChangeWritingBox(`${writingBoxText}${sep}${word}`);
    }
  };

  const handleInsertStarter = (starter: string) => {
    playTapSound(soundEnabled);
    setReadMineFeedback(null);
    const cleanStarter = starter.replace(/\.\.\.$/, '').trim() + ' ';
    const sep = writingBoxText.trim() ? (writingBoxText.endsWith('\n') ? '' : '\n') : '';
    onChangeWritingBox(`${writingBoxText}${sep}${cleanStarter}`);
    setTimeout(() => textareaRef.current?.focus(), 0);
  };

  const numberBadges = ['①', '②', '③'];

  const activeBubble: { messageEn: string; messageKo: string } | null = readMineFeedback
    ? readMineFeedback.kind === 'empty'
      ? {
          messageEn: 'Write something first! ✏️',
          messageKo: '먼저 글상자에 문장을 써 볼까요?',
        }
      : {
          messageEn: "Hmm, I can't read this word. Try again! 🦕",
          messageKo: '이 단어는 읽을 수 없어요. 다시 써 볼까요?',
        }
    : step2Bubble && !freshWritingCheck.complete
      ? {
          messageEn: step2Bubble.messageEn,
          messageKo: step2Bubble.messageKo,
        }
      : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-emerald-700">
            Step 2 · Write ({levelMeta.emoji} {levelMeta.label}: {levelMeta.name})
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Write 3 short sentences!
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">{levelMeta.korean}</p>
        </div>

        {/* Word Counter */}
        <div
          aria-live="polite"
          className="px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 font-display font-bold text-base text-amber-950 flex items-center gap-2 tabular-nums"
        >
          <span aria-hidden="true">⭐</span>
          <span>
            {wordCount} {wordCount === 1 ? 'word' : 'words'}
          </span>
        </div>
      </div>

      {/* Target Sentence Picture Cards for Chosen Topic (① ② ③) */}
      <section
        aria-label="Target sentences to write"
        className="bg-white border border-[#E2E8E1] rounded-2xl p-4 space-y-2.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold text-slate-700">
            🎯 3 Target Sentences for {topic.emoji} {topic.title} (Extra sentences are welcome too!)
          </p>
          <span className="text-xs font-semibold text-emerald-800">
            {freshWritingCheck.correctCount} / 3 ✓
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {targetDefs.map((def, idx) => {
            const isStrict = freshWritingCheck.sentencePassed[idx];
            const cardBlinks =
              !freshWritingCheck.complete &&
              !isStrict &&
              step2Bubble !== null &&
              step2Bubble.sentenceIndex === idx;

            return (
              <div
                key={def.id}
                className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl border transition-all ${
                  isStrict
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                    : cardBlinks
                      ? 'card-gentle-blink text-slate-900'
                      : 'bg-[#F8FAF7] border-[#E2E8E1] text-slate-800'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-xl shrink-0" aria-hidden="true">
                    {def.emoji}
                  </span>
                  <span className="font-display font-bold text-base block truncate">
                    {def.numberLabel} {def.cardLabel}
                  </span>
                </div>
                {isStrict && (
                  <span
                    aria-label="Exact match"
                    className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-sm font-bold bg-emerald-600 text-white"
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {strangeSymbolWarning && <StrangeMarkBanner text={fullText} />}

      {/* Level 1: Sentence Frame Helper with matching Word Basket row next to each blank */}
      {level === 1 && (
        <section className="bg-white border border-[#E2E8E1] rounded-2xl p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display font-bold text-base sm:text-lg text-slate-900">
              🥚 Sentence Frame Helper (Tap a blank, then tap a word from its row!)
            </h2>
          </div>

          {mismatchSlot !== null && (
            <div
              role="status"
              className="p-3.5 rounded-xl bg-amber-50 border-2 border-amber-400 text-amber-950 font-display font-bold text-base flex items-center gap-2"
            >
              <span>Hmm, try a word from this row! 🦕</span>
              <span className="text-xs font-sans font-semibold text-amber-800">
                (이 줄에 있는 단어를 골라 볼까요!)
              </span>
            </div>
          )}

          <div className="space-y-3">
            {topic.level1Frames.map((frame, idx) => {
              const rowDef = topic.rows.find((r) => r.key === frame.suggestedRow);
              const matchingPickedWords = basketWords.filter(
                (w) => cardByWord.get(normalizeBlankText(w))?.rowKey === frame.suggestedRow
              );
              const isStrictRow = freshWritingCheck.sentencePassed[idx];
              const isIssueRow =
                !freshWritingCheck.complete &&
                !isStrictRow &&
                step2Bubble !== null &&
                step2Bubble.sentenceIndex === idx;
              const isRowGlowing = mismatchSlot === idx || isIssueRow;
              const isActive = activeSlot === idx;

              return (
                <div
                  key={idx}
                  className={`grid grid-cols-1 lg:grid-cols-12 gap-3 items-center p-3.5 rounded-2xl border transition-all ${
                    isStrictRow
                      ? 'bg-emerald-50/70 border-emerald-400'
                      : isIssueRow
                        ? 'glow-steady bg-amber-50/70 border-amber-400 ring-2 ring-amber-400'
                        : isActive
                          ? 'bg-emerald-50/40 border-emerald-400'
                          : 'bg-[#F8FAF7] border-[#E2E8E1]'
                  }`}
                >
                  {/* Left: Target Sentence Blank */}
                  <div
                    onClick={() => {
                      setActiveSlot(idx);
                      setMismatchSlot(null);
                    }}
                    className="lg:col-span-5 flex flex-wrap items-center gap-2 cursor-pointer"
                  >
                    <span className="font-display font-bold text-emerald-800 text-lg">
                      {numberBadges[idx] || `${idx + 1}.`}
                    </span>
                    <span className="text-lg font-semibold text-slate-900">{frame.prefix}</span>
                    <input
                      ref={(el) => {
                        slotInputRefs.current[idx] = el;
                      }}
                      type="text"
                      value={frameSlots[idx] || ''}
                      onFocus={() => {
                        setActiveSlot(idx);
                        setMismatchSlot(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                        }
                      }}
                      onChange={(e) => handleSlotChange(idx, e.target.value)}
                      placeholder="___"
                      aria-label={`Sentence ${idx + 1} blank`}
                      className={`min-h-[44px] w-36 sm:w-40 px-3 rounded-xl bg-white border-2 text-base font-bold text-slate-950 placeholder:text-slate-400 placeholder:font-semibold focus:outline-2 focus:outline-emerald-600 text-center ${
                        isIssueRow ? 'border-amber-500' : 'border-emerald-300'
                      }`}
                    />
                    <span className="text-lg font-semibold text-slate-900">{frame.suffix}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        const word = (frameSlots[idx] || '').trim();
                        const sentence = [frame.prefix, word, frame.suffix]
                          .map((part) => (part || '').trim())
                          .filter(Boolean)
                          .join(' ')
                          .replace(/\s+([.!?,])/g, '$1');
                        speakText(sentence, 'en-US', true, 0.8);
                      }}
                      aria-label={`Listen to sentence ${idx + 1}`}
                      title="Listen"
                      className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full bg-white border border-[#E2E8E1] hover:bg-emerald-50 text-xl leading-none"
                    >
                      🔊
                    </button>
                    {isStrictRow && (
                      <span
                        aria-label={`Sentence ${idx + 1} exact match`}
                        className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    )}
                  </div>

                  {/* Right: Matching Word Basket Row for this blank */}
                  <div
                    className={`lg:col-span-7 rounded-xl p-2.5 border transition-all ${
                      isRowGlowing
                        ? 'glow-steady border-amber-400 ring-2 ring-amber-400'
                        : 'bg-white border-[#E2E8E1]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <p className="text-xs font-bold text-slate-600">
                        {rowDef?.title} words from your basket:
                      </p>
                      {isRowGlowing && (
                        <span className="text-xs font-bold text-amber-900">👆 Pick here!</span>
                      )}
                    </div>

                    {matchingPickedWords.length === 0 ? (
                      <p className="text-xs text-slate-500 py-1">
                        No {rowDef?.title.toLowerCase()} words picked yet — type your own word or
                        tap ◀ Back to pick!
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {matchingPickedWords.map((word) => {
                          const card = cardByWord.get(normalizeBlankText(word));
                          const used = isWordUsedInWriting(word, frame.suggestedRow);
                          return (
                            <button
                              key={word}
                              type="button"
                              onClick={() => handleTapBasketWord(word)}
                              className={`min-h-[42px] px-3 py-1.5 rounded-xl border text-sm font-bold flex items-center gap-1.5 transition-colors ${
                                used
                                  ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                                  : 'bg-[#F8FAF7] hover:bg-amber-50 border-amber-300 text-slate-900'
                              }`}
                            >
                              {card?.emoji && <span aria-hidden="true">{card.emoji}</span>}
                              <span>{word}</span>
                              {used && (
                                <span
                                  aria-label="Used"
                                  className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center ml-0.5"
                                >
                                  <Check className="w-3 h-3 stroke-[3]" />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Level 2: Starter Words */}
      {level === 2 && (
        <section className="bg-white border border-[#E2E8E1] rounded-2xl p-4 space-y-2.5">
          <p className="text-sm font-bold text-slate-800">
            🐣 Starter Words (tap to start a new line):
          </p>
          <div className="flex flex-wrap gap-2.5">
            {topic.level2Starters.map((starter) => (
              <button
                key={starter}
                type="button"
                onClick={() => handleInsertStarter(starter)}
                className="min-h-[46px] px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-950 font-semibold text-base flex items-center gap-2 transition-colors"
              >
                <Sparkles className="w-4 h-4 text-emerald-700" />
                <span>{starter}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Main Writing Box */}
      <section className="bg-white border border-[#E2E8E1] rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label htmlFor="writing-box" className="font-display font-bold text-lg text-slate-900">
            My Writing Box
          </label>
          <div className="flex items-center gap-2">
            {level === 3 && (
              <button
                type="button"
                onClick={() => setBasketOpen((v) => !v)}
                className="min-h-[42px] px-3.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 font-semibold text-sm flex items-center gap-2 transition-colors"
              >
                <ShoppingBasket className="w-4 h-4" />
                <span>{basketOpen ? 'Hide Word Basket' : 'Word Basket'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleReadMine}
              className="min-h-[42px] px-3.5 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 font-semibold text-sm flex items-center gap-1.5 transition-colors"
            >
              <Volume2 className="w-4 h-4" />
              <span>Read mine</span>
            </button>
          </div>
        </div>

        {/* Coach Dino Short Speech Bubble (gray Next tap or Read mine) */}
        {activeBubble && (
          <div
            role="status"
            aria-live="polite"
            className="flex flex-col sm:flex-row sm:items-center gap-3 p-3.5 rounded-2xl bg-amber-50 border-2 border-amber-300"
          >
            <div className="w-14 h-14 rounded-2xl overflow-hidden border border-amber-300 bg-white shrink-0">
              <img
                src={ASSETS.coachDino}
                alt="Coach Dino"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex-1 space-y-2 min-w-0">
              <div className="bg-white border border-amber-200 rounded-xl px-3.5 py-2.5">
                <p className="font-display font-bold text-base text-slate-900">
                  {activeBubble.messageEn}
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {activeBubble.messageKo}
                </p>
              </div>
            </div>
          </div>
        )}

        <textarea
          ref={textareaRef}
          id="writing-box"
          rows={5}
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="off"
          autoComplete="off"
          value={writingBoxText}
          onChange={(e) => handleWritingBoxChange(e.target.value)}
          placeholder={topic.patternHint}
          className={`w-full p-4 rounded-2xl border bg-[#F8FAF7] text-lg sm:text-xl leading-relaxed text-slate-900 focus:bg-white focus:outline-2 focus:outline-emerald-600 resize-y ${
            readMineFeedback?.kind === 'unreadable' || (step2Bubble && !freshWritingCheck.complete)
              ? 'border-amber-400 ring-2 ring-amber-300'
              : 'border-[#E2E8E1]'
          }`}
        />

        <p className="text-xs text-slate-500">
          Remember: Don&apos;t write your real name, school, phone number, or address.
        </p>
      </section>

      {/* Word Basket (ONLY shows words the child picked in Step 1; used words get ✓) */}
      {basketOpen && (
        <section className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBasket className="w-5 h-5 text-amber-800" />
              <h2 className="font-display font-bold text-base text-amber-950">
                My Word Basket (words you picked in Step 1)
              </h2>
            </div>
          </div>

          {basketWords.length === 0 ? (
            <p className="text-sm text-amber-900">
              Your basket is empty! Tap ◀ Back to pick picture words, or type your own words.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {basketWords.map((word) => {
                const card = cardByWord.get(normalizeBlankText(word));
                const used = isWordUsedInWriting(word);
                return (
                  <button
                    key={word}
                    type="button"
                    onClick={() => handleTapBasketWord(word)}
                    className={`min-h-[46px] px-4 py-2 rounded-xl border font-bold text-base flex items-center gap-2 transition-colors ${
                      used
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                        : 'bg-white hover:bg-emerald-50 border-amber-300 hover:border-emerald-400 text-slate-900'
                    }`}
                  >
                    {card?.emoji && <span aria-hidden="true">{card.emoji}</span>}
                    <span>{word}</span>
                    {used && (
                      <span
                        aria-label="Used in your writing"
                        className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
