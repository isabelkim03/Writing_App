import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, HelpCircle, Lock, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { ASSETS, LEVEL_INFO } from '../data/topics';
import {
  buildMixUpHint,
  buildMixUpPuzzle,
  findFirstWrongSlotIndex,
  getFirstLetterClue,
  isMixUpSentenceCorrect,
  isSlotWordCorrect,
  normalizeMixUpTile,
  type MixUpTile,
} from '../utils/mixUpGame';
import { playStickerCelebrationSound, playTapSound, speakText, stopSpeaking } from '../utils/soundAndSpeech';
import CoachDinoPanel from './CoachDinoPanel';
import type {
  DinoHintResponse,
  DinoLevel,
  MixUpHintCounts,
  TargetSentenceId,
  TopicConfig,
} from '../types/dino';

export interface MixUpSentenceItem {
  targetId: TargetSentenceId;
  sentence: string;
}

interface Step3MixUpGameProps {
  topic: TopicConfig;
  level: DinoLevel;
  sentences: MixUpSentenceItem[];
  soundEnabled: boolean;
  onCompleteMixUp: (stats: {
    tries: number;
    hintsUsed: number;
    hintCounts: MixUpHintCounts;
  }) => void;
}

const CELEBRATION_HINT: DinoHintResponse = {
  targetSentence: '',
  issueType: 'great',
  praiseEn: 'You did it! 🎉',
  fixEn: '',
  questionEn: '',
  praiseKo: '해냈어요! 단어 순서를 완벽하게 맞췄어요! 🎉',
  fixKo: '',
  questionKo: '',
  hint2En: '',
  hint2Ko: '',
  hint2SuggestedWords: [],
  hint3PatternEn: '',
  hint3PatternKo: '',
  hint3Emoji: '🎉',
};

