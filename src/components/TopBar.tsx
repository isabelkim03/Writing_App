import { Home, Volume2, VolumeX, Award, BookOpen, ShieldCheck } from 'lucide-react';
import { LEVEL_INFO } from '../data/topics';
import type { AppView, DinoLevel, UserSession, WizardStep } from '../types/dino';

interface TopBarProps {
  view: AppView;
  step: WizardStep;
  level: DinoLevel;
  soundEnabled: boolean;
  session: UserSession | null;
  onToggleSound: () => void;
  onNavigate: (view: AppView) => void;
}

const STEPS: { num: WizardStep; label: string }[] = [
  { num: 1, label: 'Pick' },
  { num: 2, label: 'Write' },
  { num: 3, label: 'Mix-Up Game' },
  { num: 4, label: 'Finish' },
];

export default function TopBar({
  view,
  step,
  level,
  soundEnabled,
  session,
  onToggleSound,
  onNavigate,
}: TopBarProps) {
  const levelMeta = LEVEL_INFO[level];
  const isTeacher = session?.role === 'teacher';

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E2E8E1]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Left: Home button & Brand */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('start')}
            aria-label="Go Home"
            className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-[#E2E8E1] bg-[#F8FAF7] hover:bg-emerald-50 hover:border-emerald-300 text-slate-800 flex items-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-emerald-600"
          >
            <Home className="w-5 h-5 text-emerald-700" />
            <span className="font-display font-bold text-base tracking-tight text-slate-900 whitespace-nowrap">
              Dino Write!
            </span>
          </button>
        </div>

        {/* Center: Either Dino Footprint Step Bar (in wizard) or clean Nav Links */}
        {view === 'wizard' ? (
          <nav
            aria-label="Writing steps"
            className="flex items-center gap-1.5 sm:gap-2.5 overflow-x-auto py-1"
          >
            {STEPS.map((item) => {
              const isCurrent = item.num === step;
              const isPast = item.num < step;
              return (
                <div
                  key={item.num}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-xl border text-sm font-semibold whitespace-nowrap shrink-0 transition-all ${
                    isCurrent
                      ? 'bg-amber-100 border-amber-400 text-amber-950 step-glow'
                      : isPast
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-slate-50 border-slate-200 text-slate-500'
                  }`}
                >
                  <span aria-hidden="true">🐾</span>
                  <span className="font-mono tabular-nums">{item.num}</span>
                  <span className="hidden md:inline">{item.label}</span>
                </div>
              );
            })}
          </nav>
        ) : (
          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate('start')}
              className={`text-sm font-semibold whitespace-nowrap shrink-0 pb-0.5 border-b-2 transition-colors ${
                view === 'start'
                  ? 'border-emerald-700 text-emerald-800'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate('stickers')}
              className={`flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap shrink-0 pb-0.5 border-b-2 transition-colors ${
                view === 'stickers'
                  ? 'border-emerald-700 text-emerald-800'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Award className="w-4 h-4" />
              Sticker Book
            </button>
            <button
              type="button"
              onClick={() => onNavigate('records')}
              className={`flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap shrink-0 pb-0.5 border-b-2 transition-colors ${
                view === 'records'
                  ? 'border-emerald-700 text-emerald-800'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              My Records
            </button>
            {isTeacher && (
              <button
                type="button"
                onClick={() => onNavigate('teacher')}
                className={`flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap shrink-0 pb-0.5 border-b-2 transition-colors ${
                  view === 'teacher'
                    ? 'border-emerald-700 text-emerald-800'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                Teacher View
              </button>
            )}
          </nav>
        )}

        {/* Right: Level display + Sound toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          {!isTeacher && (
            <div
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F8FAF7] border border-[#E2E8E1] text-sm font-semibold text-slate-800 whitespace-nowrap"
              title={`${levelMeta.label}: ${levelMeta.name}`}
            >
              <span aria-hidden="true">{levelMeta.emoji}</span>
              <span>{levelMeta.label}</span>
              <span className="text-slate-400">·</span>
              <span className="text-emerald-800">{levelMeta.name}</span>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
            aria-pressed={soundEnabled}
            className={`min-h-[44px] px-3.5 rounded-xl border font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-600 ${
              soundEnabled
                ? 'bg-sky-50 border-sky-200 text-sky-900 hover:bg-sky-100'
                : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Muted'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
