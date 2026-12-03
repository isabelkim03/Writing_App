import { motion } from 'motion/react';
import type { StickerCode } from '../types/dino';
import type { TopicBadgeInfo } from '../utils/targetSentences';

interface CuteDinoStickerArtProps {
  code?: StickerCode;
  emojiFallback?: string;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Cute baby dinosaur illustration doing each sticker's exact action.
 * Clean rounded shapes matching Coach Dino (emerald green + yellow scarf).
 */
export function CuteDinoStickerArt({
  code = 'finished',
  emojiFallback = '🦕',
  size = 'md',
}: CuteDinoStickerArtProps) {
  const dim =
    size === 'lg' ? 'w-20 h-20' : size === 'sm' ? 'w-14 h-14' : 'w-16 h-16';

  const actionOverlay = () => {
    switch (code) {
      case 'finished':
        return (
          <g transform="translate(46, 36)">
            <rect x="0" y="2" width="14" height="5" rx="2" fill="#FBBF24" stroke="#92400E" strokeWidth="1.5" transform="rotate(-28)" />
            <polygon points="12,1 16,3.5 12,6" fill="#FDE68A" stroke="#92400E" strokeWidth="1" transform="rotate(-28)" />
          </g>
        );
      case 'found_myself':
        return (
          <g transform="translate(45, 22)">
            <circle cx="8" cy="8" r="7" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" />
            <line x1="13" y1="13" x2="18" y2="18" stroke="#0369A1" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'didnt_give_up':
        return (
          <g transform="translate(46, 24)">
            <circle cx="9" cy="9" r="9" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
            <text x="9" y="13" textAnchor="middle" fontSize="11">💪</text>
          </g>
        );
      case 'can_animal_i_like_my':
        return (
          <g transform="translate(45, 24)">
            <path
              d="M9 15 C9 15 2 10.5 2 6 A3.8 3.8 0 0 1 9 4.5 A3.8 3.8 0 0 1 16 6 C16 10.5 9 15 9 15 Z"
              fill="#F43F5E"
              stroke="#9F1239"
              strokeWidth="1.4"
            />
          </g>
        );
      case 'can_animal_it_is':
      case 'can_food_it_is':
      case 'can_toy_it_is':
        return (
          <g transform="translate(45, 22)">
            <polygon
              points="9,1 11.4,6 17,6.8 13,10.6 14,16 9,13.4 4,16 5,10.6 1,6.8 6.6,6"
              fill="#FACC15"
              stroke="#B45309"
              strokeWidth="1.4"
            />
          </g>
        );
      case 'can_animal_it_can':
        return (
          <g transform="translate(45, 24)">
            <circle cx="9" cy="9" r="9" fill="#DCFCE7" stroke="#15803D" strokeWidth="1.5" />
            <text x="9" y="13" textAnchor="middle" fontSize="11">🏃</text>
          </g>
        );
      case 'can_food_i_like':
        return (
          <g transform="translate(45, 24)">
            <circle cx="9" cy="9" r="9" fill="#FFE4E6" stroke="#E11D48" strokeWidth="1.5" />
            <text x="9" y="13" textAnchor="middle" fontSize="11">🍓</text>
          </g>
        );
      case 'can_food_i_eat_with':
        return (
          <g transform="translate(45, 24)">
            <circle cx="9" cy="9" r="9" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
            <text x="9" y="13" textAnchor="middle" fontSize="11">🍽️</text>
          </g>
        );
      case 'can_toy_i_have_a':
        return (
          <g transform="translate(45, 24)">
            <circle cx="9" cy="9" r="9" fill="#FFEDD5" stroke="#EA580C" strokeWidth="1.5" />
            <text x="9" y="13" textAnchor="middle" fontSize="11">🧸</text>
          </g>
        );
      case 'can_toy_i_play_with_it':
        return (
          <g transform="translate(45, 24)">
            <circle cx="9" cy="9" r="9" fill="#E0E7FF" stroke="#4F46E5" strokeWidth="1.5" />
            <text x="9" y="13" textAnchor="middle" fontSize="11">🎮</text>
          </g>
        );
      case 'writing_grew':
        return (
          <g transform="translate(44, 24)">
            <rect x="2" y="11" width="4" height="6" rx="1" fill="#34D399" />
            <rect x="8" y="7" width="4" height="10" rx="1" fill="#10B981" />
            <rect x="14" y="2" width="4" height="15" rx="1" fill="#059669" />
          </g>
        );
      case 'mixup_order':
        return (
          <g transform="translate(45, 24)">
            <circle cx="9" cy="9" r="9" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.5" />
            <text x="9" y="13" textAnchor="middle" fontSize="11">🔀</text>
          </g>
        );
      case 'unscramble_first_try':
        return (
          <g transform="translate(45, 24)">
            <circle cx="9" cy="9" r="9" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
            <text x="9" y="13" textAnchor="middle" fontSize="11">🌀</text>
          </g>
        );
      default:
        return (
          <text x="52" y="34" fontSize="14">
            {emojiFallback}
          </text>
        );
    }
  };

  return (
    <div className={`${dim} mx-auto flex items-center justify-center`}>
      <svg viewBox="0 0 68 64" className="w-full h-full drop-shadow-xs" aria-hidden="true">
        {/* Soft sticker backdrop */}
        <circle cx="32" cy="34" r="27" fill="#ECFDF5" stroke="#A7F3D0" strokeWidth="2" />
        {/* Cute dino tail */}
        <path d="M14 42 Q6 40 8 33 Q14 35 18 39 Z" fill="#10B981" />
        {/* Dino back spikes */}
        <circle cx="19" cy="24" r="3" fill="#34D399" />
        <circle cx="16" cy="31" r="2.8" fill="#34D399" />
        {/* Dino body */}
        <ellipse cx="30" cy="40" rx="13" ry="13" fill="#10B981" />
        {/* Belly */}
        <ellipse cx="32" cy="42" rx="8" ry="9" fill="#D1FAE5" />
        {/* Dino head */}
        <circle cx="32" cy="22" r="12" fill="#10B981" />
        {/* Rosy cheek */}
        <circle cx="37" cy="24" r="2.3" fill="#FDA4AF" />
        {/* Eye */}
        <circle cx="35" cy="19" r="2.3" fill="#0F172A" />
        <circle cx="35.8" cy="18.2" r="0.8" fill="#FFFFFF" />
        {/* Smile */}
        <path d="M35 25 Q38 27 41 25" fill="none" stroke="#064E3B" strokeWidth="1.8" strokeLinecap="round" />
        {/* Yellow scarf */}
        <path d="M22 30 Q32 34 42 30 L40 34 Q32 37 24 34 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="1" />
        {/* Cute feet */}
        <ellipse cx="25" cy="52" rx="4.5" ry="2.8" fill="#059669" />
        <ellipse cx="36" cy="52" rx="4.5" ry="2.8" fill="#059669" />
        {/* Action prop */}
        {actionOverlay()}
      </svg>
    </div>
  );
}

export function TopicWriterBadgeCard({
  badge,
  isNew = false,
}: {
  badge: TopicBadgeInfo;
  isNew?: boolean;
}) {
  return (
    <motion.div
      initial={{ scale: 0.85, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 16 }}
      className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-center gap-4 text-center sm:text-left shadow-xs"
    >
      <motion.div
        animate={{ y: [0, -5, 0], rotate: [-4, 4, -4] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        className="w-16 h-16 rounded-2xl bg-white border-2 border-amber-300 flex items-center justify-center text-4xl shrink-0 shadow-xs"
      >
        {badge.emoji}
      </motion.div>
      <div className="space-y-1">
        <p className="text-xs font-bold text-amber-800 uppercase tracking-wide">
          {isNew ? '🎉 New Badge Unlocked!' : '✨ Mastered All 3 Target Sentences!'}
        </p>
        <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
          {badge.emoji} {badge.badgeName} 🏅
        </h3>
        <p className="text-sm font-medium text-slate-700">
          You collected {badge.summaryLine}! {badge.koreanTitle}
        </p>
      </div>
    </motion.div>
  );
}
