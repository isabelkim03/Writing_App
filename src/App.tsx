import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, ShieldAlert } from 'lucide-react';
import TopBar from './components/TopBar';
import StartScreen from './components/StartScreen';
import Step1Pick from './components/Step1Pick';
import Step2Write from './components/Step2Write';
import Step3MixUpGame, { type MixUpSentenceItem } from './components/Step3MixUpGame';
import Step5Finish from './components/Step5Finish';
import StickerBookView from './components/StickerBookView';
import MyRecordsView from './components/MyRecordsView';
import TeacherView from './components/TeacherView';
import { ASSETS, TOPICS } from './data/topics';
import { checkPrivacy, checkStrangeSymbols } from './utils/privacyCheck';
import {
  TOPIC_TARGET_DEFINITIONS,
  isWritingComplete,
  type Step2ShortBubble,
} from './utils/targetSentences';
import {
  playStickerCelebrationSound,
  playTapSound,
  stopSpeaking,
} from './utils/soundAndSpeech';
import type {
  AppView,
  DinoHintResponse,
  DinoLevel,
  LeftoverProblem,
  MixUpHintCounts,
  RoundMistakeEntry,
  SelfCheckAnswers,
  StudentProfile,
  TopicConfig,
  UserSession,
  WizardStep,
  WritingRecord,
} from './types/dino';