export default function Step3MixUpGame({
  topic,
  level,
  sentences,
  soundEnabled,
  onCompleteMixUp,
}: Step3MixUpGameProps) {
  const puzzles = useMemo(
    () =>
      sentences.map((item, idx) =>
        buildMixUpPuzzle(item.sentence, item.targetId, level, `s${idx}`)
      ),
    [sentences, level]
  );

  const [sentenceIdx, setSentenceIdx] = useState(0);
  const [slots, setSlots] = useState<Array<MixUpTile | null>>(
    () => puzzles[0]?.initialSlots ?? []
  );
  const [bank, setBank] = useState<MixUpTile[]>(() => puzzles[0]?.initialBank ?? []);
  const [wrongIdx, setWrongIdx] = useState<number>(-1);
  const [firstLetterSlotIdx, setFirstLetterSlotIdx] = useState<number>(-1);
  const [activeHint, setActiveHint] = useState<DinoHintResponse | null>(null);
  const [hintLevel, setHintLevel] = useState<1 | 2 | 3>(1);
  const [listenUnlocked, setListenUnlocked] = useState(false);
  const [speechSpeed, setSpeechSpeed] = useState<1 | 0.75 | 0.5>(1);
  const [stuckAfterHint3, setStuckAfterHint3] = useState(false);
  const [isSentenceCorrect, setIsSentenceCorrect] = useState(false);

  const [totalTries, setTotalTries] = useState(0);
  const [totalHintsUsed, setTotalHintsUsed] = useState(0);
  const [hintCounts, setHintCounts] = useState<MixUpHintCounts>({
    lookHere: 0,
    listen: 0,
    firstLetter: 0,
  });
  const [completedCount, setCompletedCount] = useState(0);

  const advanceTimerRef = useRef<number | null>(null);
  const completedRef = useRef(false);

  // Reset puzzle board whenever sentence list / level resets
  useEffect(() => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    completedRef.current = false;
    setSentenceIdx(0);
    setSlots(puzzles[0]?.initialSlots ?? []);
    setBank(puzzles[0]?.initialBank ?? []);
    setWrongIdx(-1);
    setFirstLetterSlotIdx(-1);
    setActiveHint(null);
    setHintLevel(1);
    setListenUnlocked(false);
    setSpeechSpeed(1);
    setStuckAfterHint3(false);
    setIsSentenceCorrect(false);
    setTotalTries(0);
    setTotalHintsUsed(0);
    setHintCounts({ lookHere: 0, listen: 0, firstLetter: 0 });
    setCompletedCount(0);
  }, [puzzles]);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  const currentPuzzle = puzzles[sentenceIdx];
  const currentSentenceText = sentences[sentenceIdx]?.sentence || '';
  const allSlotsFull =
    Boolean(currentPuzzle) && slots.length > 0 && slots.every((s) => s !== null);
  const levelMeta = LEVEL_INFO[level];

  const loadSentenceAtIndex = (nextIdx: number) => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    const nextPuzzle = puzzles[nextIdx];
    if (!nextPuzzle) return;
    setSentenceIdx(nextIdx);
    setSlots(nextPuzzle.initialSlots);
    setBank(nextPuzzle.initialBank);
    setWrongIdx(-1);
    setFirstLetterSlotIdx(-1);
    setActiveHint(null);
    setHintLevel(1);
    setListenUnlocked(false);
    setStuckAfterHint3(false);
    setIsSentenceCorrect(false);
  };

  const handleAdvanceNext = (
    latestTries: number,
    latestHints: number,
    latestHintCounts: MixUpHintCounts
  ) => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (sentenceIdx + 1 < puzzles.length) {
      loadSentenceAtIndex(sentenceIdx + 1);
    } else if (!completedRef.current) {
      completedRef.current = true;
      onCompleteMixUp({
        tries: latestTries,
        hintsUsed: latestHints,
        hintCounts: latestHintCounts,
      });
    }
  };

  const handlePlayWholeSentence = (forcePlay = true, rateOverride?: 1 | 0.75 | 0.5) => {
    const targetSentence = currentPuzzle?.targetSentence || currentSentenceText;
    if (!targetSentence) return;
    const rate = rateOverride ?? speechSpeed;
    stopSpeaking();
    speakText(targetSentence, 'en-US', forcePlay, rate);
  };

  const handleSelectSpeedAndPlay = (nextSpeed: 1 | 0.75 | 0.5) => {
    setSpeechSpeed(nextSpeed);
    handlePlayWholeSentence(true, nextSpeed);
  };

  const handleTapBankTile = (tile: MixUpTile) => {
    if (isSentenceCorrect) return;
    const emptyIdx = slots.findIndex((s) => s === null);
    if (emptyIdx === -1) return;

    playTapSound(soundEnabled);
    const nextSlots = [...slots];
    nextSlots[emptyIdx] = tile;
    setSlots(nextSlots);
    setBank((prev) => prev.filter((t) => t.id !== tile.id));

    if (emptyIdx === wrongIdx) {
      setWrongIdx(-1);
    }
    if (emptyIdx === firstLetterSlotIdx) {
      setFirstLetterSlotIdx(-1);
    }
  };

  const handleTapSlot = (idx: number) => {
    if (isSentenceCorrect) return;
    const tile = slots[idx];
    if (!tile || tile.locked) return;

    playTapSound(soundEnabled);
    const nextSlots = [...slots];
    nextSlots[idx] = null;
    setSlots(nextSlots);
    setBank((prev) => [...prev, tile]);

    if (idx === wrongIdx) {
      setWrongIdx(-1);
    }
    if (idx === firstLetterSlotIdx) {
      setFirstLetterSlotIdx(-1);
    }
  };

  const handleResetSentence = () => {
    if (!currentPuzzle || isSentenceCorrect) return;
    playTapSound(soundEnabled);
    setSlots(currentPuzzle.initialSlots);
    setBank(currentPuzzle.initialBank);
    setWrongIdx(-1);
    setFirstLetterSlotIdx(-1);
  };

  const ejectWrongTileForHint3 = (slotIndex: number) => {
    const wrongTile = slots[slotIndex];
    if (wrongTile && !wrongTile.locked) {
      const nextSlots = [...slots];
      nextSlots[slotIndex] = null;
      setSlots(nextSlots);
      setBank((prev) => [...prev, wrongTile]);
    }
  };

  const handleCheck = () => {
    if (!currentPuzzle || !allSlotsFull || isSentenceCorrect) return;

    const targetSentence = currentPuzzle.targetSentence || currentSentenceText;
    const sentenceMatches = isMixUpSentenceCorrect(slots, targetSentence);
    const firstWrong = sentenceMatches
      ? -1
      : findFirstWrongSlotIndex(slots, currentPuzzle.expectedTiles, targetSentence);

    if (sentenceMatches || firstWrong === -1) {
      // Correct!
      playStickerCelebrationSound(soundEnabled);
      if (soundEnabled) {
        speakText('You did it!', 'en-US', true);
      }
      setWrongIdx(-1);
      setFirstLetterSlotIdx(-1);
      setActiveHint(null);
      setStuckAfterHint3(false);
      setIsSentenceCorrect(true);
      setCompletedCount((c) => Math.max(c, sentenceIdx + 1));

      const finalTries = totalTries;
      const finalHints = totalHintsUsed;
      const finalCounts = hintCounts;
      advanceTimerRef.current = window.setTimeout(() => {
        handleAdvanceNext(finalTries, finalHints, finalCounts);
      }, 1600);
      return;
    }

    // Wrong Check: increment tries and step through Hint 1 -> Hint 2 -> Hint 3 -> Egg help
    playTapSound(soundEnabled);
    setTotalTries((t) => t + 1);
    setWrongIdx(firstWrong);

    const nextHint = buildMixUpHint(
      currentPuzzle.targetId,
      firstWrong,
      currentPuzzle.expectedTiles.length,
      currentPuzzle.expectedTiles,
      level
    );

    if (!activeHint) {
      setFirstLetterSlotIdx(-1);
      setActiveHint(nextHint);
      setHintLevel(1);
      setStuckAfterHint3(false);
      setTotalHintsUsed((h) => h + 1);
      setHintCounts((prev) => ({ ...prev, lookHere: prev.lookHere + 1 }));
    } else if (hintLevel === 1) {
      setFirstLetterSlotIdx(-1);
      setActiveHint(nextHint);
      setHintLevel(2);
      setListenUnlocked(true);
      setStuckAfterHint3(false);
      setTotalHintsUsed((h) => h + 1);
      setHintCounts((prev) => ({ ...prev, listen: prev.listen + 1 }));
      handlePlayWholeSentence(soundEnabled);
    } else if (hintLevel === 2) {
      ejectWrongTileForHint3(firstWrong);
      setFirstLetterSlotIdx(firstWrong);
      setActiveHint(nextHint);
      setHintLevel(3);
      setListenUnlocked(true);
      setStuckAfterHint3(false);
      setTotalHintsUsed((h) => h + 1);
      setHintCounts((prev) => ({ ...prev, firstLetter: prev.firstLetter + 1 }));
    } else {
      setFirstLetterSlotIdx(-1);
      setActiveHint(nextHint);
      setStuckAfterHint3(true);
    }
  };

  const handleRequestNextHint = () => {
    if (!activeHint || isSentenceCorrect || hintLevel >= 3 || !currentPuzzle) return;
    const targetSentence = currentPuzzle.targetSentence || currentSentenceText;
    const targetWrong = findFirstWrongSlotIndex(
      slots,
      currentPuzzle.expectedTiles,
      targetSentence
    );
    if (targetWrong === -1) {
      setWrongIdx(-1);
      setFirstLetterSlotIdx(-1);
      return;
    }

    playTapSound(soundEnabled);
    const refreshedHint = buildMixUpHint(
      currentPuzzle.targetId,
      targetWrong,
      currentPuzzle.expectedTiles.length,
      currentPuzzle.expectedTiles,
      level
    );
    setWrongIdx(targetWrong);
    setActiveHint(refreshedHint);

    if (hintLevel === 1) {
      setFirstLetterSlotIdx(-1);
      setHintLevel(2);
      setListenUnlocked(true);
      setTotalHintsUsed((h) => h + 1);
      setHintCounts((prev) => ({ ...prev, listen: prev.listen + 1 }));
      handlePlayWholeSentence(soundEnabled);
    } else if (hintLevel === 2) {
      ejectWrongTileForHint3(targetWrong);
      setFirstLetterSlotIdx(targetWrong);
      setHintLevel(3);
      setListenUnlocked(true);
      setTotalHintsUsed((h) => h + 1);
      setHintCounts((prev) => ({ ...prev, firstLetter: prev.firstLetter + 1 }));
    }
  };

  const handleApplyEggHelp = () => {
    if (!currentPuzzle || isSentenceCorrect) return;
    const targetSentence = currentPuzzle.targetSentence || currentSentenceText;
    const firstWrong = findFirstWrongSlotIndex(
      slots,
      currentPuzzle.expectedTiles,
      targetSentence
    );
    if (firstWrong === -1) return;

    playTapSound(soundEnabled);
    const neededText = currentPuzzle.expectedTiles[firstWrong];
    const nextSlots = [...slots];
    let nextBank = [...bank];

    let neededTile: MixUpTile | undefined;
    const bankIdx = nextBank.findIndex(
      (t) => normalizeMixUpTile(t.text) === normalizeMixUpTile(neededText)
    );
    if (bankIdx !== -1) {
      neededTile = nextBank[bankIdx];
      nextBank.splice(bankIdx, 1);
    } else {
      const otherSlotIdx = nextSlots.findIndex(
        (t, j) =>
          j !== firstWrong &&
          t !== null &&
          !t.locked &&
          normalizeMixUpTile(t.text) === normalizeMixUpTile(neededText)
      );
      if (otherSlotIdx !== -1 && nextSlots[otherSlotIdx]) {
        neededTile = nextSlots[otherSlotIdx]!;
        nextSlots[otherSlotIdx] = null;
      }
    }

    if (!neededTile) return;

    const displaced = nextSlots[firstWrong];
    if (displaced && !displaced.locked) {
      nextBank = [...nextBank, displaced];
    }

    nextSlots[firstWrong] = neededTile;
    setSlots(nextSlots);
    setBank(nextBank);
    setWrongIdx(-1);
    setFirstLetterSlotIdx(-1);
    setStuckAfterHint3(false);
  };

  const scaffoldingSubtitle =
    level === 1
      ? 'First word is locked! Tap the rest in order.'
      : level === 2
        ? 'Big letter starts the sentence, dot ends it!'
        : 'All lowercase! Place the dot (.) at the end too.';

  const displayedDinoHint: DinoHintResponse | null = isSentenceCorrect
    ? CELEBRATION_HINT
    : activeHint;

  return (
    <div className="space-y-6">
      {/* Header + Sentence 1 of 3 progress */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-emerald-700">
            Step 3 · Mix-Up Game 🔀 · {topic.emoji} {topic.title}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Put the words in order!
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            {levelMeta.emoji} {levelMeta.name}: {scaffoldingSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-3 bg-white border border-[#E2E8E1] rounded-2xl px-4 py-2.5">
          <span className="font-display font-bold text-base text-slate-900 tabular-nums">
            Sentence {sentenceIdx + 1} of {puzzles.length}
          </span>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {puzzles.map((_, i) => {
              const done = i < completedCount || (i === sentenceIdx && isSentenceCorrect);
              const active = i === sentenceIdx && !isSentenceCorrect;
              return (
                <span
                  key={i}
                  className={`w-7 h-7 rounded-lg font-mono tabular-nums text-xs font-bold flex items-center justify-center border ${
                    done
                      ? 'bg-emerald-600 border-emerald-700 text-white'
                      : active
                        ? 'bg-amber-100 border-amber-400 text-amber-950'
                        : 'bg-slate-50 border-slate-200 text-slate-500'
                  }`}
                >
                  {done ? '✓' : i + 1}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {/* Two-Zone Layout: Game Stage (left) + Coach Dino (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-5">
          {/* Sentence Slots Card */}
          <section className="bg-white border border-[#E2E8E1] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Your Sentence
              </p>
              {!isSentenceCorrect && (
                <button
                  type="button"
                  onClick={handleResetSentence}
                  className="min-h-[36px] px-3 py-1 rounded-xl border border-[#E2E8E1] bg-[#F8FAF7] hover:bg-slate-100 text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            {/* Slots + Big 🔊 Listen Button (after Hint 2) */}
            <div className="pt-[74px] pb-4 px-3 sm:px-4 rounded-2xl bg-[#F8FAF7] border border-[#E2E8E1] flex flex-wrap items-center gap-2.5 min-h-[150px]">
              {slots.map((tile, idx) => {
                const expectedWord = currentPuzzle?.expectedTiles[idx] || '';
                const slotIsActuallyWrong =
                  Boolean(currentPuzzle) && !isSlotWordCorrect(tile, expectedWord);
                const isWrongSlot =
                  !isSentenceCorrect &&
                  activeHint !== null &&
                  wrongIdx === idx &&
                  slotIsActuallyWrong;
                const showFirstLetterInEmptySlot =
                  !tile &&
                  !isSentenceCorrect &&
                  hintLevel === 3 &&
                  firstLetterSlotIdx === idx &&
                  slotIsActuallyWrong &&
                  Boolean(currentPuzzle);
                const firstLetterClue = showFirstLetterInEmptySlot
                  ? getFirstLetterClue(expectedWord)
                  : null;
                const isLocked = Boolean(tile?.locked);

                return (
                  <div key={idx} className="relative inline-flex">
                    {isWrongSlot && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none select-none absolute bottom-full left-1/2 -translate-x-1/2 flex flex-col items-center z-10 mb-0.5"
                      >
                        <div className="relative flex items-center justify-center mini-dino-bounce">
                          <img
                            src={ASSETS.coachDino}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="w-9 h-9 rounded-full object-cover border-2 border-emerald-600 bg-amber-50 shadow-xs"
                          />
                          <span className="absolute left-full ml-1.5 top-1/2 -translate-y-1/2 px-2.5 py-0.5 rounded-xl bg-white border border-amber-300 shadow-xs text-[11px] font-bold text-slate-900 whitespace-nowrap">
                            Look here! 🔍
                          </span>
                        </div>
                        <span className="text-lg leading-none -mt-0.5">👇</span>
                      </div>
                    )}

                    {tile ? (
                      <button
                        type="button"
                        disabled={isLocked || isSentenceCorrect}
                        onClick={() => handleTapSlot(idx)}
                        aria-label={
                          isLocked
                            ? `${tile.text} (locked first word)`
                            : `Remove ${tile.text} from slot ${idx + 1}`
                        }
                        className={`min-h-[54px] px-4 py-2.5 rounded-xl font-display font-bold text-lg sm:text-xl flex items-center gap-2 transition-transform ${
                          isSentenceCorrect
                            ? 'bg-emerald-50 border-2 border-emerald-500 text-emerald-950'
                            : isWrongSlot
                              ? 'bg-amber-50 border-2 border-amber-500 text-slate-950 glow-blink-3 cursor-pointer active:scale-95'
                              : isLocked
                                ? 'bg-emerald-50 border-2 border-emerald-400 text-emerald-950 cursor-default'
                                : 'bg-white border-2 border-sky-400 text-slate-900 shadow-xs hover:bg-rose-50 hover:border-rose-300 cursor-pointer active:scale-95'
                        }`}
                      >
                        <span>{tile.text}</span>
                        {isLocked && !isSentenceCorrect && (
                          <Lock className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                        )}
                        {isSentenceCorrect && idx === slots.length - 1 && (
                          <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs flex items-center justify-center ml-1">
                            ✓
                          </span>
                        )}
                      </button>
                    ) : (
                      <div
                        aria-label={`Empty slot ${idx + 1}`}
                        className={`min-h-[54px] min-w-[78px] px-4 py-2.5 rounded-xl border-2 border-dashed flex items-center justify-center font-mono tabular-nums font-bold ${
                          isWrongSlot || showFirstLetterInEmptySlot
                            ? 'border-amber-500 bg-amber-50 glow-blink-3 text-slate-500/80 text-base'
                            : 'border-slate-300 bg-white/70 text-slate-400 text-xs'
                        }`}
                      >
                        {firstLetterClue ? (
                          <span data-testid="first-letter-clue" className="text-slate-500/80">
                            {firstLetterClue.slotPreview}
                          </span>
                        ) : (
                          idx + 1
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Big 🔊 Listen button + Speed buttons (stay available for the rest of this sentence after Hint 2) */}
              {listenUnlocked && !isSentenceCorrect && (
                <div className="ml-auto flex flex-col sm:flex-row items-start sm:items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handlePlayWholeSentence(true)}
                    aria-label={`Listen to the whole sentence at ${speechSpeed}x speed`}
                    className="min-h-[54px] px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-display font-bold text-lg flex items-center gap-2 shadow-xs active:scale-95 transition-transform shrink-0"
                  >
                    <Volume2 className="w-6 h-6" />
                    <span>🔊</span>
                  </button>

                  <div
                    role="group"
                    aria-label="Speech speed"
                    className="flex items-center gap-2"
                  >
                    {(
                      [
                        { value: 1 as const, emoji: '🐇', label: '1x' },
                        { value: 0.75 as const, emoji: '🐢', label: '0.75x' },
                        { value: 0.5 as const, emoji: '🐌', label: '0.5x' },
                      ]
                    ).map((opt) => {
                      const isSelected = speechSpeed === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => handleSelectSpeedAndPlay(opt.value)}
                          aria-pressed={isSelected}
                          aria-label={`Play at ${opt.label} speed`}
                          className={`min-h-[44px] min-w-[44px] px-3 py-2 rounded-full border-2 font-display font-bold text-sm flex items-center justify-center gap-1 transition-colors active:scale-95 ${
                            isSelected
                              ? 'bg-sky-600 border-sky-600 text-white shadow-xs'
                              : 'bg-white border-sky-400 text-sky-800 hover:bg-sky-50'
                          }`}
                        >
                          <span aria-hidden="true">{opt.emoji}</span>
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {!isSentenceCorrect && (
              <p className="text-xs text-slate-500">
                Tap a word below to fill the next box. Tap a word above to send it back.
              </p>
            )}
          </section>

          {/* Word Tile Bank OR Celebration Banner */}
          {isSentenceCorrect ? (
            <section className="bg-emerald-50 border-2 border-emerald-400 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center text-xl font-bold shrink-0">
                  ✓
                </span>
                <div>
                  <p className="font-display font-bold text-xl text-emerald-950">
                    You did it! 🎉
                  </p>
                  <p className="text-sm text-emerald-900">
                    {sentenceIdx + 1 < puzzles.length
                      ? 'Great order! Getting your next sentence ready...'
                      : 'You put all 3 sentences in order!'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleAdvanceNext(totalTries, totalHintsUsed, hintCounts)}
                className="min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-base transition-colors"
              >
                {sentenceIdx + 1 < puzzles.length ? 'Next Sentence ▶' : 'Go to Finish! 🎉'}
              </button>
            </section>
          ) : (
            <section className="bg-white border border-[#E2E8E1] rounded-2xl p-5 space-y-4">
              <p className="text-sm font-bold text-slate-800">
                Word Tiles ({bank.length} left)
              </p>

              {bank.length > 0 ? (
                <div className="flex flex-wrap gap-2.5">
                  {bank.map((tile) => (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={() => handleTapBankTile(tile)}
                      className="min-h-[52px] min-w-[60px] px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-300 text-slate-900 font-display font-bold text-lg sm:text-xl shadow-xs active:scale-95 transition-transform"
                    >
                      {tile.text}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <p className="text-sm font-semibold text-emerald-800">
                    All boxes are full! Tap Check ✓ to see how you did.
                  </p>
                  <button
                    type="button"
                    onClick={handleCheck}
                    className="min-h-[54px] px-8 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-lg flex items-center gap-2 shadow-xs active:scale-95 transition-all"
                  >
                    <Check className="w-5 h-5 stroke-[3]" />
                    <span>Check ✓</span>
                  </button>
                </div>
              )}

              {/* Egg Help & Hint 3 status (ONLY after Hint 3 on a wrong Check ✓) */}
              {activeHint &&
                hintLevel >= 3 &&
                currentPuzzle &&
                !isMixUpSentenceCorrect(
                  slots,
                  currentPuzzle.targetSentence || currentSentenceText
                ) && (
                <div className="pt-3 border-t border-[#E2E8E1] flex flex-wrap items-center justify-between gap-3">
                  {stuckAfterHint3 ? (
                    <div className="w-full p-3.5 rounded-xl bg-amber-50 border border-amber-300 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-display font-bold text-sm text-amber-950">
                          Want Egg help? 🥚
                        </p>
                        <p className="text-xs text-amber-900">
                          Coach Dino can move just this first glowing word into place for you!
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleApplyEggHelp}
                        className="min-h-[46px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-sm flex items-center gap-1.5 transition-colors"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>Want Egg help? 🥚</span>
                      </button>
                    </div>
                  ) : (
                    <p className="text-xs font-semibold text-slate-600">
                      Hint 3 of 3 shown — try putting the matching word in the glowing box!
                    </p>
                  )}
                </div>
              )}
            </section>
          )}
        </div>

        {/* Right: Hint please button directly above Coach Dino Panel (Mix-Up Mode) */}
        <div className="lg:col-span-5 space-y-3">
          {activeHint &&
            !isSentenceCorrect &&
            hintLevel < 3 &&
            currentPuzzle &&
            !isMixUpSentenceCorrect(
              slots,
              currentPuzzle.targetSentence || currentSentenceText
            ) && (
              <button
                type="button"
                onClick={handleRequestNextHint}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors shadow-xs"
              >
                <HelpCircle className="w-4 h-4" />
                <span>
                  Hint please 🔍 (Get{' '}
                  {hintLevel === 1 ? 'Listen 🔊' : 'First letter 🔤'})
                </span>
              </button>
            )}

          <CoachDinoPanel
            mode="mixup"
            hint={displayedDinoHint}
            hintLevel={hintLevel}
            soundEnabled={soundEnabled}
            customMessageEn={
              !displayedDinoHint
                ? 'Tap the words to build your sentence! 🧩'
                : undefined
            }
            customMessageKo={
              !displayedDinoHint
                ? '단어 카드를 눌러 문장을 순서대로 만들어 보세요! 🧩'
                : undefined
            }
            showNotice={false}
          />
        </div>
      </div>
    </div>
  );
}
