import { useMemo, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { playStickerCelebrationSound, playTapSound, speakText } from '../utils/soundAndSpeech';

interface FixTheMessProps {
  originalText: string;
  soundEnabled: boolean;
  /** Called once, on the first Check: true if everything was fixed on that first try. */
  onFirstCheck?: (solvedFirstTry: boolean) => void;
}

function splitSentences(text: string): string[] {
  return text
    .trim()
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function normalize(text: string): string {
  return text.trim().replace(/\s+/g, ' ');
}

// Small seeded random so the messy version stays the same while the child works on it.
function seededRandom(seedText: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    h ^= seedText.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function messUpWord(word: string, rand: () => number): string {
  const lower = word.toLowerCase();
  const pick = rand();
  if (pick < 0.35) return lower;
  if (pick < 0.65) return lower.charAt(0).toUpperCase() + lower.slice(1);
  // One capital letter in a strange place, e.g. "piZza"
  const pos = 1 + Math.floor(rand() * Math.max(lower.length - 1, 1));
  return lower.slice(0, pos) + lower.charAt(pos).toUpperCase() + lower.slice(pos + 1);
}

// Shuffle the words inside each sentence and mix up capital letters (periods stay in place).
function makeMessy(text: string): string {
  const rand = seededRandom(text);
  const messySentences = splitSentences(text).map((sentence) => {
    const endMark = (sentence.match(/[.!?]+$/) || ['.'])[0];
    const words = sentence.replace(/[.!?]+$/, '').split(/\s+/).filter(Boolean);
    const shuffled = [...words];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    if (shuffled.length > 1 && shuffled.join(' ') === words.join(' ')) {
      shuffled.push(shuffled.shift() as string);
    }
    const messed = shuffled.map((w) => messUpWord(w, rand));
    // Keep the period at the end of each sentence so only order and capitals change
    return `${messed.join(' ')}${endMark}`;
  });
  const result = messySentences.join(' ');
  return result === normalize(text) ? result.toLowerCase() : result;
}

export default function FixTheMess({ originalText, soundEnabled, onFirstCheck }: FixTheMessProps) {
  const messy = useMemo(() => makeMessy(originalText), [originalText]);
  const [attempt, setAttempt] = useState('');
  const [checkedOk, setCheckedOk] = useState<boolean[] | null>(null);
  const [solved, setSolved] = useState(false);
  const [checkCount, setCheckCount] = useState(0);

  const targetSentences = useMemo(() => splitSentences(originalText).map(normalize), [originalText]);

  const handleCheck = () => {
    const tried = splitSentences(attempt).map(normalize);
    const results = targetSentences.map((t, i) => tried[i] === t);
    const allOk = results.every(Boolean) && tried.length === targetSentences.length;
    setCheckedOk(results);
    if (checkCount === 0) onFirstCheck?.(allOk);
    setCheckCount((n) => n + 1);
    if (allOk) {
      setSolved(true);
      playStickerCelebrationSound(soundEnabled);
    } else {
      playTapSound(soundEnabled);
    }
  };

  const firstMissIndex = checkedOk ? checkedOk.findIndex((ok) => !ok) : -1;

  return (
    <div className="space-y-3 pt-1">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-0.5">
          <p className="font-display font-bold text-base text-slate-900">Fix Dino&apos;s mixed-up sentences!</p>
          <p className="text-sm text-slate-500">단어 순서와 대문자를 고쳐 봐요</p>
        </div>
        <button
          type="button"
          onClick={() => speakText(originalText, 'en-US', true, 0.8)}
          aria-label="Listen to my sentences"
          title="Listen to my sentences"
          className="shrink-0 min-h-[40px] px-3 rounded-xl bg-white hover:bg-sky-50 border border-[#E2E8E1] text-sky-900 font-semibold text-sm flex items-center gap-1.5"
        >
          <Volume2 className="w-4 h-4" />
          <span>Listen</span>
        </button>
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold text-amber-900">🌀 Mixed-up sentences</p>
          <span className="text-xs font-semibold text-amber-800 bg-amber-100 rounded-full px-2.5 py-0.5">⭐ 한 번에 고치면 보너스 스티커</span>
        </div>
        <p className="text-lg leading-relaxed text-slate-800 bg-amber-50 border-2 border-amber-300 rounded-xl px-4 py-3 font-medium">
          {messy}
        </p>
      </div>

      <p className="text-xs font-bold text-emerald-900">✏️ Write the fixed sentences here</p>
      <textarea
        placeholder="Write here! (여기에 고쳐서 써 봐요!)"
        value={attempt}
        onChange={(e) => {
          setAttempt(e.target.value);
          setCheckedOk(null);
        }}
        disabled={solved}
        rows={3}
        aria-label="Fix the mixed-up sentences"
        className={`w-full px-4 py-3 rounded-xl border-2 text-lg leading-relaxed focus:outline-2 focus:outline-emerald-600 ${
          solved ? 'bg-emerald-50 border-emerald-400 text-slate-900' : 'bg-white border-emerald-200'
        }`}
      />

      {solved ? (
        <p className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 font-display font-bold text-base text-emerald-900">
          🎉 You fixed it! Your sentences are back! (다 고쳤어요!)
          {checkCount === 1 && (
            <span className="block text-sm text-emerald-800 mt-1">
              🌀 In one try! You get a bonus sticker when you save! (한 번에 성공! 저장하면 보너스 스티커!)
            </span>
          )}
        </p>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleCheck}
            className="min-h-[46px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-base"
          >
            Check ✓
          </button>
          <button
            type="button"
            onClick={() => {
              setAttempt('');
              setCheckedOk(null);
            }}
            className="min-h-[46px] px-4 py-2 rounded-xl bg-white border border-[#E2E8E1] text-slate-700 font-semibold text-sm"
          >
            Clear
          </button>
          {checkedOk && (
            <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
              {checkedOk.map((ok, i) => (
                <span
                  key={i}
                  className={`px-2.5 py-1 rounded-lg border ${
                    ok ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-amber-50 border-amber-400 text-amber-950'
                  }`}
                >
                  {['①', '②', '③', '④', '⑤'][i] ?? i + 1} {ok ? '✓' : '🔍'}
                </span>
              ))}
              {firstMissIndex >= 0 && (
                <span className="text-amber-950">
                  Look at sentence {firstMissIndex + 1}! Big letter? Word order? 🦕
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
