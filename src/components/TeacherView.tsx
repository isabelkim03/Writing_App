import { useState, useEffect } from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { LEVEL_INFO } from '../data/topics';
import type { UserSession, WritingRecord } from '../types/dino';

interface TeacherViewProps {
  session: UserSession;
  onBackHome: () => void;
}

export default function TeacherView({ session, onBackHome }: TeacherViewProps) {
  const [records, setRecords] = useState<WritingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [studentFilter, setStudentFilter] = useState<string>('all');

  useEffect(() => {
    setLoading(true);
    fetch('/api/teacher/records', {
      headers: {
        Authorization: `Bearer ${session.token}`,
      },
    })
      .then(async (res) => {
        if (!res.ok) {
          const d = await res.json().catch(() => ({}));
          throw new Error(d.error || 'Could not load teacher records.');
        }
        return res.json();
      })
      .then((data) => {
        setRecords(Array.isArray(data.records) ? data.records : []);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Error loading records.');
      })
      .finally(() => setLoading(false));
  }, [session.token]);

  const studentNames = Array.from(new Set(records.map((r) => r.studentName))).sort();
  const visibleRecords =
    studentFilter === 'all'
      ? records
      : records.filter((r) => r.studentName === studentFilter);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-700 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            <span>Read-Only Teacher Records ({session.email})</span>
          </p>
          <h1 className="font-display text-3xl font-bold text-slate-900">Teacher View</h1>
          <p className="text-sm text-slate-600 mt-1">
            All students&apos; writing records (read-only). Students cannot see this tab.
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

      {/* Filter Bar */}
      <div className="bg-white border border-[#E2E8E1] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <label htmlFor="teacher-student-filter" className="text-sm font-bold text-slate-800">
            Filter by student:
          </label>
          <select
            id="teacher-student-filter"
            value={studentFilter}
            onChange={(e) => setStudentFilter(e.target.value)}
            className="min-h-[42px] px-3 rounded-xl border border-[#E2E8E1] bg-[#F8FAF7] text-sm font-semibold text-slate-900"
          >
            <option value="all">All Students ({records.length})</option>
            {studentNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
        <span className="text-xs text-slate-500 font-mono tabular-nums">
          Showing {visibleRecords.length} {visibleRecords.length === 1 ? 'record' : 'records'}
        </span>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-sm font-semibold text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-[#E2E8E1] rounded-2xl p-8 text-center text-slate-600">
          Loading classroom records...
        </div>
      ) : visibleRecords.length === 0 ? (
        <div className="bg-white border border-[#E2E8E1] rounded-2xl p-8 text-center text-slate-600">
          No student writing records saved yet.
        </div>
      ) : (
        <div className="bg-white border border-[#E2E8E1] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F8FAF7] border-b border-[#E2E8E1] text-slate-700 font-bold">
                  <th className="py-3.5 px-4 whitespace-nowrap">Student</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Date</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Topic</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Level</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Rounds / Hints</th>
                  <th className="py-3.5 px-4">First Draft</th>
                  <th className="py-3.5 px-4">Final Text</th>
                  <th className="py-3.5 px-4">Dino Sample &amp; Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8E1]">
                {visibleRecords.map((rec) => {
                  const lvl = LEVEL_INFO[rec.level];
                  const leftovers = Array.isArray(rec.leftoverProblems) ? rec.leftoverProblems : [];
                  return (
                    <tr key={rec.id} className="align-top hover:bg-[#F8FAF7]/60">
                      <td className="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">
                        {rec.studentName}
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                        {new Date(rec.date).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4 text-slate-800 whitespace-nowrap">
                        {rec.topicTitle}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-slate-800">
                        {lvl.emoji} {lvl.label}
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
                        {rec.roundsCount || 1}R · {rec.hintsUsedCount}H (Hint {rec.maxHintLevel})
                        <div className="text-[11px] text-emerald-800">
                          Fixed: {rec.fixedCount ?? (rec.pointFixed ? 1 : 0)}
                        </div>
                        {typeof rec.mixupDone === 'boolean' && (
                          <div className="text-[11px] text-sky-900 mt-0.5">
                            Mix-Up: {rec.mixupDone ? '✓ Done' : '—'} · {rec.mixupTries ?? 0}T ·{' '}
                            {rec.mixupHintsUsed ?? 0}H
                            {rec.mixupHintTypes &&
                              rec.mixupHintTypes.lookHere +
                                rec.mixupHintTypes.listen +
                                rec.mixupHintTypes.firstLetter >
                                0 && (
                                <div className="text-[10px] text-slate-600 font-sans">
                                  {[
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
                                    .join(', ')}
                                </div>
                              )}
                          </div>
                        )}
                        {Array.isArray(rec.roundMistakes) && rec.roundMistakes.length > 0 && (
                          <div className="mt-1 space-y-0.5 font-sans">
                            {rec.roundMistakes.map((rm, idx) => (
                              <div key={`${rec.id}-rm-${idx}`} className="text-[11px] text-slate-600">
                                R{rm.round}: <span className="font-semibold text-slate-800">{rm.issueType}</span>{' '}
                                {rm.fixed ? '✓' : '·'}
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 min-w-[180px] whitespace-pre-wrap">
                        {rec.firstDraft}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-emerald-950 min-w-[180px] whitespace-pre-wrap">
                        {rec.finalText}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 min-w-[200px] space-y-1">
                        {rec.correctedSample && (
                          <p className="text-xs text-sky-900 whitespace-pre-wrap">
                            {rec.correctedSample}
                          </p>
                        )}
                        {leftovers.length > 0 && (
                          <p className="text-[11px] font-semibold text-amber-800">
                            Left: {leftovers.map((p) => p.targetPart || p.targetSentence).join(', ')}
                          </p>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
