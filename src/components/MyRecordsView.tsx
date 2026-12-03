import { ArrowLeft, TrendingUp } from 'lucide-react';
import { LEVEL_INFO } from '../data/topics';
import type { UserSession, WritingRecord } from '../types/dino';

interface MyRecordsViewProps {
  session: UserSession | null;
  records: WritingRecord[];
  loading: boolean;
  onBackHome: () => void;
  onStartWriting: () => void;
}

export default function MyRecordsView({
  session,
  records,
  loading,
  onBackHome,
  onStartWriting,
}: MyRecordsViewProps) {
  const orderedForChart = [...records].reverse().slice(-8);
  const maxWords = Math.max(
    12,
    ...orderedForChart.flatMap((r) => [r.wordCountBefore, r.wordCountAfter])
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-sky-700">Personal Writing Portfolio</p>
          <h1 className="font-display text-3xl font-bold text-slate-900">
            {session ? `${session.name}'s Records` : 'My Records'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Look at every story you wrote and how your words grew!
          </p>
        </div>
        <button
          type="button"
          onClick={onBackHome}
          className="min-h-[48px] px-5 py-2.5 rounded-xl border border-[#E2E8E1] bg-white hover:bg-slate-50 font-semibold text-slate-800 flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back Home</span>
        </button>
      </div>

      {/* My words grew! Bar Chart */}
      <section className="bg-white border border-[#E2E8E1] rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-700" />
            <span>My words grew!</span>
          </h2>
          <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-slate-300 inline-block" />
              First Draft
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-emerald-600 inline-block" />
              Final Text
            </span>
          </div>
        </div>

        {orderedForChart.length === 0 ? (
          <p className="text-sm text-slate-600 bg-[#F8FAF7] border border-[#E2E8E1] rounded-xl p-4">
            Complete a writing session and tap Save to see your words grow here!
          </p>
        ) : (
          <div className="flex items-end gap-4 overflow-x-auto pt-4 pb-2 min-h-[200px]">
            {orderedForChart.map((rec, idx) => {
              const beforePct = Math.max(10, Math.round((rec.wordCountBefore / maxWords) * 100));
              const afterPct = Math.max(10, Math.round((rec.wordCountAfter / maxWords) * 100));
              return (
                <div key={rec.id} className="flex flex-col items-center gap-2 min-w-[76px]">
                  <div className="flex items-end gap-1.5 h-36">
                    <div className="flex flex-col items-center gap-1 h-full justify-end">
                      <span className="font-mono tabular-nums text-xs text-slate-500">
                        {rec.wordCountBefore}
                      </span>
                      <div
                        style={{ height: `${beforePct}%` }}
                        className="w-6 rounded-t-lg bg-slate-300"
                        title={`Before: ${rec.wordCountBefore} words`}
                      />
                    </div>
                    <div className="flex flex-col items-center gap-1 h-full justify-end">
                      <span className="font-mono tabular-nums text-xs font-bold text-emerald-800">
                        {rec.wordCountAfter}
                      </span>
                      <div
                        style={{ height: `${afterPct}%` }}
                        className="w-6 rounded-t-lg bg-emerald-600"
                        title={`After: ${rec.wordCountAfter} words`}
                      />
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-bold text-slate-700">#{idx + 1}</p>
                    <p className="text-[11px] text-slate-500 truncate max-w-[80px]">
                      {rec.topicTitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Records List */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-slate-900">Saved Writings</h2>

        {loading ? (
          <div className="bg-white border border-[#E2E8E1] rounded-2xl p-6 text-slate-600">
            Loading your records...
          </div>
        ) : records.length === 0 ? (
          <div className="bg-white border border-[#E2E8E1] rounded-2xl p-8 text-center space-y-3">
            <p className="text-base text-slate-700">You haven&apos;t saved a writing yet.</p>
            <button
              type="button"
              onClick={onStartWriting}
              className="min-h-[48px] px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-base"
            >
              Start My First Writing
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {records.map((rec) => {
              const lvl = LEVEL_INFO[rec.level];
              return (
                <article
                  key={rec.id}
                  className="bg-white border border-[#E2E8E1] rounded-2xl p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8E1] pb-3">
                    <div>
                      <h3 className="font-display text-lg font-bold text-slate-900">
                        {rec.topicTitle}
                      </h3>
                      <p className="text-xs text-slate-500 flex flex-wrap items-center gap-2 mt-0.5">
                        <span className="font-mono tabular-nums">
                          {new Date(rec.date).toLocaleDateString()}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {lvl.emoji} {lvl.label} ({lvl.name})
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {rec.roundsCount || 1} {(rec.roundsCount || 1) === 1 ? 'round' : 'rounds'} ·{' '}
                          {rec.hintsUsedCount} {rec.hintsUsedCount === 1 ? 'hint' : 'hints'} (Hint{' '}
                          {rec.maxHintLevel})
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          Words: {rec.wordCountBefore} → {rec.wordCountAfter}
                        </span>
                        {rec.mixupDone && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums text-sky-900 font-semibold">
                              🔀 Mix-Up: {rec.mixupTries ?? 0} tries ·{' '}
                              {rec.mixupHintTypes &&
                              rec.mixupHintTypes.lookHere +
                                rec.mixupHintTypes.listen +
                                rec.mixupHintTypes.firstLetter >
                                0
                                ? [
                                    rec.mixupHintTypes.lookHere
                                      ? `Look here (${rec.mixupHintTypes.lookHere})`
                                      : '',
                                    rec.mixupHintTypes.listen
                                      ? `Listen (${rec.mixupHintTypes.listen})`
                                      : '',
                                    rec.mixupHintTypes.firstLetter
                                      ? `First letter (${rec.mixupHintTypes.firstLetter})`
                                      : '',
                                  ]
                                    .filter(Boolean)
                                    .join(', ')
                                : `${rec.mixupHintsUsed ?? 0} hints`}
                            </span>
                          </>
                        )}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {rec.earnedStickers.map((s) => (
                        <span key={s.id} className="text-sm font-semibold text-amber-900">
                          {s.emoji} {s.title}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-[#F8FAF7] border border-[#E2E8E1] rounded-xl p-3.5">
                      <p className="text-xs font-bold text-slate-500 mb-1">First Draft</p>
                      <p className="text-base text-slate-700 whitespace-pre-wrap">{rec.firstDraft}</p>
                    </div>
                    <div className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-3.5">
                      <p className="text-xs font-bold text-emerald-800 mb-1">Final Text</p>
                      <p className="text-base font-medium text-slate-900 whitespace-pre-wrap">
                        {rec.finalText}
                      </p>
                    </div>
                  </div>

                  {rec.correctedSample && rec.correctedSample !== rec.finalText && (
                    <div className="bg-sky-50/60 border border-sky-200 rounded-xl p-3.5">
                      <p className="text-xs font-bold text-sky-900 mb-1">
                        Dino&apos;s Sample Version
                      </p>
                      <p className="text-base text-slate-800 whitespace-pre-wrap">
                        {rec.correctedSample}
                      </p>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-700">
                    {(rec.changedChoice || rec.changedNote) && (
                      <p>
                        <span className="font-bold">What I changed:</span> {rec.changedChoice}
                        {rec.changedNote ? ` — "${rec.changedNote}"` : ''}
                      </p>
                    )}
                    {Array.isArray(rec.leftoverProblems) && rec.leftoverProblems.length > 0 && (
                      <p className="text-xs font-semibold text-amber-900">
                        Still working on: {rec.leftoverProblems.map((p) => p.targetPart || p.targetSentence).join(', ')}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
