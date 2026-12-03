import type { DinoHintResponse, DinoLevel, TargetSentenceId } from '../types/dino';

// Longest-first so "with my friend" matches before "my friend"
export const MIXUP_CARD_CHUNKS = [
  'with my friend',
  'after school',
  'every day',
  'at home',
  'ice cream',
  'teddy bear',
  'my family',
  'my friend',
  'my mom',
  'my dad',
];

export interface MixUpTile {
  id: string;
  text: string;
  locked?: boolean;
}

export interface MixUpPuzzle {
  targetId: TargetSentenceId;
  level: DinoLevel;
  targetSentence: string;
  expectedTiles: string[];
  initialSlots: Array<MixUpTile | null>;
  initialBank: MixUpTile[];
}

export function normalizeMixUpSentence(sentence: string): string {
  const cleaned = sentence
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\s+([.!?]+)$/, '$1')
    .toLowerCase();
  if (!cleaned) return '';
  return /[.!?]$/.test(cleaned) ? cleaned : `${cleaned}.`;
}

export function normalizeMixUpTile(text: string): string {
  return text.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function isSlotWordCorrect(
  slot: { text: string } | null | undefined,
  expectedWord: string
): boolean {
  if (!slot) return false;
  return normalizeMixUpTile(slot.text) === normalizeMixUpTile(expectedWord);
}

export function isMixUpSentenceCorrect(
  slots: Array<{ text: string } | null>,
  targetSentence: string
): boolean {
  if (slots.length === 0 || slots.some((s) => s === null)) {
    return false;
  }
  const joined = slots.map((s) => s!.text).join(' ');
  return normalizeMixUpSentence(joined) === normalizeMixUpSentence(targetSentence);
}

export function splitSentenceIntoMixUpUnits(
  sentence: string
): { units: string[]; endPunct: string } {
  const trimmed = sentence.trim().replace(/\s+/g, ' ');
  const punctMatch = trimmed.match(/([.!?]+)$/);
  const endPunct = punctMatch ? punctMatch[1] : '.';
  const body = trimmed.replace(/[.!?]+$/, '').trim();
  if (!body) {
    return { units: [], endPunct };
  }

  const units: string[] = [];
  let remaining = body;

  while (remaining.length > 0) {
    remaining = remaining.trimStart();
    if (!remaining) break;
    const lowerRem = remaining.toLowerCase();

    const matchedChunk = MIXUP_CARD_CHUNKS.find((chunk) => {
      if (!lowerRem.startsWith(chunk)) return false;
      const afterIdx = chunk.length;
      return afterIdx === remaining.length || /\s/.test(remaining[afterIdx]);
    });

    if (matchedChunk) {
      units.push(remaining.slice(0, matchedChunk.length));
      remaining = remaining.slice(matchedChunk.length);
    } else {
      const spaceIdx = remaining.search(/\s/);
      if (spaceIdx === -1) {
        units.push(remaining);
        remaining = '';
      } else {
        units.push(remaining.slice(0, spaceIdx));
        remaining = remaining.slice(spaceIdx + 1);
      }
    }
  }

  return { units, endPunct };
}

function sameSequence(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (normalizeMixUpTile(a[i]) !== normalizeMixUpTile(b[i])) return false;
  }
  return true;
}

function shuffleNeverSameOrder(tiles: MixUpTile[], expectedOrder: string[]): MixUpTile[] {
  if (tiles.length <= 1) return [...tiles];

  for (let attempt = 0; attempt < 24; attempt++) {
    const copy = [...tiles];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    if (!sameSequence(copy.map((t) => t.text), expectedOrder)) {
      return copy;
    }
  }

  // Deterministic rotation fallback guaranteed not to match distinct expectedOrder
  for (let shift = 1; shift < tiles.length; shift++) {
    const rotated = [...tiles.slice(shift), ...tiles.slice(0, shift)];
    if (!sameSequence(rotated.map((t) => t.text), expectedOrder)) {
      return rotated;
    }
  }

  return [...tiles].reverse();
}

