import { Fragment, useEffect, useState } from 'react';
import { BookOpenCheck, Save, Award, Sparkles, Volume2 } from 'lucide-react';
import { motion } from 'motion/react';
import { ASSETS, LEVEL_INFO, WHAT_I_CHANGED_CHOICES } from '../data/topics';
import { computeAfterDiffTokens, countWords } from '../utils/diffHelper';
import {
  playStickerCelebrationSound,
  playTapSound,
  speakBilingualMessages,
  speakText,
} from '../utils/soundAndSpeech';
import { TOPIC_BADGE_MAP } from '../utils/targetSentences';
import { CuteDinoStickerArt, TopicWriterBadgeCard } from './CuteDinoStickerArt';
import FinishPractice from './FinishPractice';
import type {
  DinoFriend,
  DinoLevel,
  LeftoverProblem,
  MixUpHintCounts,
  SelfCheckAnswers,
  StickerItem,
  TopicConfig,
} from '../types/dino';

interface Step5FinishProps {
  topic: TopicConfig;
  level: DinoLevel;
  firstDraft: string;
  finalText: string;
  correctedSample: string;
  leftoverProblems: LeftoverProblem[];
  reviewLoading: boolean;
  roundsCount: number;
  hintsUsedCount: number;
  maxHintLevel: 1 | 2 | 3;
  fixedCount: number;
  mixupDone?: boolean;
  mixupTries?: number;
  mixupHintsUsed?: number;
  mixupHintTypes?: MixUpHintCounts;
  soundEnabled: boolean;
  onSaveRecord: (payload: {
    changedChoice: string;
    changedNote: string;
    selfCheck: SelfCheckAnswers;
  }) => Promise<{
    earnedStickers: StickerItem[];
    hatchedFriend: DinoFriend | null;
    nextLevel: DinoLevel;
    levelChangeReason: 'up' | 'down' | 'same';
    hasTopicBadge: boolean;
    justCompletedTopicBadge: boolean;
  }>;
  onDoneGoStickers: () => void;
  onWriteAnother: () => void;
}

function renderNormalTextWithLeftoverGlow(text: string, problems: LeftoverProblem[]) {
  if (!text || problems.length === 0) {
    return text;
  }

  const lower = text.toLowerCase();
  const ranges: Array<{ start: number; end: number }> = [];

  for (const p of problems) {
    const candidates = [p.targetPart?.trim(), p.targetSentence?.trim()].filter(
      (c): c is string => Boolean(c && c.length > 0)
    );
    for (const candidate of candidates) {
      let searchFrom = 0;
      let matched = false;
      while (searchFrom < lower.length) {
        const idx = lower.indexOf(candidate.toLowerCase(), searchFrom);
        if (idx === -1) break;
        const end = idx + candidate.length;
        const overlaps = ranges.some((r) => !(end <= r.start || idx >= r.end));
        if (!overlaps) {
          ranges.push({ start: idx, end });
          matched = true;
          break;
        }
        searchFrom = idx + 1;
      }
      if (matched) break;
    }
  }

  if (ranges.length === 0) {
    return text;
  }

  ranges.sort((a, b) => a.start - b.start);

  const nodes: Array<{ key: string; slice: string; glow: boolean }> = [];
  let cursor = 0;
  ranges.forEach((r, i) => {
    if (r.start > cursor) {
      nodes.push({ key: `t-${i}`, slice: text.slice(cursor, r.start), glow: false });
    }
    nodes.push({ key: `g-${i}`, slice: text.slice(r.start, r.end), glow: true });
    cursor = r.end;
  });
  if (cursor < text.length) {
    nodes.push({ key: 't-end', slice: text.slice(cursor), glow: false });
  }

  return nodes.map((n) =>
    n.glow ? (
      <mark
        key={n.key}
        className="glow-steady text-slate-950 px-1 rounded-md border border-amber-400 font-semibold"
      >
        {n.slice}
      </mark>
    ) : (
      <Fragment key={n.key}>{n.slice}</Fragment>
    )
  );
}

