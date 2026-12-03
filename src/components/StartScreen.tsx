import { useState, useEffect } from 'react';
import { Check, Award, BookOpen, Play, ShieldAlert, LogIn, LogOut, UserCheck, ShieldCheck, X } from 'lucide-react';
import { ASSETS, LEVEL_INFO, TOPICS } from '../data/topics';
import type { DinoLevel, StudentProfile, TopicConfig, UserSession } from '../types/dino';

interface StartScreenProps {
  session: UserSession | null;
  profile: StudentProfile | null;
  selectedTopic: TopicConfig;
  onSelectTopic: (topic: TopicConfig) => void;
  onStartWriting: () => void;
  onOpenStickers: () => void;
  onOpenRecords: () => void;
  onOpenTeacherView: () => void;
  onStudentLogin: (name: string) => Promise<void>;
  onTeacherLogin: (email: string, passcode: string, isSetup: boolean) => Promise<void>;
  onLogout: () => Promise<void>;
}

export default function StartScreen({
  session,
  profile,
  selectedTopic,
  onSelectTopic,
  onStartWriting,
  onOpenStickers,
  onOpenRecords,
  onOpenTeacherView,
  onStudentLogin,
  onTeacherLogin,
  onLogout,
}: StartScreenProps) {
  const [studentInput, setStudentInput] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [showTeacherModal, setShowTeacherModal] = useState(false);
  const [teacherEmail, setTeacherEmail] = useState('');
  const [teacherPasscode, setTeacherPasscode] = useState('');
  const [teacherPasscodeClaimed, setTeacherPasscodeClaimed] = useState(true);
  const [teacherEmailHint, setTeacherEmailHint] = useState('');

  useEffect(() => {
    if (!showTeacherModal) return;
    fetch('/api/auth/teacher-status')
      .then((r) => r.json())
      .then((data) => {
        setTeacherPasscodeClaimed(Boolean(data.passcodeClaimed));
        setTeacherEmailHint(data.teacherEmailMasked || '');
      })
      .catch(() => {
        // Ignore status load errors
      });
  }, [showTeacherModal]);

  const currentLevel: DinoLevel = profile?.currentLevel ?? 1;
  const levelMeta = LEVEL_INFO[currentLevel];

  const handleStudentSubmit = async (nameToUse: string) => {
    const clean = nameToUse.trim();
    if (!clean) {
      setAuthError('Please type your nickname first!');
      return;
    }
    setAuthError('');
    setAuthBusy(true);
    try {
      await onStudentLogin(clean);
      setStudentInput('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Could not sign in.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleStartClick = () => {
    if (!session) {
      setAuthError('Please sign in first.');
      return;
    }
    onStartWriting();
  };

  const handleTeacherSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      await onTeacherLogin(teacherEmail.trim(), teacherPasscode, !teacherPasscodeClaimed);
      setShowTeacherModal(false);
      setTeacherPasscode('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Teacher sign-in failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Main Hero & Today's Topic Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Coach Dino Welcome + Sign-In + Privacy Card */}
        <section className="lg:col-span-6 bg-white border border-[#E2E8E1] rounded-2xl p-6 flex flex-col justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-24 h-24 rounded-2xl overflow-hidden bg-amber-50 border border-[#E2E8E1] shrink-0">
              <img
                src={ASSETS.coachDino}
                alt="Coach Dino waving hello"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <p className="text-sm font-semibold text-emerald-700">Grade 3 English Writing Coach</p>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Dino Write!
              </h1>
              <p className="text-base text-slate-700 mt-1">
                Write 2–3 short sentences. Get one tiny dino hint and earn a sticker!
              </p>
            </div>
          </div>

          {/* Account / Classroom Sign-In Card */}
          <div className="bg-[#F8FAF7] border border-[#E2E8E1] rounded-2xl p-4 space-y-3">
            {session ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-800">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">
                      {session.role === 'teacher' ? `Teacher (${session.email})` : `Hi, ${session.name}!`}
                    </p>
                    <p className="text-xs text-slate-600">
                      {session.role === 'teacher'
                        ? 'Read-only Teacher View enabled'
                        : `${levelMeta.emoji} ${levelMeta.label} · ${levelMeta.name} · ${profile?.stickers.length ?? 0} stickers`}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onLogout}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E2E8E1] bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold flex items-center gap-2 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Switch User
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="student-nickname" className="text-sm font-bold text-slate-900">
                    Sign in with your classroom nickname
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthError('');
                      setShowTeacherModal(true);
                    }}
                    className="text-xs font-semibold text-slate-600 hover:text-emerald-800 underline underline-offset-2"
                  >
                    Teacher Sign-In
                  </button>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    id="student-nickname"
                    type="text"
                    maxLength={40}
                    value={studentInput}
                    onChange={(e) => setStudentInput(e.target.value)}
                    placeholder="Type your name or nickname"
                    className="flex-1 min-h-[48px] px-4 rounded-xl border border-[#E2E8E1] bg-white text-base text-slate-900 focus:outline-2 focus:outline-emerald-600"
                  />
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => handleStudentSubmit(studentInput)}
                    className="min-h-[48px] px-5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold text-sm flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
                  >
                    <LogIn className="w-4 h-4" />
                    Sign In
                  </button>
                </div>
                {authError && <p className="text-xs font-semibold text-rose-700">{authError}</p>}
              </div>
            )}
          </div>

          {/* Privacy Safety Card with Picture */}
          <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center shrink-0 text-amber-800">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <p className="font-bold text-sm text-amber-950">
                Keep your private info safe! 🛡️
              </p>
              <p className="text-sm text-amber-950">
                Don&apos;t write your name, school, phone, or address.
              </p>
              <p className="text-xs text-amber-900">
                이름, 학교, 전화번호, 주소는 쓰지 마세요.
              </p>
            </div>
          </div>
        </section>

        {/* Right: Today's Topic Card + Topic Switcher + Main Actions */}
        <section className="lg:col-span-6 bg-white border border-[#E2E8E1] rounded-2xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-emerald-700">1. Choose Today&apos;s Topic</p>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  {selectedTopic.emoji} {selectedTopic.title}
                </h2>
              </div>
              <span className="text-sm text-slate-500 font-medium">{selectedTopic.koreanTitle}</span>
            </div>

            {/* 3 Topic Picker Cards with Pictures */}
            <div
              role="radiogroup"
              aria-label="Choose a writing topic"
              className="grid grid-cols-3 gap-2.5"
            >
              {TOPICS.map((topic) => {
                const isSelected = topic.id === selectedTopic.id;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => onSelectTopic(topic)}
                    className={`relative rounded-xl border p-2 text-left transition-all flex flex-col gap-1.5 focus-visible:outline-2 focus-visible:outline-emerald-600 ${
                      isSelected
                        ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/30 shadow-xs'
                        : 'bg-[#F8FAF7] border-[#E2E8E1] hover:bg-amber-50/70 hover:border-amber-300'
                    }`}
                  >
                    <div className="relative aspect-[4/3] w-full rounded-lg overflow-hidden bg-white border border-[#E2E8E1]">
                      <img
                        src={topic.imagePath}
                        alt={topic.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      {isSelected && (
                        <span
                          aria-hidden="true"
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs"
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <p className="font-display font-bold text-xs sm:text-sm text-slate-900 leading-snug">
                      {topic.emoji} {topic.title}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden border border-[#E2E8E1] bg-emerald-50">
              <img
                src={selectedTopic.imagePath}
                alt={selectedTopic.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-4">
                <p className="text-white font-semibold text-base">{selectedTopic.subtitle}</p>
                <p className="text-emerald-100 text-xs mt-0.5">{selectedTopic.patternHint}</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3 pt-1">
            {session?.role === 'teacher' ? (
              <button
                type="button"
                onClick={onOpenTeacherView}
                className="w-full min-h-[60px] px-6 py-3.5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-display font-bold text-xl flex items-center justify-center gap-3 transition-colors focus-visible:outline-2 focus-visible:outline-emerald-700"
              >
                <ShieldCheck className="w-6 h-6" />
                <span>Open Teacher View</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={authBusy}
                onClick={handleStartClick}
                className="w-full min-h-[60px] px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-display font-bold text-xl flex items-center justify-center gap-3 transition-colors shadow-sm focus-visible:outline-2 focus-visible:outline-emerald-700"
              >
                <Play className="w-6 h-6 fill-current" />
                <span>Start Writing!</span>
              </button>
            )}

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onOpenStickers}
                className="min-h-[52px] px-4 py-2.5 rounded-xl bg-[#F8FAF7] hover:bg-amber-50 border border-[#E2E8E1] hover:border-amber-300 text-slate-900 font-semibold text-base flex items-center justify-center gap-2 transition-colors"
              >
                <Award className="w-5 h-5 text-amber-600" />
                <span>My Sticker Book</span>
              </button>
              <button
                type="button"
                onClick={onOpenRecords}
                className="min-h-[52px] px-4 py-2.5 rounded-xl bg-[#F8FAF7] hover:bg-sky-50 border border-[#E2E8E1] hover:border-sky-300 text-slate-900 font-semibold text-base flex items-center justify-center gap-2 transition-colors"
              >
                <BookOpen className="w-5 h-5 text-sky-700" />
                <span>My Records</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Teacher Sign-In Modal */}
      {showTeacherModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="teacher-login-title"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-[#E2E8E1] rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 id="teacher-login-title" className="font-display text-xl font-bold text-slate-900">
                Teacher Sign-In
              </h3>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => setShowTeacherModal(false)}
                className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-slate-100 flex items-center justify-center text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-600">
              {teacherPasscodeClaimed
                ? `Sign in with the authorized teacher email (${teacherEmailHint || 'instructor email'}) to view read-only student records.`
                : `First-run setup: enter the authorized teacher email (${teacherEmailHint}) and choose a passcode for Teacher View.`}
            </p>

            <form onSubmit={handleTeacherSubmit} className="space-y-3">
              <div>
                <label htmlFor="teacher-email" className="block text-xs font-semibold text-slate-700 mb-1">
                  Teacher Email
                </label>
                <input
                  id="teacher-email"
                  type="email"
                  required
                  value={teacherEmail}
                  onChange={(e) => setTeacherEmail(e.target.value)}
                  placeholder="teacher@school.edu"
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#E2E8E1] text-base focus:outline-2 focus:outline-emerald-600"
                />
              </div>

              <div>
                <label htmlFor="teacher-pass" className="block text-xs font-semibold text-slate-700 mb-1">
                  {teacherPasscodeClaimed ? 'Teacher Passcode' : 'Create Teacher Passcode (min 4 chars)'}
                </label>
                <input
                  id="teacher-pass"
                  type="password"
                  required
                  minLength={4}
                  value={teacherPasscode}
                  onChange={(e) => setTeacherPasscode(e.target.value)}
                  placeholder="••••••"
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#E2E8E1] text-base focus:outline-2 focus:outline-emerald-600"
                />
              </div>

              {authError && <p className="text-sm font-semibold text-rose-700">{authError}</p>}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full min-h-[50px] rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-semibold text-base transition-colors"
              >
                {teacherPasscodeClaimed ? 'Sign In to Teacher View' : 'Set Passcode & Sign In'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
