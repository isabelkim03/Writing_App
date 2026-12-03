import { ArrowLeft, Award, Check, Sparkles } from 'lucide-react';
import { ASSETS } from '../data/topics';
import { STICKER_CATALOG, TOPIC_BADGE_MAP } from '../utils/targetSentences';
import { CuteDinoStickerArt, TopicWriterBadgeCard } from './CuteDinoStickerArt';
import type { StickerCode, StudentProfile, TopicId, UserSession } from '../types/dino';

interface StickerBookViewProps {
  session: UserSession | null;
  profile: StudentProfile | null;
  onBackHome: () => void;
  onStartWriting: () => void;
}

const TOPIC_ORDER: TopicId[] = ['favorite-animal', 'favorite-food', 'favorite-toy'];

export default function StickerBookView({
  session,
  profile,
  onBackHome,
  onStartWriting,
}: StickerBookViewProps) {
  const stickers = profile?.stickers ?? [];
  const dinoFriends = profile?.dinoFriends ?? [];
  const towardNextEgg = stickers.length % 5;
  const remaining = 5 - towardNextEgg;

  const collectedCodes = new Set(
    stickers.map((s) => s.code).filter((c): c is StickerCode => Boolean(c))
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-amber-700">Effort &amp; Trying Rewards</p>
          <h1 className="font-display text-3xl font-bold text-slate-900">
            {session ? `${session.name}'s Sticker Book` : 'My Sticker Book'}
          </h1>
          <p className="text-sm font-semibold text-slate-500">내 스티커북</p>
          <p className="text-sm text-slate-600 mt-1">
            Every finished writing earns Dino stickers! Collect 5 stickers to hatch a Dino Friend.
          </p>
          <p className="text-sm text-slate-500">
            글을 끝낼 때마다 공룡 스티커를 받아요! 스티커 5개를 모으면 공룡 친구가 태어나요.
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

      {/* 3 Topic Writer Badges (🐶 Animal Writer / 🍓 Food Writer / 🧸 Toy Writer 🏅) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              🏅 Topic Writer Badges
            </h2>
            <p className="text-sm font-semibold text-slate-500">주제 작가 배지</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-600">
              Collect all three &ldquo;I Can Write&rdquo; stickers in a topic to earn its badge!
            </p>
            <p className="text-xs text-slate-500">
              한 주제의 &lsquo;I Can Write&rsquo; 스티커 3개를 모두 모으면 배지를 받아요!
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {TOPIC_ORDER.map((topicId) => {
            const badge = TOPIC_BADGE_MAP[topicId];
            const unlockedCount = badge.stickerCodes.filter((c) => collectedCodes.has(c)).length;
            const hasBadge = unlockedCount === 3;

            if (hasBadge) {
              return <TopicWriterBadgeCard key={topicId} badge={badge} />;
            }

            return (
              <div
                key={topicId}
                className="bg-white border border-[#E2E8E1] rounded-2xl p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display font-bold text-base text-slate-900">
                    {badge.emoji} {badge.badgeName} 🏅
                  </p>
                  <span className="font-mono tabular-nums text-xs font-bold text-emerald-800">
                    {unlockedCount} / 3
                  </span>
                </div>

                <div className="space-y-2">
                  {badge.stickerCodes.map((code) => {
                    const def = STICKER_CATALOG[code];
                    const unlocked = collectedCodes.has(code);
                    return (
                      <div
                        key={code}
                        className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border ${
                          unlocked
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                            : 'bg-[#F8FAF7] border-dashed border-slate-300 text-slate-500'
                        }`}
                      >
                        <span className="font-display font-bold text-xs sm:text-sm truncate">
                          {def.emoji} {def.title}
                        </span>
                        {unlocked && (
                          <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Dino Egg Hatching Progress */}
      <section className="bg-white border border-[#E2E8E1] rounded-2xl p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-3 flex justify-center">
          <div className="w-32 h-32 rounded-2xl overflow-hidden bg-emerald-50 border border-[#E2E8E1]">
            <img
              src={ASSETS.dinoEgg}
              alt="Speckled dinosaur egg ready to hatch after 5 stickers"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
        <div className="md:col-span-9 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Next Dino Egg Hatching
              </h2>
              <p className="text-sm font-semibold text-slate-500">다음 공룡 알 부화</p>
            </div>
            <span className="font-mono tabular-nums text-sm font-bold text-emerald-800">
              {towardNextEgg} / 5 stickers
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2.5">
            {[0, 1, 2, 3, 4].map((slot) => {
              const filled = slot < towardNextEgg;
              return (
                <div
                  key={slot}
                  className={`h-14 rounded-xl border flex items-center justify-center text-2xl transition-colors ${
                    filled
                      ? 'bg-amber-100 border-amber-400'
                      : 'bg-[#F8FAF7] border-dashed border-slate-300 text-slate-300'
                  }`}
                >
                  {filled ? '⭐' : '○'}
                </div>
              );
            })}
          </div>

          <p className="text-sm text-slate-600">
            {remaining === 5
              ? 'Finish a writing to add your next star toward a new Dino Friend!'
              : `${remaining} more ${remaining === 1 ? 'sticker' : 'stickers'} until a new Dino Friend hatches!`}
          </p>
          <p className="text-sm text-slate-500">
            {remaining === 5
              ? '글을 하나 끝내면 새 공룡 친구를 위한 별이 하나 생겨요!'
              : `스티커 ${remaining}개만 더 모으면 새 공룡 친구가 태어나요!`}
          </p>
        </div>
      </section>

      {/* Hatched Dino Friends */}
      <section className="bg-white border border-[#E2E8E1] rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-700" />
              <span>My Hatched Dino Friends</span>
            </h2>
            <p className="text-sm font-semibold text-slate-500">태어난 내 공룡 친구들</p>
          </div>
          <span className="font-mono tabular-nums text-sm font-semibold text-slate-500">
            {dinoFriends.length} hatched
          </span>
        </div>

        {dinoFriends.length === 0 ? (
          <p className="text-sm text-slate-600 bg-[#F8FAF7] border border-[#E2E8E1] rounded-xl p-4">
            No hatched dino friends yet. Collect 5 stickers to hatch your first egg!
            <span className="block text-slate-500 mt-1">
              아직 태어난 공룡 친구가 없어요. 스티커 5개를 모아 첫 알을 부화시켜요!
            </span>
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {dinoFriends.map((friend) => (
              <div
                key={friend.id}
                className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 text-center space-y-1.5"
              >
                <span className="text-5xl block" aria-hidden="true">
                  {friend.emoji}
                </span>
                <p className="font-display font-bold text-lg text-slate-900">{friend.name}</p>
                <p className="text-xs text-slate-600">{friend.note}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Collected Stickers */}
      <section className="bg-white border border-[#E2E8E1] rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-600" />
              <span>All My Stickers</span>
            </h2>
            <p className="text-sm font-semibold text-slate-500">내가 모은 스티커</p>
          </div>
          <span className="font-mono tabular-nums text-sm font-semibold text-slate-500">
            {stickers.length} collected
          </span>
        </div>

        {stickers.length === 0 ? (
          <div className="bg-[#F8FAF7] border border-[#E2E8E1] rounded-xl p-6 text-center space-y-3">
            <p className="text-base font-medium text-slate-700">
              Your sticker book is ready for your first sticker!
            </p>
            <p className="text-sm text-slate-500">첫 스티커를 기다리고 있어요!</p>
            <button
              type="button"
              onClick={onStartWriting}
              className="min-h-[48px] px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-base"
            >
              Start Writing Now
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {stickers.map((stk) => {
              const def = stk.code ? STICKER_CATALOG[stk.code] : undefined;
              const msgEn = stk.messageEn || def?.messageEn || '';
              const msgKo = stk.messageKo || def?.messageKo || '';
              return (
                <div
                  key={stk.id}
                  className="rounded-2xl border border-amber-200 bg-[#F8FAF7] p-4 text-center space-y-2 flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <CuteDinoStickerArt code={stk.code} emojiFallback={stk.emoji} size="md" />
                    <p className="font-display font-bold text-base text-slate-900">
                      {stk.emoji} {stk.title}
                    </p>
                    <p className="text-[11px] font-medium text-slate-500">{stk.topicTitle}</p>
                    {msgEn && (
                      <p className="text-xs font-semibold text-emerald-800">{msgEn}</p>
                    )}
                    {msgKo && <p className="text-xs text-slate-600">{msgKo}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Dino Sticker Collection Guide */}
      <section className="bg-white border border-[#E2E8E1] rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Dino Stickers You Can Earn
          </h2>
          <p className="text-sm font-semibold text-slate-500">받을 수 있는 공룡 스티커</p>
          <p className="text-xs text-slate-600">
            Every writing gives you 2 surprise stickers. Fix the mixed-up sentences in one try for a bonus sticker!
          </p>
          <p className="text-xs text-slate-500">
            글을 끝낼 때마다 깜짝 스티커 2개를 받아요. 섞인 문장을 한 번에 고치면 보너스 스티커를 하나 더 받아요!
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {Object.values(STICKER_CATALOG).map((def) => {
            const owned = collectedCodes.has(def.code);
            return (
              <div
                key={def.code}
                className={`rounded-xl border p-3.5 flex items-center gap-3 ${
                  owned
                    ? 'bg-emerald-50/70 border-emerald-300'
                    : 'bg-[#F8FAF7] border-[#E2E8E1]'
                }`}
              >
                <div className="shrink-0">
                  <CuteDinoStickerArt code={def.code} emojiFallback={def.emoji} size="sm" />
                </div>
                <div className="min-w-0">
                  <p className="font-display font-bold text-sm text-slate-900 truncate">
                    {def.emoji} {def.title}
                  </p>
                  <p className="text-xs text-slate-600">{def.messageEn}</p>
                  <p className="text-xs text-slate-500">{def.messageKo}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