export default function Step5Finish({
  topic,
  level,
  firstDraft,
  finalText,
  correctedSample,
  leftoverProblems,
  reviewLoading,
  roundsCount,
  hintsUsedCount,
  maxHintLevel,
  fixedCount,
  mixupDone = false,
  mixupTries = 0,
  mixupHintsUsed = 0,
  mixupHintTypes,
  soundEnabled,
  onSaveRecord,
  onDoneGoStickers,
  onWriteAnother,
}: Step5FinishProps) {
  const [changedChoice, setChangedChoice] = useState<string>('Big letter');
  const [changedNote, setChangedNote] = useState<string>('');
  const [selfCheck, setSelfCheck] = useState<SelfCheckAnswers>({
    bigLetter: null,
    periodEnd: null,
    usedBasket: null,
  });
  const [showSample, setShowSample] = useState(false);
  const [foundChangeIndices, setFoundChangeIndices] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [savedResult, setSavedResult] = useState<{
    earnedStickers: StickerItem[];
    hatchedFriend: DinoFriend | null;
    nextLevel: DinoLevel;
    levelChangeReason: 'up' | 'down' | 'same';
    hasTopicBadge: boolean;
    justCompletedTopicBadge: boolean;
  } | null>(null);

  const displaySample = (correctedSample || finalText).trim();
  const sampleDiffTokens = computeAfterDiffTokens(finalText, displaySample);
  const changedIndices = sampleDiffTokens
    .map((tok, idx) => (tok.changed ? idx : -1))
    .filter((idx) => idx !== -1);

  useEffect(() => {
    setFoundChangeIndices([]);
  }, [displaySample]);

  const beforeWords = countWords(firstDraft);
  const afterWords = countWords(finalText);
  const draftChanged =
    firstDraft.trim().replace(/\s+/g, ' ') !== finalText.trim().replace(/\s+/g, ' ');
  const afterDiffTokens = computeAfterDiffTokens(firstDraft, finalText);
  const hasLeftovers = !reviewLoading && leftoverProblems.length > 0;

  const handleTapSampleChange = (idx: number) => {
    if (foundChangeIndices.includes(idx)) return;
    const next = [...foundChangeIndices, idx];
    setFoundChangeIndices(next);
    if (next.length === changedIndices.length && changedIndices.length > 0) {
      playStickerCelebrationSound(soundEnabled);
    } else {
      playTapSound(soundEnabled);
    }
  };

  const handleReadStickersAloud = (stickersToRead: StickerItem[]) => {
    const items = stickersToRead.map((s) => ({
      en: s.messageEn || s.title,
      ko: s.messageKo || '',
    }));
    speakBilingualMessages(items, true);
  };

  const handleSave = async () => {
    setSaveError('');
    setSaving(true);
    try {
      const result = await onSaveRecord({
        changedChoice,
        changedNote: changedNote.trim(),
        selfCheck,
      });
      setSavedResult(result);
      // Dino reads earned sticker messages aloud right after celebration chime
      if (soundEnabled && result.earnedStickers.length > 0) {
        setTimeout(() => {
          speakBilingualMessages(
            result.earnedStickers.map((s) => ({
              en: s.messageEn || s.title,
              ko: s.messageKo || '',
            })),
            true
          );
        }, 420);
      }
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Could not save right now.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-emerald-700">Step 4 · Finish &amp; Celebrate</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Look how your writing grew!
          </h1>
        </div>
        <div className="px-4 py-2 rounded-xl bg-white border border-[#E2E8E1] text-sm font-semibold text-slate-800">
          Dino helped me with:{' '}
          {hintsUsedCount === 0 ? (
            <span className="text-emerald-800 font-bold">0 hints needed! 🌟</span>
          ) : (
            <span className="font-mono tabular-nums text-emerald-800 font-bold">
              {roundsCount} {roundsCount === 1 ? 'round' : 'rounds'} · {hintsUsedCount}{' '}
              {hintsUsedCount === 1 ? 'hint' : 'hints'} · Hint {maxHintLevel}
            </span>
          )}
          {mixupDone && (
            <span className="ml-2 pl-2 border-l border-[#E2E8E1] font-mono tabular-nums text-sky-900 font-bold">
              🔀 Mix-Up:{' '}
              {(() => {
                const items: string[] = [];
                if (mixupHintTypes?.lookHere) items.push(`Look here (${mixupHintTypes.lookHere})`);
                if (mixupHintTypes?.listen) items.push(`Listen (${mixupHintTypes.listen})`);
                if (mixupHintTypes?.firstLetter) {
                  items.push(`First letter (${mixupHintTypes.firstLetter})`);
                }
                if (items.length > 0) {
                  return `${mixupTries} ${mixupTries === 1 ? 'try' : 'tries'} · ${items.join(', ')}`;
                }
                if (mixupHintsUsed === 0) {
                  return '0 hints';
                }
                return `${mixupTries} ${mixupTries === 1 ? 'try' : 'tries'} · ${mixupHintsUsed} ${
                  mixupHintsUsed === 1 ? 'hint' : 'hints'
                }`;
              })()}
            </span>
          )}
        </div>
      </div>

      {/* My writing summary: compact Before / After when the text changed, one card when it did not */}
      {!draftChanged ? (
        <section className="bg-white border border-emerald-300 rounded-2xl p-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display font-bold text-base text-emerald-900">
              ⭐ Your first draft was already great!
            </h2>
            <span className="font-mono tabular-nums text-sm font-bold text-emerald-800">
              {afterWords} words
            </span>
          </div>
          <p className="text-base leading-relaxed text-slate-900 bg-emerald-50/50 border border-emerald-200 rounded-xl px-4 py-3 whitespace-pre-wrap">
            {hasLeftovers
              ? renderNormalTextWithLeftoverGlow(finalText, leftoverProblems)
              : finalText}
          </p>
        </section>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="bg-white border border-[#E2E8E1] rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base text-slate-700">Before (First Draft)</h2>
            <span className="font-mono tabular-nums text-sm font-semibold text-slate-500">
              {beforeWords} words
            </span>
          </div>
          <p className="text-base leading-relaxed text-slate-700 bg-[#F8FAF7] border border-[#E2E8E1] rounded-xl px-4 py-3 whitespace-pre-wrap">
            {firstDraft}
          </p>
        </section>

        <section className="bg-white border border-emerald-300 rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base text-emerald-900">
              After (My Final Text)
            </h2>
            <span className="font-mono tabular-nums text-sm font-bold text-emerald-800">
              {beforeWords} → {afterWords} words
            </span>
          </div>
          <p className="text-base leading-relaxed text-slate-900 bg-emerald-50/50 border border-emerald-200 rounded-xl px-4 py-3 whitespace-pre-wrap">
            {hasLeftovers
              ? renderNormalTextWithLeftoverGlow(finalText, leftoverProblems)
              : afterDiffTokens.map((tok, idx) => (
                  <Fragment key={idx}>
                    {tok.changed ? (
                      <mark className="bg-emerald-200 text-emerald-950 font-bold rounded px-0.5">{tok.text}</mark>
                    ) : (
                      tok.text
                    )}
                    {idx < afterDiffTokens.length - 1 ? ' ' : ''}
                  </Fragment>
                ))}
          </p>
          {fixedCount > 0 && (
            <p className="text-xs font-bold text-emerald-800">
              ✨ You fixed it by yourself!
              {fixedCount > 1 ? ` (${fixedCount} points fixed)` : ''}
            </p>
          )}
          {!reviewLoading && fixedCount === 0 && leftoverProblems.length === 0 && (
            <p className="text-xs font-bold text-emerald-800">
              🌟 Great job! Your sentences were clear and neat!
            </p>
          )}
        </section>
      </div>
      )}

      {/* Coach Dino prompt when leftover problems remain */}
      {hasLeftovers && (
        <section className="bg-amber-50 border border-amber-300 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src={ASSETS.coachDino}
              alt="Coach Dino"
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-xl object-cover border border-amber-300 bg-white shrink-0"
            />
            <div>
              <p className="font-display font-bold text-base sm:text-lg text-slate-900">
                Let&apos;s compare with Dino&apos;s sample!
              </p>
              <p className="text-sm text-amber-950">
                Look at the glowing spots above, then open Dino&apos;s sample and tap the parts that
                are different to collect ⭐!
              </p>
            </div>
          </div>
          {!showSample && (
            <button
              type="button"
              onClick={() => {
                playTapSound(soundEnabled);
                setShowSample(true);
              }}
              className="min-h-[46px] px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-display font-bold text-sm flex items-center gap-2 transition-colors"
            >
              <BookOpenCheck className="w-4 h-4" />
              <span>See Dino&apos;s sample</span>
            </button>
          )}
        </section>
      )}

      {/* Saved Celebration Card */}
      {savedResult ? (
        <motion.section
          initial={{ scale: 0.94, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-amber-50 border border-amber-300 rounded-2xl p-6 text-center space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 max-w-3xl mx-auto">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              🎉 You Earned {savedResult.earnedStickers.length}{' '}
              {savedResult.earnedStickers.length === 1 ? 'Sticker' : 'Stickers'}!
            </h2>
            <button
              type="button"
              onClick={() => handleReadStickersAloud(savedResult.earnedStickers)}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm flex items-center gap-1.5 transition-colors"
            >
              <Volume2 className="w-4 h-4" />
              <span>Dino Read Stickers 🔊</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
            {savedResult.earnedStickers.map((stk, idx) => (
              <motion.div
                key={stk.id}
                initial={{ scale: 0.45, opacity: 0, y: 18 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 280,
                  damping: 18,
                  delay: idx * 0.12,
                }}
                className="bg-white border-2 border-amber-300 rounded-2xl px-5 py-4 flex flex-col items-center gap-2 shadow-xs"
              >
                <CuteDinoStickerArt code={stk.code} emojiFallback={stk.emoji} size="md" />
                <p className="font-display font-bold text-base sm:text-lg text-slate-900">
                  {stk.emoji} {stk.title}
                </p>
                <p className="text-sm font-semibold text-emerald-800">{stk.messageEn}</p>
                <p className="text-xs text-slate-600">{stk.messageKo}</p>
              </motion.div>
            ))}
          </div>

          {(savedResult.justCompletedTopicBadge || savedResult.hasTopicBadge) && (
            <div className="max-w-2xl mx-auto">
              <TopicWriterBadgeCard
                badge={TOPIC_BADGE_MAP[topic.id]}
                isNew={savedResult.justCompletedTopicBadge}
              />
            </div>
          )}

          {savedResult.hatchedFriend && (
            <div className="bg-white border border-emerald-300 rounded-2xl p-4 max-w-md mx-auto flex items-center gap-4 text-left">
              <img
                src={ASSETS.dinoEgg}
                alt="Hatched dinosaur egg"
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-xl object-cover shrink-0"
              />
              <div>
                <p className="text-xs font-bold text-emerald-700">5 Stickers Collected! 🥚✨</p>
                <p className="font-display font-bold text-lg text-slate-900">
                  {savedResult.hatchedFriend.emoji} {savedResult.hatchedFriend.name} hatched!
                </p>
                <p className="text-xs text-slate-600">{savedResult.hatchedFriend.note}</p>
              </div>
            </div>
          )}

          {savedResult.levelChangeReason === 'up' && (
            <p className="font-display font-bold text-lg text-emerald-800">
              🎉 Level Up! Next time you will write at {LEVEL_INFO[savedResult.nextLevel].emoji}{' '}
              {LEVEL_INFO[savedResult.nextLevel].name}!
            </p>
          )}
          {savedResult.levelChangeReason === 'down' && (
            <p className="font-display font-semibold text-base text-slate-800">
              💛 Let&apos;s write with {LEVEL_INFO[savedResult.nextLevel].name} help next time!
            </p>
          )}

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onDoneGoStickers}
              className="min-h-[52px] px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-base flex items-center gap-2 transition-colors"
            >
              <Award className="w-5 h-5" />
              <span>Open My Sticker Book</span>
            </button>
            <button
              type="button"
              onClick={onWriteAnother}
              className="min-h-[52px] px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-base transition-colors"
            >
              Write Another Story!
            </button>
          </div>
        </motion.section>
      ) : (
        <>
          {/* What I changed + Emoji Self-check */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <section className="lg:col-span-6 bg-white border border-[#E2E8E1] rounded-2xl p-5 space-y-4">
              <h2 className="font-display font-bold text-lg text-slate-900">What I changed</h2>
              <div className="flex flex-wrap gap-2">
                {WHAT_I_CHANGED_CHOICES.map((c) => {
                  const selected = changedChoice === c.label;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        playTapSound(soundEnabled);
                        setChangedChoice(c.label);
                      }}
                      className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-sm font-semibold flex items-center gap-1.5 transition-colors ${
                        selected
                          ? 'bg-emerald-700 border-emerald-700 text-white'
                          : 'bg-[#F8FAF7] border-[#E2E8E1] text-slate-800 hover:bg-emerald-50'
                      }`}
                    >
                      <span aria-hidden="true">{c.emoji}</span>
                      <span>{c.label}</span>
                    </button>
                  );
                })}
              </div>
              <div>
                <label htmlFor="changed-note" className="block text-xs font-semibold text-slate-600 mb-1">
                  Write one short line about your change (optional):
                </label>
                <input
                  id="changed-note"
                  type="text"
                  maxLength={140}
                  value={changedNote}
                  onChange={(e) => setChangedNote(e.target.value)}
                  placeholder="e.g., I changed it to It!"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#E2E8E1] bg-[#F8FAF7] text-base focus:bg-white focus:outline-2 focus:outline-emerald-600"
                />
              </div>
            </section>

            {/* Emoji Self-Check */}
            <section className="lg:col-span-6 bg-white border border-[#E2E8E1] rounded-2xl p-5 space-y-3">
              <h2 className="font-display font-bold text-lg text-slate-900">My Self-Check</h2>
              {[
                { key: 'bigLetter' as const, label: '🔠 Big letter at the start?' },
                { key: 'periodEnd' as const, label: '⏺ Period at the end?' },
                { key: 'usedBasket' as const, label: '🐾 Used my basket words?' },
              ].map((row) => (
                <div
                  key={row.key}
                  className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F8FAF7] border border-[#E2E8E1]"
                >
                  <span className="text-sm font-semibold text-slate-900">{row.label}</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSelfCheck((s) => ({ ...s, [row.key]: 'yes' }))}
                      className={`min-h-[38px] px-3 rounded-lg border text-xs font-bold transition-colors ${
                        selfCheck[row.key] === 'yes'
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-white border-[#E2E8E1] text-slate-700'
                      }`}
                    >
                      Yes! 😊
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelfCheck((s) => ({ ...s, [row.key]: 'working' }))}
                      className={`min-h-[38px] px-3 rounded-lg border text-xs font-bold transition-colors ${
                        selfCheck[row.key] === 'working'
                          ? 'bg-amber-500 border-amber-500 text-white'
                          : 'bg-white border-[#E2E8E1] text-slate-700'
                      }`}
                    >
                      Almost 🌱
                    </button>
                  </div>
                </div>
              ))}
            </section>
          </div>

          {/* New: practice the target frames with new words, then free writing */}
          <FinishPractice topic={topic} finalText={finalText} soundEnabled={soundEnabled} />

          {/* See Dino's Sample (ONLY available at Step 5!) + Save */}
          <section className="bg-white border border-[#E2E8E1] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  playTapSound(soundEnabled);
                  setShowSample((v) => !v);
                }}
                className="min-h-[50px] px-5 py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-300 text-sky-950 font-semibold text-base flex items-center gap-2 transition-colors"
              >
                <BookOpenCheck className="w-5 h-5 text-sky-700" />
                <span>{showSample ? "Hide Dino's sample" : "See Dino's sample"}</span>
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="min-h-[56px] px-8 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-display font-bold text-lg flex items-center gap-2.5 transition-colors shadow-xs"
              >
                <Save className="w-5 h-5" />
                <span>{saving ? 'Saving...' : 'Save & Get Sticker!'}</span>
              </button>
            </div>

            {showSample && (
              <div className="p-4 sm:p-5 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-sky-900 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" />
                      Dino&apos;s Sample ({topic.title}) — Your sentences written cleanly
                    </p>
                    <p className="text-sm text-slate-700 mt-0.5">
                      {changedIndices.length > 0
                        ? 'Tap each part in Dino’s sample that is different from your text!'
                        : '🌟 Your final text already matches Dino’s sample!'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {changedIndices.length > 0 && (
                      <span className="px-3 py-1.5 rounded-xl bg-amber-100 border border-amber-300 text-amber-950 font-mono tabular-nums text-xs font-bold">
                        ⭐ Found {foundChangeIndices.length} of {changedIndices.length}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => speakText(displaySample, 'en-US', true)}
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-white border border-sky-300 text-sky-900 font-semibold text-sm flex items-center gap-1.5"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>Listen</span>
                    </button>
                  </div>
                </div>

                {/* Side-by-side comparison: Student's Final Text vs Interactive Dino's Sample */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white border border-[#E2E8E1] rounded-xl p-4 space-y-1.5">
                    <p className="text-xs font-bold text-slate-500">My Final Text</p>
                    <p className="text-lg leading-relaxed text-slate-800 whitespace-pre-wrap">
                      {hasLeftovers
                        ? renderNormalTextWithLeftoverGlow(finalText, leftoverProblems)
                        : finalText}
                    </p>
                  </div>

                  <div className="bg-white border border-sky-300 rounded-xl p-4 space-y-1.5">
                    <p className="text-xs font-bold text-sky-900">
                      Dino&apos;s Sample (Tap differences for ⭐)
                    </p>
                    {reviewLoading ? (
                      <p className="text-base text-slate-500">Checking Dino&apos;s sample...</p>
                    ) : (
                      <p className="text-lg leading-relaxed text-slate-900 whitespace-pre-wrap">
                        {sampleDiffTokens.map((tok, idx) => {
                          const isFound = foundChangeIndices.includes(idx);
                          const suffix = idx < sampleDiffTokens.length - 1 ? ' ' : '';
                          if (!tok.changed) {
                            return (
                              <Fragment key={idx}>
                                {tok.text}
                                {suffix}
                              </Fragment>
                            );
                          }
                          return (
                            <Fragment key={idx}>
                              <button
                                type="button"
                                onClick={() => handleTapSampleChange(idx)}
                                className={`inline text-left rounded px-1 transition-colors cursor-pointer ${
                                  isFound
                                    ? 'bg-amber-200 text-slate-950 font-bold border border-amber-400'
                                    : 'bg-sky-100/80 hover:bg-amber-100 text-sky-950 font-semibold underline decoration-sky-500 decoration-2 underline-offset-4'
                                }`}
                              >
                                {isFound ? `⭐ ${tok.text}` : tok.text}
                              </button>
                              {suffix}
                            </Fragment>
                          );
                        })}
                      </p>
                    )}
                  </div>
                </div>

                {changedIndices.length > 0 && foundChangeIndices.length === changedIndices.length && (
                  <p className="text-sm font-bold text-emerald-800">
                    🎉 Awesome detective work! You spotted every difference and earned{' '}
                    {changedIndices.length} ⭐!
                  </p>
                )}

                {/* Topic Model Sample Paragraph (Step 5 only) */}
                <div className="bg-white border border-sky-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-sky-900">
                      {topic.emoji} Coach Dino&apos;s Story Example ({topic.title})
                    </p>
                    <p className="text-base font-medium text-slate-900 mt-1">
                      {topic.sampleParagraph}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakText(topic.sampleParagraph, 'en-US', true)}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 font-semibold text-xs flex items-center gap-1.5 shrink-0"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Listen</span>
                  </button>
                </div>
              </div>
            )}

            {saveError && <p className="text-sm font-semibold text-rose-700">{saveError}</p>}
          </section>
        </>
      )}

      <p className="text-xs text-slate-500 text-center">
        Current level: {LEVEL_INFO[level].emoji} {LEVEL_INFO[level].label} ·{' '}
        {LEVEL_INFO[level].name}
      </p>
    </div>
  );
}
