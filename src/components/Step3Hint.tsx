import { useState } from 'react';
import { ChevronRight, Sparkles, Volume2 } from 'lucide-react';
import { ASSETS } from '../data/topics';
import { playTapSound, speakText } from '../utils/soundAndSpeech';
import CoachDinoPanel from './CoachDinoPanel';
import MiniDinoHighlight from './MiniDinoHighlight';
import type { DinoHintResponse, TopicConfig } from '../types/dino';

interface Step3HintProps {
  topic: TopicConfig;
  draft: string;
  rewrittenDraft: string;
  hint: DinoHintResponse | null;
  round: number;
  loading: boolean;
  soundEnabled: boolean;
  aiQuotaNotice?: string | null;
  onChangeChallengeText?: (next: string) => void;
  onGoToSticker?: () => void;
}

export default function Step3Hint({
  topic,
  draft,
  rewrittenDraft,
  hint,
  round,
  loading,
  soundEnabled,
  aiQuotaNotice,
  onChangeChallengeText,
  onGoToSticker,
}: Step3HintProps) {
  const [tryingChallenge, setTryingChallenge] = useState(false);
  const isPerfect = !loading && hint?.issueType === 'great';
  const isOffTopic = !loading && hint?.issueType === 'off_topic';
  const topicRow1 = topic.rows[0];

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-semibold text-emerald-700">
          {isPerfect
            ? 'Step 3 · Coach Dino Check'
            : isOffTopic
              ? `Step 3 · Topic Check (${topic.title})`
              : `Step 3 · Dino Hint ${round > 1 ? `· Round ${round} of 3` : ''}`}
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          {isPerfect
            ? 'All sentences look great!'
            : isOffTopic
              ? `Let's write about ${topic.title}!`
              : round > 1
                ? 'Coach Dino found one more spot to check!'
                : 'Look at the glowing part with Coach Dino!'}
        </h1>
      </div>

      {loading ? (
        <div className="bg-white border border-[#E2E8E1] rounded-2xl p-8 text-center space-y-3">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-100 text-3xl animate-bounce">
            🦕
          </div>
          <p className="font-display font-bold text-xl text-slate-900">
            Coach Dino is reading your writing...
          </p>
          <p className="text-sm text-slate-600">코치 다이노가 글을 읽고 있어요!</p>
        </div>
      ) : isPerfect ? (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Clean Writing Box + Mini Dino Thumbs-Up 👍 next to the writing */}
            <section className="lg:col-span-7 bg-white border border-emerald-300 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display font-bold text-lg text-slate-900">Your Writing</h2>
                <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                  Nothing to fix! ✨
                </span>
              </div>

              <div className="flex items-start gap-3.5 bg-[#F8FAF7] border border-[#E2E8E1] rounded-2xl p-5">
                <p className="flex-1 text-xl sm:text-2xl leading-relaxed text-slate-900 whitespace-pre-wrap break-words text-left">
                  {rewrittenDraft || draft}
                </p>

                {/* Mini Dino giving a thumbs-up 👍 next to the writing (instead of pointing) */}
                <div className="shrink-0 flex flex-col items-center gap-1 pt-1">
                  <div className="relative">
                    <img
                      src={ASSETS.coachDino}
                      alt="Mini Coach Dino giving a thumbs-up"
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-full object-cover border-2 border-emerald-600 bg-amber-50 shadow-xs"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-white border border-amber-300 shadow-xs flex items-center justify-center text-base"
                    >
                      👍
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-800 whitespace-nowrap">
                    Awesome!
                  </span>
                </div>
              </div>
            </section>

            {/* Right Column: Praise-Only Coach Dino + Optional Dino's Challenge */}
            <div className="lg:col-span-5 space-y-4">
              <CoachDinoPanel hint={hint} hintLevel={1} soundEnabled={soundEnabled} aiQuotaNotice={aiQuotaNotice} />

              {/* Optional Challenge Card (NOT a fix point, NOT a round, student can skip it) */}
              <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display font-bold text-sm text-amber-950 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-700" />
                    <span>Dino&apos;s Challenge 🦕</span>
                  </p>
                  <span className="text-[11px] font-semibold text-amber-800">Optional · You can skip!</span>
                </div>
                <p className="text-sm font-semibold text-slate-900">
                  Can you add &apos;and&apos; to tell more?
                </p>
                <p className="text-xs text-slate-600">
                  &lsquo;and&rsquo;를 넣어서 더 자세히 써 볼까요? (건너뛰어도 괜찮아요!)
                </p>

                {tryingChallenge && onChangeChallengeText ? (
                  <div className="space-y-2 pt-1">
                    <textarea
                      rows={3}
                      value={rewrittenDraft}
                      onChange={(e) => onChangeChallengeText(e.target.value)}
                      className="w-full p-3 rounded-xl border border-amber-300 bg-white text-base text-slate-900 focus:outline-2 focus:outline-emerald-600"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        onChangeChallengeText(draft);
                        setTryingChallenge(false);
                      }}
                      className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline"
                    >
                      Skip challenge &amp; keep original
                    </button>
                  </div>
                ) : (
                  onChangeChallengeText && (
                    <button
                      type="button"
                      onClick={() => setTryingChallenge(true)}
                      className="text-xs font-bold text-emerald-800 hover:text-emerald-950 underline"
                    >
                      Try adding &apos;and&apos; (optional)
                    </button>
                  )
                )}
              </div>
            </div>
          </div>

          {/* One Big Button: Go straight to Step 5, skipping Step 4 */}
          {onGoToSticker && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={onGoToSticker}
                className="min-h-[60px] px-9 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-xl flex items-center gap-2.5 transition-colors shadow-sm focus-visible:outline-2 focus-visible:outline-emerald-700"
              >
                <span>Go to my sticker!</span>
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Student Text with Blinking Glowing Target Part + Mini Dino Pointing */}
          <section className="lg:col-span-7 space-y-4">
            <div className="bg-white border border-[#E2E8E1] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-lg text-slate-900">Your Writing</h2>
                <span className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg">
                  Look here! 🔍
                </span>
              </div>

              <MiniDinoHighlight
                text={draft}
                targetPart={hint?.targetPart}
                targetSentence={hint?.targetSentence}
                blinkKey={`step3-round-${round}`}
                stopBlinking={false}
                showThumbsUp={false}
              />

              <p className="text-sm text-slate-600">
                {isOffTopic ? (
                  <>
                    Pick a picture idea below, then tap <strong className="text-emerald-800">Next ▶</strong> to write about{' '}
                    <strong>{topic.title}</strong>!
                  </>
                ) : (
                  <>
                    Coach Dino is pointing at the glowing part. Read or listen to Dino&apos;s question,
                    then tap <strong className="text-emerald-800">Next ▶</strong> to fix it yourself!
                  </>
                )}
              </p>
            </div>

            {isOffTopic && topicRow1 && (
              <div className="bg-white border border-amber-200 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display font-bold text-base text-slate-900">
                    {topic.emoji} {topicRow1.title} Picture Words
                  </p>
                  <span className="text-xs font-medium text-slate-500">{topicRow1.koreanTitle}</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {topicRow1.cards.map((card) => (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => {
                        playTapSound(soundEnabled);
                        speakText(card.word, 'en-US', true);
                      }}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-[#F8FAF7] hover:bg-amber-50 border border-[#E2E8E1] text-left transition-colors"
                    >
                      <span className="text-2xl shrink-0">{card.emoji}</span>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-sm text-slate-900 truncate">{card.word}</p>
                        <p className="text-[11px] text-slate-500 truncate">{card.korean}</p>
                      </div>
                      <Volume2 className="w-4 h-4 text-sky-600 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Coach Dino Speech Bubble */}
          <div className="lg:col-span-5">
            <CoachDinoPanel hint={hint} hintLevel={1} soundEnabled={soundEnabled} aiQuotaNotice={aiQuotaNotice} />
          </div>
        </div>
      )}
    </div>
  );
}
