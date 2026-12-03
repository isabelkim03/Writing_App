import { ASSETS } from '../data/topics';
import { STRANGE_SYMBOL_RE } from '../utils/privacyCheck';

interface StrangeMarkBannerProps {
  text: string;
}

export default function StrangeMarkBanner({ text }: StrangeMarkBannerProps) {
  const tokens = text.split(/([\\/#@$%^*~<>{}[\]|=+_`])/g);

  return (
    <div
      role="alert"
      className="bg-amber-50 border border-amber-300 rounded-2xl p-4 sm:p-5 space-y-3"
    >
      <div className="flex items-center gap-3.5">
        <img
          src={ASSETS.coachDino}
          alt="Coach Dino looking closely at a mark"
          referrerPolicy="no-referrer"
          className="w-12 h-12 rounded-xl object-cover border border-amber-300 bg-white shrink-0"
        />
        <div>
          <p className="font-display font-bold text-base sm:text-lg text-amber-950">
            Oops! I see a strange mark. Can you check it?
          </p>
          <p className="text-xs text-amber-900">
            이상한 기호가 보여요! 아래 노란 표시를 보고 지워 볼까요?
          </p>
        </div>
      </div>

      <div className="bg-white border border-amber-200 rounded-xl p-3.5 text-lg leading-relaxed text-slate-900 whitespace-pre-wrap break-words">
        {tokens.map((part, idx) => {
          const isStrange = part.length === 1 && new RegExp(STRANGE_SYMBOL_RE.source).test(part);
          if (isStrange) {
            return (
              <mark
                key={idx}
                className="bg-amber-300 text-rose-900 font-extrabold px-1.5 py-0.5 rounded border-2 border-rose-500 mx-0.5"
              >
                {part}
              </mark>
            );
          }
          return <span key={idx}>{part}</span>;
        })}
      </div>
    </div>
  );
}
