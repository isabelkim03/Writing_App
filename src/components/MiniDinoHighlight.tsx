import { useLayoutEffect, useRef, useState } from 'react';
import { ASSETS } from '../data/topics';

interface MiniDinoHighlightProps {
  text: string;
  targetPart?: string;
  targetSentence?: string;
  preferEnd?: boolean;
  blinkKey: string;
  stopBlinking: boolean;
  showThumbsUp: boolean;
  onTapHighlight?: () => void;
}

export default function MiniDinoHighlight({
  text,
  targetPart,
  targetSentence,
  preferEnd = false,
  blinkKey,
  stopBlinking,
  showThumbsUp,
  onTapHighlight,
}: MiniDinoHighlightProps) {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const bubbleRef = useRef<HTMLSpanElement | null>(null);
  const [bubbleShiftX, setBubbleShiftX] = useState(0);

  // Resolve exact substring to highlight: locate targetSentence first so single-letter targets (e.g. lowercase 'i') match the intended sentence
  const resolveMatch = (): { before: string; match: string; after: string } | null => {
    const lowerText = text.toLowerCase();
    const sent = targetSentence?.trim() || '';
    const part = targetPart?.trim() || '';

    if (sent && part) {
      const sentIdx = lowerText.indexOf(sent.toLowerCase());
      if (sentIdx !== -1) {
        const localIdx = preferEnd
          ? sent.toLowerCase().lastIndexOf(part.toLowerCase())
          : sent.toLowerCase().indexOf(part.toLowerCase());
        if (localIdx !== -1) {
          const globalIdx = sentIdx + localIdx;
          return {
            before: text.slice(0, globalIdx),
            match: text.slice(globalIdx, globalIdx + part.length),
            after: text.slice(globalIdx + part.length),
          };
        }
      }
    }

    const candidates = [part, sent].filter((c): c is string => Boolean(c && c.length > 0));
    for (const candidate of candidates) {
      const idx = lowerText.indexOf(candidate.toLowerCase());
      if (idx !== -1) {
        return {
          before: text.slice(0, idx),
          match: text.slice(idx, idx + candidate.length),
          after: text.slice(idx + candidate.length),
        };
      }
    }
    return null;
  };

  const parts = resolveMatch();

  // Keep the right-side "Look here!" bubble inside the writing box on narrow phone screens
  useLayoutEffect(() => {
    const adjustBubble = () => {
      const box = boxRef.current;
      const bubble = bubbleRef.current;
      if (!box || !bubble) {
        setBubbleShiftX(0);
        return;
      }
      const boxRect = box.getBoundingClientRect();
      const bubbleRect = bubble.getBoundingClientRect();
      // Undo current shift to measure natural right edge
      const naturalRight = bubbleRect.right - bubbleShiftX;
      const maxRight =
        typeof window !== 'undefined'
          ? Math.min(window.innerWidth - 8, boxRect.right - 6)
          : boxRect.right - 6;
      if (naturalRight > maxRight) {
        setBubbleShiftX(Math.round(maxRight - naturalRight));
      } else {
        setBubbleShiftX(0);
      }
    };

    adjustBubble();
    window.addEventListener('resize', adjustBubble);
    return () => window.removeEventListener('resize', adjustBubble);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, targetPart, targetSentence, blinkKey, showThumbsUp]);

  return (
    <div
      ref={boxRef}
      className="pt-[72px] pb-5 px-4 sm:px-5 rounded-2xl bg-[#F8FAF7] border border-[#E2E8E1] text-left flex flex-col items-start justify-start"
    >
      {parts ? (
        <p className="w-full text-xl sm:text-2xl leading-[2.3] text-slate-900 whitespace-pre-wrap break-words text-left">
          {parts.before}
          <span className="relative inline-block max-w-full align-baseline">
            {/* Mini Dino + Look here! bubble + 👇 arrow inside the relative inline-block span */}
            <span
              aria-hidden="true"
              className="pointer-events-none select-none absolute bottom-full left-1/2 -translate-x-1/2 flex flex-col items-center z-10"
            >
              {/* Top row: [Dino] centered above word, [Look here!] bubble to the right at same height */}
              <span
                className={`relative flex items-center justify-center ${
                  showThumbsUp ? '' : 'mini-dino-bounce'
                }`}
              >
                <img
                  src={ASSETS.coachDino}
                  alt="Mini Coach Dino"
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full object-cover border-2 border-emerald-600 bg-amber-50 shadow-xs"
                />
                <span
                  ref={bubbleRef}
                  style={
                    bubbleShiftX !== 0
                      ? { transform: `translate(${bubbleShiftX}px, -50%)` }
                      : undefined
                  }
                  className="absolute left-full ml-1.5 top-1/2 -translate-y-1/2 px-2.5 py-0.5 rounded-xl bg-white border border-amber-300 shadow-xs text-[11px] sm:text-xs font-bold text-slate-900 whitespace-nowrap"
                >
                  {showThumbsUp ? '👍 Great!' : 'Look here!'}
                </span>
              </span>

              {/* Arrow 👇 directly between Mini Dino and the highlighted word */}
              <span className="text-lg leading-none -mt-0.5">👇</span>
            </span>

            <mark
              key={blinkKey}
              onClick={onTapHighlight}
              role={onTapHighlight ? 'button' : undefined}
              tabIndex={onTapHighlight ? 0 : undefined}
              onKeyDown={
                onTapHighlight
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onTapHighlight();
                      }
                    }
                  : undefined
              }
              className={`text-slate-950 px-1.5 py-0.5 rounded-lg border-2 border-amber-400 font-semibold transition-colors ${
                stopBlinking ? 'glow-steady' : 'glow-blink-3'
              } ${onTapHighlight ? 'cursor-pointer hover:border-emerald-600' : ''}`}
            >
              {parts.match}
            </mark>
          </span>
          {parts.after}
        </p>
      ) : (
        <p className="text-xl sm:text-2xl leading-[2.3] text-slate-900 whitespace-pre-wrap break-words text-left">
          {text}
        </p>
      )}
    </div>
  );
}
