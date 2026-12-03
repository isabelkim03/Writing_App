import { useMemo, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { playStickerCelebrationSound, playTapSound, speakText } from '../utils/soundAndSpeech';
import type { TopicConfig, WordCard } from '../types/dino';

interface FinishPracticeProps {
  topic: TopicConfig;
  finalText: string;
  soundEnabled: boolean;
}

const NUMBER_BADGES = ['①', '②', '③'];

function buildSentence(prefix: string, word: string, suffix: string): string {
  return [prefix, word, suffix]
    .map((part) => (part || '').trim())
    .filter(Boolean)
    .join(' ')
    .replace(/\s+([.!?,])/g, '$1');
}

// Step 4 practice: re-use the three target frames with new picture words,
// then write freely in "My own sentences".
export default function FinishPractice({ topic, finalText, soundEnabled }: FinishPracticeProps) {
  const [picked, setPicked] = useState<Array<string | null>>(() => topic.level1Frames.map(() => null));
  const [ownText, setOwnText] = useState('');
  const [cheered, setCheered] = useState(false);

  // Offer the topic's word cards for each frame, leaving out words the child already wrote.
  const optionsByFrame = useMemo(() => {
    const used = finalText.toLowerCase();
    return topic.level1Frames.map((frame) => {
      const row = topic.rows.find((r) => r.key === frame.suggestedRow);
      const cards = row?.cards ?? [];
      const fresh = cards.filter((c) => !new RegExp(`\\b${c.word.toLowerCase()}\\b`).test(used));
      return (fresh.length > 0 ? fresh : cards) as WordCard[];
    });
  }, [topic, finalText]);

  const allFilled = picked.every(Boolean);

  const handlePick = (frameIdx: number, card: WordCard) => {
    const next = picked.map((w, i) => (i === frameIdx ? card.word : w));
    setPicked(next);
    const frame = topic.level1Frames[frameIdx];
    speakText(buildSentence(frame.prefix, card.word, frame.suffix), 'en-US', soundEnabled, 0.8);
    if (next.every(Boolean) && !cheered) {
      setCheered(true);
      playStickerCelebrationSound(soundEnabled);
    } else {
      playTapSound(soundEnabled);
    }
  };

  return (
    <>
      <section className="bg-white border border-[#E2E8E1] rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div>
          <h2 className="font-display font-bold text-lg text-slate-900">🆕 Try new words!</h2>
          <p className="text-sm text-slate-600">
            Tap a new word for each sentence. (새 단어를 골라 문장을 만들어 봐요!)
          </p>
        </div>

        <div className="space-y-3">
          {topic.level1Frames.map((frame, idx) => {
            const word = picked[idx];
            const sentence = buildSentence(frame.prefix, word ?? '', frame.suffix);
            return (
              <div
                key={idx}
                className={`grid grid-cols-1 lg:grid-cols-12 gap-3 items-center p-3.5 rounded-2xl border ${
                  word ? 'bg-emerald-50/60 border-emerald-300' : 'bg-[#F8FAF7] border-[#E2E8E1]'
                }`}
              >
                <div className="lg:col-span-5 flex flex-wrap items-center gap-2">
                  <span className="font-display font-bold text-emerald-800 text-lg">{NUMBER_BADGES[idx]}</span>
                  <span className="text-lg font-semibold text-slate-900">{frame.prefix}</span>
                  <span
                    className={`min-h-[44px] min-w-[7rem] px-3 inline-flex items-center justify-center rounded-xl border-2 text-base font-bold ${
                      word ? 'bg-white border-emerald-400 text-slate-950' : 'bg-white border-dashed border-slate-300 text-slate-400'
                    }`}
                  >
                    {word ?? '___'}
                  </span>
                  <span className="text-lg font-semibold text-slate-900">{frame.suffix}</span>
                  <button
                    type="button"
                    onClick={() => speakText(sentence, 'en-US', true, 0.8)}
                    aria-label={`Listen to new sentence ${idx + 1}`}
                    title="Listen"
                    className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full bg-white border border-[#E2E8E1] hover:bg-emerald-50 text-xl leading-none"
                  >
                    🔊
                  </button>
                </div>

                <div className="lg:col-span-7 flex flex-wrap gap-2">
                  {optionsByFrame[idx].map((card) => {
                    const selected = word === card.word;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => handlePick(idx, card)}
                        className={`min-h-[44px] px-3 py-1.5 rounded-xl border text-sm font-semibold flex items-center gap-1.5 transition-colors ${
                          selected
                            ? 'bg-emerald-700 border-emerald-700 text-white'
                            : 'bg-white border-[#E2E8E1] text-slate-800 hover:bg-emerald-50'
                        }`}
                      >
                        <span aria-hidden="true">{card.emoji}</span>
                        <span>{card.word}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {allFilled && (
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-amber-50 border border-amber-300">
            <p className="font-display font-bold text-base text-amber-950">
              🎉 Yay! You made new sentences! (새 문장을 만들었어요!)
            </p>
            <button
              type="button"
              onClick={() =>
                speakText(
                  topic.level1Frames
                    .map((f, i) => buildSentence(f.prefix, picked[i] ?? '', f.suffix))
                    .join(' '),
                  'en-US',
                  true,
                  0.8
                )
              }
              className="min-h-[42px] px-4 py-2 rounded-xl bg-white border border-amber-300 text-amber-950 font-semibold text-sm flex items-center gap-1.5"
            >
              <Volume2 className="w-4 h-4" />
              <span>Listen to all</span>
            </button>
          </div>
        )}
      </section>

      <section className="bg-white border border-[#E2E8E1] rounded-2xl p-4 sm:p-5 space-y-3">
        <div>
          <h2 className="font-display font-bold text-lg text-slate-900">✏️ My own sentences</h2>
          <p className="text-sm text-slate-600">
            Write your own sentences with the patterns: {topic.patternHint}
          </p>
        </div>
        <textarea
          value={ownText}
          onChange={(e) => setOwnText(e.target.value)}
          rows={4}
          maxLength={400}
          placeholder="Write here! (여기에 자유롭게 써 봐요!)"
          aria-label="My own sentences"
          className="w-full px-4 py-3 rounded-xl border-2 border-emerald-200 bg-[#F8FAF7] text-lg leading-relaxed focus:bg-white focus:outline-2 focus:outline-emerald-600"
        />
        {ownText.trim() && (
          <button
            type="button"
            onClick={() => speakText(ownText, 'en-US', true, 0.8)}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-300 text-sky-900 font-semibold text-sm flex items-center gap-1.5"
          >
            <Volume2 className="w-4 h-4" />
            <span>Listen to my sentences</span>
          </button>
        )}
      </section>
    </>
  );
}
