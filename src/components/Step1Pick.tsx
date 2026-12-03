import { Volume2, ShoppingBasket, Check, X } from 'lucide-react';
import { motion } from 'motion/react';
import { playTapSound, speakText } from '../utils/soundAndSpeech';
import type { TopicConfig, WordCard } from '../types/dino';

interface Step1PickProps {
  topic: TopicConfig;
  basketWords: string[];
  soundEnabled: boolean;
  onToggleWord: (word: string, rowKey?: string) => void;
}

export default function Step1Pick({
  topic,
  basketWords,
  soundEnabled,
  onToggleWord,
}: Step1PickProps) {
  const handleCardTap = (card: WordCard) => {
    playTapSound(soundEnabled);
    onToggleWord(card.word, card.rowKey);
  };

  const handleListenCard = (e: React.MouseEvent, word: string) => {
    e.stopPropagation();
    speakText(word, 'en-US', true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-700">Step 1 · Plan Ideas</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Pick picture words for &ldquo;{topic.title}&rdquo;
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Pick one card in each box for your Word Basket. Tap 🔊 to hear each word!
          </p>
        </div>
      </div>

      {/* Three Rows of Picture Word Cards (1 pick per section) */}
      <div className="space-y-5">
        {topic.rows.map((row, rowIdx) => {
          const pickedInRow = row.cards.find((c) => basketWords.includes(c.word));
          return (
            <section
              key={row.key}
              className="bg-white border border-[#E2E8E1] rounded-2xl p-4 sm:p-5 space-y-3"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-2.5">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    {rowIdx + 1}. {row.title}
                  </h2>
                  <span
                    className={`text-xs font-semibold ${
                      pickedInRow ? 'text-emerald-700' : 'text-slate-500'
                    }`}
                  >
                    {pickedInRow ? `Picked: ${pickedInRow.word} ✓` : 'Pick 1'}
                  </span>
                </div>
                <span className="text-xs font-medium text-slate-500">
                  {row.koreanTitle} · 1개 고르기
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {row.cards.map((card) => {
                  const picked = basketWords.includes(card.word);
                  return (
                    <motion.div
                      key={card.id}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => handleCardTap(card)}
                      role="button"
                      tabIndex={0}
                      aria-pressed={picked}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleCardTap(card);
                        }
                      }}
                      className={`relative cursor-pointer select-none rounded-2xl border p-3.5 flex flex-col items-center text-center gap-2 transition-colors min-h-[118px] focus-visible:outline-2 focus-visible:outline-emerald-600 ${
                        picked
                          ? 'bg-emerald-50 border-emerald-500 shadow-xs'
                          : 'bg-[#F8FAF7] border-[#E2E8E1] hover:bg-amber-50/60 hover:border-amber-300'
                      }`}
                    >
                      {/* Listen button inside card */}
                      <button
                        type="button"
                        onClick={(e) => handleListenCard(e, card.word)}
                        aria-label={`Listen to ${card.word}`}
                        className="absolute top-2 right-2 w-9 h-9 rounded-xl bg-white border border-[#E2E8E1] hover:bg-sky-50 hover:border-sky-300 flex items-center justify-center text-sky-700 transition-colors"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>

                      {picked && (
                        <span
                          aria-hidden="true"
                          className="absolute top-2 left-2 w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}

                      <span className="text-4xl leading-none mt-2" aria-hidden="true">
                        {card.emoji}
                      </span>
                      <div>
                        <p className="font-display font-bold text-lg text-slate-900 leading-tight">
                          {card.word}
                        </p>
                        <p className="text-xs text-slate-500">{card.korean}</p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Word Basket */}
      <section
        aria-label="Word Basket"
        className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 sm:p-5 space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <ShoppingBasket className="w-6 h-6 text-amber-800" />
            <h2 className="font-display text-lg font-bold text-amber-950">
              My Word Basket
            </h2>
          </div>
          <span className="font-mono tabular-nums text-sm font-semibold text-amber-900">
            {basketWords.length} of {topic.rows.length} words
          </span>
        </div>

        {basketWords.length === 0 ? (
          <p className="text-sm text-amber-900">
            Tap one picture card in each box above! They will land right here for Step 2.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {basketWords.map((word) => (
              <motion.button
                key={word}
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                type="button"
                onClick={() => onToggleWord(word)}
                className="min-h-[42px] px-3.5 py-1.5 rounded-xl bg-white border border-amber-300 text-slate-900 font-semibold text-base flex items-center gap-2 hover:bg-rose-50 hover:border-rose-300 transition-colors"
              >
                <span>{word}</span>
                <X className="w-4 h-4 text-slate-400" />
              </motion.button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
