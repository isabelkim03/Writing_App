import { useState } from 'react';
import { Volume2, Languages } from 'lucide-react';
import { ASSETS } from '../data/topics';
import { speakText } from '../utils/soundAndSpeech';
import type { DinoHintResponse } from '../types/dino';

interface CoachDinoPanelProps {
  hint: DinoHintResponse | null;
  hintLevel: 1 | 2 | 3;
  soundEnabled: boolean;
  mode?: 'writing' | 'mixup';
  customMessageEn?: string;
  customMessageKo?: string;
  showNotice?: boolean;
  aiQuotaNotice?: string | null;
}

export default function CoachDinoPanel({
  hint,
  hintLevel,
  soundEnabled,
  mode = 'writing',
  customMessageEn,
  customMessageKo,
  showNotice = true,
  aiQuotaNotice,
}: CoachDinoPanelProps) {
  const [showKorean, setShowKorean] = useState(false);

  const isPerfect = hint?.issueType === 'great';

  const enFull = customMessageEn
    ? customMessageEn
    : hint
      ? isPerfect
        ? hint.praiseEn
        : mode === 'mixup'
          ? hintLevel === 1
            ? `${hint.praiseEn} ${hint.fixEn} ${hint.questionEn}`
            : hintLevel === 2
              ? hint.hint2En
              : hint.hint3PatternEn
          : hintLevel === 1
            ? `${hint.praiseEn} ${hint.fixEn} ${hint.questionEn}`
            : hintLevel === 2
              ? `${hint.fixEn} ${hint.hint2En}`
              : `${hint.fixEn} ${hint.hint3PatternEn} ${hint.questionEn}`
      : 'Hi! Write your sentences and I will help you!';

  const koFull = customMessageKo
    ? customMessageKo
    : hint
      ? isPerfect
        ? hint.praiseKo
        : mode === 'mixup'
          ? hintLevel === 1
            ? `${hint.praiseKo} ${hint.fixKo} ${hint.questionKo}`
            : hintLevel === 2
              ? hint.hint2Ko
              : hint.hint3PatternKo
          : hintLevel === 1
            ? `${hint.praiseKo} ${hint.fixKo} ${hint.questionKo}`
            : hintLevel === 2
              ? `${hint.fixKo} ${hint.hint2Ko}`
              : `${hint.fixKo} ${hint.hint3PatternKo} ${hint.questionKo}`
      : '안녕! 문장을 쓰면 코치 다이노가 도와줄게요!';

  const handleReadAloud = () => {
    if (showKorean) {
      speakText(koFull, 'ko-KR', true);
    } else {
      speakText(enFull, 'en-US', true);
    }
  };

  return (
    <aside className="bg-white border border-[#E2E8E1] rounded-2xl p-5 flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <div className="w-20 h-20 rounded-2xl overflow-hidden bg-amber-50 border border-[#E2E8E1] shrink-0">
          <img
            src={ASSETS.coachDino}
            alt="Coach Dino, a friendly baby green dinosaur with a yellow scarf"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div>
          <p className="text-xs font-semibold text-emerald-700 tracking-wide">Your Writing Buddy</p>
          <h2 className="font-display text-xl font-bold text-slate-900">Coach Dino</h2>
          {!isPerfect && (
            <p className="text-xs text-slate-500 mt-0.5">
              {hint ? `Hint ${hintLevel} of 3` : 'Here to cheer you on'}
            </p>
          )}
        </div>
      </div>

      {/* Speech Bubble */}
      <div className="bg-[#F8FAF7] border border-[#E2E8E1] rounded-2xl p-4 space-y-2.5">
        {customMessageEn ? (
          <p className="text-base font-medium text-slate-800 leading-relaxed">{customMessageEn}</p>
        ) : hint && isPerfect ? (
          <p className="text-lg font-display font-bold text-emerald-900 leading-relaxed">
            {hint.praiseEn}
          </p>
        ) : hint && mode === 'mixup' ? (
          <>
            {hintLevel === 1 && (
              <div className="space-y-2 text-[15px] leading-relaxed text-slate-900">
                <p>
                  <span className="font-bold text-emerald-800">Praise: </span>
                  <span>{hint.praiseEn}</span>
                </p>
                <p className="font-semibold text-slate-900">
                  {hint.fixEn} {hint.questionEn}
                </p>
              </div>
            )}

            {hintLevel === 2 && (
              <div className="space-y-2 text-[15px] leading-relaxed text-slate-900">
                <p className="text-xs font-bold text-sky-800">Hint 2 · Listen 🔊</p>
                <p className="font-semibold text-slate-900">{hint.hint2En}</p>
              </div>
            )}

            {hintLevel === 3 && (
              <div className="space-y-2 text-[15px] leading-relaxed text-slate-900">
                <p className="text-xs font-bold text-amber-800">Hint 3 · First letter 🔤</p>
                <p className="font-semibold text-slate-900">{hint.hint3PatternEn}</p>
              </div>
            )}
          </>
        ) : hint ? (
          <>
            {hintLevel === 1 && (
              <div className="space-y-2 text-[15px] leading-relaxed text-slate-900">
                <p>
                  <span className="font-bold text-emerald-800">Praise: </span>
                  <span>{hint.praiseEn}</span>
                </p>
                <p>
                  <span className="font-bold text-amber-800">Fix: </span>
                  <span>{hint.fixEn}</span>
                </p>
                <p>
                  <span className="font-bold text-sky-800">Question: </span>
                  <span className="font-semibold">{hint.questionEn}</span>
                </p>
              </div>
            )}

            {hintLevel === 2 && (
              <div className="space-y-2.5 text-[15px] leading-relaxed text-slate-900">
                <p className="text-xs font-bold text-amber-800">Hint 2 · Closer Look 🔍</p>
                <p>
                  <span className="font-bold text-amber-800">Place: </span>
                  <span>{hint.fixEn}</span>
                </p>
                <p className="font-medium text-slate-900">{hint.hint2En}</p>
                {hint.issueType === 'capital' && (
                  <div className="inline-flex items-center gap-3 bg-white border border-amber-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-900">
                    <span>
                      a <span className="text-amber-700">→</span>{' '}
                      <span className="text-emerald-700 text-base font-extrabold">A</span>
                    </span>
                    <span className="text-slate-300">·</span>
                    <span>
                      s <span className="text-amber-700">→</span>{' '}
                      <span className="text-emerald-700 text-base font-extrabold">S</span>
                    </span>
                  </div>
                )}
                {hint.hint2SuggestedWords.length > 0 && hint.issueType !== 'off_topic' && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {hint.hint2SuggestedWords.map((w) => (
                      <span
                        key={w}
                        className="px-2.5 py-1 rounded-lg bg-amber-100 border border-amber-300 text-amber-950 text-sm font-semibold"
                      >
                        {w}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {hintLevel === 3 && (
              <div className="space-y-2.5 text-[15px] leading-relaxed text-slate-900">
                <p className="text-xs font-bold text-sky-800">Hint 3 · Example Pattern</p>
                <p>
                  <span className="font-bold text-amber-800">Place: </span>
                  <span>{hint.fixEn}</span>
                </p>
                <div className="flex items-center gap-2.5 bg-white border border-[#E2E8E1] rounded-xl px-3 py-2.5">
                  <span className="text-2xl" aria-hidden="true">
                    {hint.hint3Emoji || '☀️'}
                  </span>
                  <span className="text-base font-bold text-slate-900">
                    {(() => {
                      const sentence = hint.hint3PatternEn || '';
                      const kw = (hint.hint3Keyword || '').trim();
                      if (!kw) return sentence;
                      const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                      const useWordBounds = /^[a-z0-9]/i.test(kw) && /[a-z0-9]$/i.test(kw);
                      let match = sentence.match(
                        useWordBounds
                          ? new RegExp(`\\b(${escaped})\\b`, 'i')
                          : new RegExp(`(${escaped})`, 'i')
                      );
                      // For single-letter capital Hint 3 like kw="S" in "Sam is my friend.", also match start of word
                      if (!match && kw.length === 1 && /^[a-z]$/i.test(kw)) {
                        match = sentence.match(new RegExp(`\\b(${escaped})`, 'i'));
                      }
                      if (!match || match.index === undefined) return sentence;
                      const before = sentence.slice(0, match.index);
                      const matched = match[0];
                      const after = sentence.slice(match.index + matched.length);
                      return (
                        <>
                          {before}
                          <span className="text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-md font-extrabold underline decoration-emerald-500 decoration-2 underline-offset-2">
                            {matched}
                          </span>
                          {after}
                        </>
                      );
                    })()}
                  </span>
                </div>
                <p>
                  <span className="font-bold text-sky-800">Question: </span>
                  <span className="font-semibold">{hint.questionEn}</span>
                </p>
              </div>
            )}
          </>
        ) : (
          <p className="text-base text-slate-700">{enFull}</p>
        )}

        {/* Korean Translation Drawer (matches active hint level or praise-only when perfect) */}
        {showKorean && (
          <div className="mt-3 pt-3 border-t border-[#E2E8E1] bg-sky-50/70 rounded-xl p-3 space-y-1.5 text-sm text-slate-800">
            <p className="text-xs font-bold text-sky-900">한국어 도움</p>
            {customMessageKo ? (
              <p>{customMessageKo}</p>
            ) : hint && isPerfect ? (
              <p className="font-semibold text-emerald-900">{hint.praiseKo}</p>
            ) : hint && mode === 'mixup' ? (
              <>
                {hintLevel === 1 && (
                  <>
                    <p>• 칭찬: {hint.praiseKo}</p>
                    <p className="font-semibold">
                      • {hint.fixKo} {hint.questionKo}
                    </p>
                  </>
                )}
                {hintLevel === 2 && (
                  <p className="text-sky-900 font-semibold">• 힌트 2 (듣기): {hint.hint2Ko}</p>
                )}
                {hintLevel === 3 && (
                  <p className="text-amber-900 font-semibold">
                    • 힌트 3 (첫 글자): {hint.hint3PatternKo}
                  </p>
                )}
              </>
            ) : hint ? (
              <>
                {hintLevel === 1 && (
                  <>
                    <p>• 칭찬: {hint.praiseKo}</p>
                    <p>• 살펴볼 곳: {hint.fixKo}</p>
                    <p className="font-semibold">• 질문: {hint.questionKo}</p>
                  </>
                )}
                {hintLevel === 2 && (
                  <>
                    <p>• 살펴볼 곳: {hint.fixKo}</p>
                    <p className="text-amber-900 font-semibold">• 힌트 2: {hint.hint2Ko}</p>
                  </>
                )}
                {hintLevel === 3 && (
                  <>
                    <p>• 살펴볼 곳: {hint.fixKo}</p>
                    <p className="text-sky-900 font-semibold">
                      • 힌트 3 예시: {hint.hint3PatternKo} ({hint.hint3Emoji})
                    </p>
                    <p>• 질문: {hint.questionKo}</p>
                  </>
                )}
              </>
            ) : (
              <p>{koFull}</p>
            )}
          </div>
        )}
      </div>

      {/* Controls: Read Aloud + 한국어 도움 */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleReadAloud}
          className="min-h-[48px] flex-1 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-700"
        >
          <Volume2 className="w-5 h-5" />
          <span>Listen 🔊</span>
        </button>

        <button
          type="button"
          onClick={() => setShowKorean((v) => !v)}
          aria-pressed={showKorean}
          className={`min-h-[48px] flex-1 px-4 py-2.5 rounded-xl border font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-700 ${
            showKorean
              ? 'bg-sky-100 border-sky-400 text-sky-950'
              : 'bg-white border-[#E2E8E1] text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Languages className="w-4 h-4" />
          <span>한국어 도움</span>
        </button>
      </div>

      {!soundEnabled && (
        <p className="text-xs text-slate-500">
          Tip: Tap "Listen 🔊" anytime to hear Coach Dino, or turn Sound On at the top.
        </p>
      )}

      {showNotice && (
        <div className="space-y-1 text-center pt-1">
          <p className="text-xs text-slate-500">
            AI can be wrong. / AI도 틀릴 수 있어요.
          </p>
          {aiQuotaNotice && (
            <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
              {aiQuotaNotice}
            </p>
          )}
        </div>
      )}
    </aside>
  );
}