export function buildMixUpPuzzle(
  sentence: string,
  targetId: TargetSentenceId,
  level: DinoLevel,
  seedPrefix = 'm'
): MixUpPuzzle {
  const { units, endPunct } = splitSentenceIntoMixUpUnits(sentence);

  let expectedTiles: string[];
  if (level === 3) {
    expectedTiles = [...units.map((u) => u.toLowerCase()), endPunct || '.'];
  } else {
    expectedTiles = units.map((u, idx) =>
      idx === units.length - 1 ? `${u}${endPunct || '.'}` : u
    );
  }

  const allTiles: MixUpTile[] = expectedTiles.map((text, idx) => ({
    id: `${seedPrefix}-${idx}`,
    text,
    locked: level === 1 && idx === 0,
  }));

  if (level === 1 && allTiles.length >= 2) {
    const firstTile = allTiles[0];
    const remainingTiles = allTiles.slice(1);
    const initialSlots: Array<MixUpTile | null> = [
      firstTile,
      ...Array(remainingTiles.length).fill(null),
    ];
    const initialBank = shuffleNeverSameOrder(remainingTiles, expectedTiles.slice(1));
    return {
      targetId,
      level,
      targetSentence: sentence,
      expectedTiles,
      initialSlots,
      initialBank,
    };
  }

  const initialSlots: Array<MixUpTile | null> = Array(allTiles.length).fill(null);
  const initialBank = shuffleNeverSameOrder(allTiles, expectedTiles);
  return {
    targetId,
    level,
    targetSentence: sentence,
    expectedTiles,
    initialSlots,
    initialBank,
  };
}

export function findFirstWrongSlotIndex(
  slots: Array<{ text: string } | null>,
  expectedTiles: string[],
  targetSentence?: string
): number {
  if (
    targetSentence &&
    slots.length === expectedTiles.length &&
    isMixUpSentenceCorrect(slots, targetSentence)
  ) {
    return -1;
  }
  for (let i = 0; i < expectedTiles.length; i++) {
    if (!isSlotWordCorrect(slots[i], expectedTiles[i])) {
      return i;
    }
  }
  return -1;
}

export function getFirstLetterClue(expectedWord: string): {
  firstChar: string;
  slotPreview: string;
  hint3En: string;
  hint3Ko: string;
} {
  const trimmed = expectedWord.trim();
  const firstChar = trimmed.charAt(0) || '?';
  if (/^[.!?]$/.test(trimmed)) {
    return {
      firstChar,
      slotPreview: firstChar,
      hint3En: "Look for the dot '.'! 🔤",
      hint3Ko: "문장 끝의 마침표 '.'를 찾아보세요! 🔤",
    };
  }
  return {
    firstChar,
    slotPreview: `${firstChar} _`,
    hint3En: `This word starts with '${firstChar}'! 🔤`,
    hint3Ko: `이 단어는 '${firstChar}'(으)로 시작해요! 🔤`,
  };
}

export function buildMixUpHint(
  _targetId: TargetSentenceId,
  wrongIdx: number,
  _totalSlots: number,
  expectedTiles: string[],
  _level: DinoLevel
): DinoHintResponse {
  const expectedWord = expectedTiles[wrongIdx] || '';
  const clue = getFirstLetterClue(expectedWord);

  return {
    targetSentence: '',
    targetPart: clue.firstChar,
    issueType: 'meaning',
    praiseEn: 'Good try! 🌟',
    fixEn: 'Look here! 🔍',
    questionEn: 'Which word goes here?',
    praiseKo: '잘 시도했어요! 🌟',
    fixKo: '여기를 보세요! 🔍',
    questionKo: '이 자리에 어떤 단어가 올까요?',
    hint2En: 'Listen and try again! 🔊',
    hint2Ko: '소리를 듣고 다시 해 보세요! 🔊',
    hint2SuggestedWords: [],
    hint3PatternEn: clue.hint3En,
    hint3PatternKo: clue.hint3Ko,
    hint3Emoji: '🔤',
    hint3Keyword: clue.firstChar,
    fallback: true,
  };
}