export default function App() {
  const [session, setSession] = useState<UserSession | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [records, setRecords] = useState<WritingRecord[]>([]);
  const [recordsLoading, setRecordsLoading] = useState(false);

  const [view, setView] = useState<AppView>('start');
  const [step, setStep] = useState<WizardStep>(1);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [selectedTopic, setSelectedTopic] = useState<TopicConfig>(TOPICS[0]);
  const [basketWords, setBasketWords] = useState<string[]>([]);
  const [frameSlots, setFrameSlots] = useState<[string, string, string]>(['', '', '']);
  const [writingBoxText, setWritingBoxText] = useState('');
  const [fullText, setFullText] = useState('');
  const [firstDraft, setFirstDraft] = useState('');
  const [finalText, setFinalText] = useState('');

  const [levelOverride, setLevelOverride] = useState<DinoLevel | null>(null);
  const [hasTappedNextInStep2, setHasTappedNextInStep2] = useState(false);
  const [activeStep2Hint, setActiveStep2Hint] = useState<DinoHintResponse | null>(null);
  const [step2HintLevel, setStep2HintLevel] = useState<1 | 2 | 3>(1);
  const [step2ProblemKey, setStep2ProblemKey] = useState('');
  const [step2Bubble, setStep2Bubble] = useState<Step2ShortBubble | null>(null);

  const [mixupSentences, setMixupSentences] = useState<MixUpSentenceItem[]>([]);
  const [mixupDone, setMixupDone] = useState(false);
  const [mixupTries, setMixupTries] = useState(0);
  const [mixupHintsUsed, setMixupHintsUsed] = useState(0);
  const [mixupHintTypes, setMixupHintTypes] = useState<MixUpHintCounts>({
    lookHere: 0,
    listen: 0,
    firstLetter: 0,
  });

  const [round, setRound] = useState<1 | 2 | 3>(1);
  const [maxHintLevelUsed, setMaxHintLevelUsed] = useState<1 | 2 | 3>(1);
  const [hintsUsedCount, setHintsUsedCount] = useState(0);
  const [fixedCount, setFixedCount] = useState(0);
  const [fixedAfterHint1Or2, setFixedAfterHint1Or2] = useState(false);
  const [reachedHint3, setReachedHint3] = useState(false);
  const [roundMistakes, setRoundMistakes] = useState<RoundMistakeEntry[]>([]);
  const [correctedSample, setCorrectedSample] = useState('');
  const [leftoverProblems, setLeftoverProblems] = useState<LeftoverProblem[]>([]);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [sessionSaved, setSessionSaved] = useState(false);

  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [strangeSymbolWarning, setStrangeSymbolWarning] = useState(false);
  const [stepError, setStepError] = useState('');

  const currentLevel: DinoLevel = levelOverride ?? profile?.currentLevel ?? 1;
  const writingCheck = isWritingComplete(writingBoxText, selectedTopic, basketWords);

  const fetchMyRecords = useCallback(async (token: string) => {
    setRecordsLoading(true);
    try {
      const res = await fetch('/api/records', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setRecords(Array.isArray(data.records) ? data.records : []);
      }
    } catch {
      // Ignore network hiccup
    } finally {
      setRecordsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!soundEnabled) {
      stopSpeaking();
    }
  }, [soundEnabled]);

  const handleStudentLogin = async (name: string) => {
    const res = await fetch('/api/auth/student', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Could not sign in.');
    }
    setSession(data.session);
    setProfile(data.profile);
    setLevelOverride(null);
    setHasTappedNextInStep2(false);
    setActiveStep2Hint(null);
    setStep2HintLevel(1);
    setStep2ProblemKey('');
    setStep2Bubble(null);
    fetchMyRecords(data.session.token);
  };

  const handleTeacherLogin = async (email: string, passcode: string, isSetup: boolean) => {
    const res = await fetch('/api/auth/teacher', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, passcode, isSetup }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Teacher sign-in failed.');
    }
    setSession(data.session);
    setProfile(null);
    setView('teacher');
  };

  const handleLogout = async () => {
    if (session?.token) {
      fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${session.token}` },
      }).catch(() => {});
    }
    setSession(null);
    setProfile(null);
    setLevelOverride(null);
    setHasTappedNextInStep2(false);
    setActiveStep2Hint(null);
    setStep2HintLevel(1);
    setStep2ProblemKey('');
    setStep2Bubble(null);
    setRecords([]);
    setView('start');
  };

  const resetWritingFlow = () => {
    setStep(1);
    setBasketWords([]);
    setFrameSlots(['', '', '']);
    setWritingBoxText('');
    setFullText('');
    setFirstDraft('');
    setFinalText('');
    setLevelOverride(null);
    setHasTappedNextInStep2(false);
    setActiveStep2Hint(null);
    setStep2HintLevel(1);
    setStep2ProblemKey('');
    setStep2Bubble(null);
    setMixupSentences([]);
    setMixupDone(false);
    setMixupTries(0);
    setMixupHintsUsed(0);
    setMixupHintTypes({ lookHere: 0, listen: 0, firstLetter: 0 });
    setRound(1);
    setMaxHintLevelUsed(1);
    setHintsUsedCount(0);
    setFixedCount(0);
    setFixedAfterHint1Or2(false);
    setReachedHint3(false);
    setRoundMistakes([]);
    setCorrectedSample('');
    setLeftoverProblems([]);
    setReviewLoading(false);
    setSessionSaved(false);
    setStrangeSymbolWarning(false);
    setStepError('');
  };

  const handleStartWriting = () => {
    resetWritingFlow();
    setView('wizard');
  };

  const handleNavigate = (nextView: AppView) => {
    stopSpeaking();
    if (nextView === 'teacher' && session?.role !== 'teacher') {
      return;
    }
    if (nextView === 'records' && session?.token) {
      fetchMyRecords(session.token);
    }
    setView(nextView);
  };

  const handleToggleBasketWord = (word: string, rowKey?: string) => {
    setBasketWords((prev) => {
      if (prev.includes(word)) {
        return prev.filter((w) => w !== word);
      }
      const targetRow =
        (rowKey ? selectedTopic.rows.find((r) => r.key === rowKey) : undefined) ??
        selectedTopic.rows.find((r) => r.cards.some((c) => c.word === word));
      const rowWords = new Set(targetRow ? targetRow.cards.map((c) => c.word) : []);
      const withoutSameRow = prev.filter((w) => !rowWords.has(w));
      const nextSet = new Set([...withoutSameRow, word]);

      // Keep Word Basket ordered cleanly by section (Row 1, Row 2, Row 3)
      const ordered: string[] = [];
      for (const row of selectedTopic.rows) {
        for (const card of row.cards) {
          if (nextSet.has(card.word)) {
            ordered.push(card.word);
            nextSet.delete(card.word);
          }
        }
      }
      return [...ordered, ...nextSet];
    });
  };

  const handleChangeFrameSlot = (index: number, value: string) => {
    const nextSlots: [string, string, string] = [...frameSlots] as [string, string, string];
    nextSlots[index] = value;
    setFrameSlots(nextSlots);
    setStepError('');
  };

  const handleChangeWritingBox = (nextBox: string) => {
    setWritingBoxText(nextBox);
    const nextFull = nextBox.trim();
    setFullText(nextFull);
    setStepError('');
    setStep2Bubble(null);
    if (strangeSymbolWarning && !checkStrangeSymbols(nextFull).hasStrangeSymbols) {
      setStrangeSymbolWarning(false);
    }
  };

  const enterFinishStep = async (textAtArrival: string) => {
    const cleanFinalText = textAtArrival.trim();
    setFinalText(cleanFinalText);
    setFullText(cleanFinalText);
    setStep(4);
    setReviewLoading(true);
    setCorrectedSample(cleanFinalText);
    setLeftoverProblems([]);
    if (!session?.token) {
      setReviewLoading(false);
      return;
    }
    try {
      const res = await fetch('/api/step5-review', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.token}`,
        },
        body: JSON.stringify({
          finalText: cleanFinalText,
          topicId: selectedTopic.id,
          topicTitle: selectedTopic.title,
          basketWords,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setLeftoverProblems(Array.isArray(data.leftoverProblems) ? data.leftoverProblems : []);
        setCorrectedSample(
          typeof data.correctedSample === 'string' && data.correctedSample.trim()
            ? data.correctedSample.trim()
            : cleanFinalText
        );
      }
    } catch {
      // Keep fallback final text if network hiccup occurs
    } finally {
      setReviewLoading(false);
    }
  };

  const getStep2ProblemKey = (h: DinoHintResponse): string =>
    `${h.issueType}|${h.targetSentence.trim().toLowerCase()}|${(h.targetPart || '').trim().toLowerCase()}|${h.fixEn}`;

  const handleBack = () => {
    playTapSound(soundEnabled);
    stopSpeaking();
    setStepError('');
    setStrangeSymbolWarning(false);
    setStep2Bubble(null);
    if (step === 1) {
      setView('start');
      return;
    }
    setStep((prev) => (prev - 1) as WizardStep);
  };

  const handleNext = async () => {
    playTapSound(soundEnabled);
    stopSpeaking();
    setStepError('');

    if (step === 1) {
      setStep(2);
      return;
    }

    if (step === 2) {
      const boxText = writingBoxText.trim();
      if (!hasTappedNextInStep2 && boxText) {
        setFirstDraft(boxText);
        setHasTappedNextInStep2(true);
      }

      if (boxText && checkPrivacy(boxText).hasPII) {
        setPrivacyModalOpen(true);
        return;
      }
      if (boxText && checkStrangeSymbols(boxText).hasStrangeSymbols) {
        setStrangeSymbolWarning(true);
        return;
      }
      setStrangeSymbolWarning(false);

      const freshCheck = isWritingComplete(writingBoxText, selectedTopic, basketWords);

      if (freshCheck.complete && boxText.length > 0) {
        if (activeStep2Hint) {
          setFixedCount((prev) => prev + 1);
          if (step2HintLevel <= 2) {
            setFixedAfterHint1Or2(true);
          }
          setRoundMistakes((prev) => {
            const nextList: RoundMistakeEntry[] = [
              ...prev,
              {
                round: Math.min(3, prev.length + 1),
                issueType: activeStep2Hint.issueType,
                targetPart: (activeStep2Hint.targetPart || activeStep2Hint.targetSentence).slice(0, 60),
                fixed: true,
              },
            ];
            setRound(Math.min(3, nextList.length) as 1 | 2 | 3);
            return nextList;
          });
        } else {
          setRound(1);
        }
        if (!firstDraft.trim()) {
          setFirstDraft(boxText);
        }
        setActiveStep2Hint(null);
        setStep2ProblemKey('');
        setStep2Bubble(null);

        const targetDefs = TOPIC_TARGET_DEFINITIONS[selectedTopic.id];
        const targetItems: MixUpSentenceItem[] = targetDefs.map((def, idx) => {
          const matchedWord = freshCheck.matchedRequiredWords[idx];
          return {
            targetId: def.id,
            sentence: matchedWord
              ? `${def.starterPrefix} ${matchedWord}.`
              : freshCheck.requiredSentences[idx],
          };
        });

        setMixupSentences(targetItems);
        setMixupDone(false);
        setMixupTries(0);
        setMixupHintsUsed(0);
        setMixupHintTypes({ lookHere: 0, listen: 0, firstLetter: 0 });
        setStep(3);
        return;
      }

      setStep2Bubble(freshCheck.shortBubble);

      const nextHint = freshCheck.firstProblem;
      if (nextHint) {
        const nextKey = getStep2ProblemKey(nextHint);
        if (activeStep2Hint && nextKey === step2ProblemKey) {
          if (step2HintLevel < 3) {
            const nextLvl = (step2HintLevel + 1) as 1 | 2 | 3;
            setStep2HintLevel(nextLvl);
            setMaxHintLevelUsed((prev) => (nextLvl > prev ? nextLvl : prev));
            setHintsUsedCount((c) => c + 1);
            if (nextLvl === 3) {
              setReachedHint3(true);
            }
          }
        } else {
          if (activeStep2Hint) {
            setFixedCount((prev) => prev + 1);
            if (step2HintLevel <= 2) {
              setFixedAfterHint1Or2(true);
            }
            setRoundMistakes((prev) => {
              const nextList: RoundMistakeEntry[] = [
                ...prev,
                {
                  round: Math.min(3, prev.length + 1),
                  issueType: activeStep2Hint.issueType,
                  targetPart: (activeStep2Hint.targetPart || activeStep2Hint.targetSentence).slice(0, 60),
                  fixed: true,
                },
              ];
              setRound(Math.min(3, nextList.length + 1) as 1 | 2 | 3);
              return nextList;
            });
            setHintsUsedCount((c) => c + 1);
          } else {
            setHintsUsedCount(1);
            setMaxHintLevelUsed(1);
            setRound(1);
          }
          setActiveStep2Hint(nextHint);
          setStep2ProblemKey(nextKey);
          setStep2HintLevel(1);
        }
      }
      return;
    }

    if (step === 3 && mixupDone) {
      await enterFinishStep(writingBoxText.trim());
    }
  };

  const handleCompleteMixUp = async (stats: {
    tries: number;
    hintsUsed: number;
    hintCounts: MixUpHintCounts;
  }) => {
    setMixupDone(true);
    setMixupTries(stats.tries);
    setMixupHintsUsed(stats.hintsUsed);
    setMixupHintTypes(stats.hintCounts);
    await enterFinishStep(writingBoxText.trim());
  };

  const handleSaveRecord = async (payload: {
    changedChoice: string;
    changedNote: string;
    selfCheck: SelfCheckAnswers;
    unscrambleFirstTry: boolean;
  }) => {
    if (!session?.token) {
      throw new Error('Please sign in first.');
    }
    const res = await fetch('/api/records', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.token}`,
      },
      body: JSON.stringify({
        topicId: selectedTopic.id,
        topicTitle: selectedTopic.title,
        firstDraft: firstDraft.trim(),
        finalText: (finalText || fullText).trim(),
        correctedSample: correctedSample || (finalText || fullText).trim(),
        roundsCount: round,
        hintsUsedCount,
        maxHintLevel: maxHintLevelUsed,
        roundMistakes,
        fixedCount,
        fixedAfterHint1Or2,
        reachedHint3,
        pointFixed: fixedCount > 0,
        leftoverProblems,
        changedChoice: payload.changedChoice,
        changedNote: payload.changedNote,
        selfCheck: payload.selfCheck,
        unscrambleFirstTry: payload.unscrambleFirstTry,
        basketWords,
        mixupDone,
        mixupTries,
        mixupHintsUsed,
        mixupHintTypes,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Could not save your writing.');
    }
    setProfile(data.profile);
    setRecords((prev) => [data.record, ...prev]);
    setSessionSaved(true);
    playStickerCelebrationSound(soundEnabled);

    return {
      earnedStickers: data.record.earnedStickers,
      hatchedFriend: data.hatchedFriend,
      nextLevel: data.record.nextLevel,
      levelChangeReason: data.record.levelChangeReason,
      hasTopicBadge: Boolean(data.hasTopicBadge),
      justCompletedTopicBadge: Boolean(data.justCompletedTopicBadge),
    };
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF7] text-slate-900">
      <TopBar
        view={view}
        step={step}
        level={currentLevel}
        soundEnabled={soundEnabled}
        session={session}
        onToggleSound={() => setSoundEnabled((s) => !s)}
        onNavigate={handleNavigate}
      />

      <main className="flex-1 pb-24">
        {view === 'start' && (
          <StartScreen
            session={session}
            profile={profile}
            selectedTopic={selectedTopic}
            onSelectTopic={setSelectedTopic}
            onStartWriting={handleStartWriting}
            onOpenStickers={() => handleNavigate('stickers')}
            onOpenRecords={() => handleNavigate('records')}
            onOpenTeacherView={() => handleNavigate('teacher')}
            onStudentLogin={handleStudentLogin}
            onTeacherLogin={handleTeacherLogin}
            onLogout={handleLogout}
          />
        )}

        {view === 'wizard' && (
          <div
            onKeyDown={(e) => {
              if (
                step === 2 &&
                !isWritingComplete(writingBoxText, selectedTopic, basketWords).complete &&
                e.key === 'Enter' &&
                !(e.target instanceof HTMLTextAreaElement) &&
                !(e.target instanceof HTMLButtonElement)
              ) {
                e.preventDefault();
              }
            }}
            className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8"
          >
            {step === 1 && (
              <Step1Pick
                topic={selectedTopic}
                basketWords={basketWords}
                soundEnabled={soundEnabled}
                onToggleWord={handleToggleBasketWord}
              />
            )}
            {step === 2 && (
              <Step2Write
                topic={selectedTopic}
                level={currentLevel}
                basketWords={basketWords}
                frameSlots={frameSlots}
                writingBoxText={writingBoxText}
                fullText={fullText}
                writingCheck={writingCheck}
                step2Bubble={step2Bubble}
                soundEnabled={soundEnabled}
                strangeSymbolWarning={strangeSymbolWarning}
                onChangeFrameSlot={handleChangeFrameSlot}
                onChangeWritingBox={handleChangeWritingBox}
              />
            )}
            {step === 3 && (
              <Step3MixUpGame
                topic={selectedTopic}
                level={currentLevel}
                sentences={mixupSentences}
                soundEnabled={soundEnabled}
                onCompleteMixUp={handleCompleteMixUp}
              />
            )}
            {step === 4 && (
              <Step5Finish
                topic={selectedTopic}
                level={currentLevel}
                firstDraft={firstDraft}
                finalText={finalText || fullText}
                correctedSample={correctedSample}
                leftoverProblems={leftoverProblems}
                reviewLoading={reviewLoading}
                roundsCount={round}
                hintsUsedCount={hintsUsedCount}
                maxHintLevel={maxHintLevelUsed}
                fixedCount={fixedCount}
                mixupDone={mixupDone}
                mixupTries={mixupTries}
                mixupHintsUsed={mixupHintsUsed}
                mixupHintTypes={mixupHintTypes}
                soundEnabled={soundEnabled}
                onSaveRecord={handleSaveRecord}
                onDoneGoStickers={() => handleNavigate('stickers')}
                onWriteAnother={handleStartWriting}
              />
            )}

            {stepError && (
              <div className="mt-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-semibold">
                {stepError}
              </div>
            )}
          </div>
        )}

        {view === 'stickers' && (
          <StickerBookView
            session={session}
            profile={profile}
            onBackHome={() => handleNavigate('start')}
            onStartWriting={handleStartWriting}
          />
        )}

        {view === 'records' && (
          <MyRecordsView
            session={session}
            records={records}
            loading={recordsLoading}
            onBackHome={() => handleNavigate('start')}
            onStartWriting={handleStartWriting}
          />
        )}

        {view === 'teacher' && session?.role === 'teacher' && (
          <TeacherView session={session} onBackHome={() => handleNavigate('start')} />
        )}
      </main>

      {/* Bottom Wizard Navigation Bar: Big Back (left, gray) & Next (right, green) */}
      {view === 'wizard' && !sessionSaved && (
        <footer className="fixed inset-x-0 bottom-0 z-20 bg-white/95 backdrop-blur border-t border-[#E2E8E1]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={handleBack}
              className="min-h-[54px] px-6 sm:px-8 py-3 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-900 font-display font-bold text-lg flex items-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-slate-600"
            >
              <ChevronLeft className="w-6 h-6" />
              <span>Back</span>
            </button>

            {step === 1 || step === 2 ? (
              <span
                onClick={() => {
                  if (step === 2 && !isWritingComplete(writingBoxText, selectedTopic, basketWords).complete) {
                    void handleNext();
                  }
                }}
                className={
                  step === 2 && !writingCheck.complete
                    ? 'inline-flex cursor-not-allowed'
                    : 'inline-flex'
                }
              >
                <button
                  type="button"
                  disabled={step === 2 && !writingCheck.complete}
                  onClick={() => {
                    if (
                      step === 2 &&
                      !isWritingComplete(writingBoxText, selectedTopic, basketWords).complete
                    ) {
                      return;
                    }
                    void handleNext();
                  }}
                  aria-disabled={step === 2 && !writingCheck.complete}
                  data-locked={step === 2 && !writingCheck.complete ? 'true' : 'false'}
                  className={`min-h-[54px] px-7 sm:px-9 py-3 rounded-2xl font-display font-bold text-lg flex items-center gap-2 transition-colors shadow-xs ${
                    step === 2 && !writingCheck.complete
                      ? 'pointer-events-none bg-slate-300 text-slate-600 focus-visible:outline-2 focus-visible:outline-slate-500'
                      : `bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white focus-visible:outline-2 focus-visible:outline-emerald-700 ${
                          step === 2 && writingCheck.complete ? 'mini-dino-bounce' : ''
                        }`
                  }`}
                >
                  <span>Next</span>
                  <ChevronRight className="w-6 h-6" />
                </button>
              </span>
            ) : step === 3 ? (
              mixupDone ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="min-h-[54px] px-7 sm:px-9 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-lg flex items-center gap-2 transition-colors shadow-xs"
                >
                  <span>Finish</span>
                  <ChevronRight className="w-6 h-6" />
                </button>
              ) : (
                <span className="text-sm font-semibold text-slate-500">
                  Put all 3 sentences in order &amp; tap &ldquo;Check ✓&rdquo;
                </span>
              )
            ) : (
              <span className="text-sm font-semibold text-slate-500">
                Tap &ldquo;Save &amp; Get Sticker!&rdquo; above
              </span>
            )}
          </div>
        </footer>
      )}

      {/* Privacy Protection Pop-up */}
      {privacyModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="privacy-modal-title"
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-amber-300 rounded-2xl max-w-md w-full p-6 space-y-4 text-center">
            <div className="w-24 h-24 mx-auto rounded-2xl overflow-hidden border border-amber-200 bg-amber-50">
              <img
                src={ASSETS.coachDino}
                alt="Coach Dino reminding you to keep personal info private"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex items-center justify-center gap-2 text-amber-800">
              <ShieldAlert className="w-6 h-6" />
              <h2 id="privacy-modal-title" className="font-display text-xl font-bold">
                Keep Private Info Out!
              </h2>
            </div>

            <p className="text-base font-medium text-slate-900 leading-relaxed">
              Oops! Please don&apos;t write your real name, school, phone number, or address. Write
              again without them.
            </p>
            <p className="text-sm text-slate-600">
              이름, 학교, 전화번호, 주소는 쓰지 말고 다시 써 볼까요?
            </p>

            <button
              type="button"
              onClick={() => setPrivacyModalOpen(false)}
              className="w-full min-h-[52px] rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-lg transition-colors"
            >
              Okay, I will fix it!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
