import type {
  DinoHintResponse,
  DinoLevel,
  StickerCode,
  TargetSentenceCheck,
  TargetSentenceId,
  TopicConfig,
  TopicId,
} from '../types/dino';

export const COMMON_TYPOS: Record<string, string> = {
  si: 'is',
  teh: 'the',
  adn: 'and',
  dogg: 'dog',
  catt: 'cat',
  rabit: 'rabbit',
  rabbitt: 'rabbit',
  frend: 'friend',
  animl: 'animal',
  swimm: 'swim',
  runn: 'run',
  jumpp: 'jump',
  smal: 'small',
  bigg: 'big',
  cuet: 'cute',
  whit: 'white',
  brwn: 'brown',
  piza: 'pizza',
  aple: 'apple',
  scool: 'school',
  becuz: 'because',
  hapy: 'happy',
  fastt: 'fast',
  sof: 'soft',
  lik: 'like',
  lov: 'love',
  hav: 'have',
  birdd: 'bird',
  fissh: 'fish',
  caan: 'can',
  itt: 'it',
  yumi: 'yummy',
  yummmy: 'yummy',
  swet: 'sweet',
  chiken: 'chicken',
  chikn: 'chicken',
  caek: 'cake',
  riec: 'rice',
  robt: 'robot',
  bal: 'ball',
  dol: 'doll',
  tedi: 'teddy',
  blu: 'blue',
  pnk: 'pink',
  wth: 'with',
  ply: 'play',
  eatt: 'eat',
  ym: 'my',
};

export const ACTION_WORDS = new Set([
  'run',
  'jump',
  'swim',
  'fly',
  'sleep',
  'play',
  'sing',
  'hop',
  'walk',
  'eat',
  'draw',
  'read',
  'ride',
  'share',
  'smile',
  'enjoy',
  'climb',
  'dance',
]);

export const ADJECTIVE_WORDS = new Set([
  'big',
  'small',
  'cute',
  'soft',
  'white',
  'brown',
  'fast',
  'happy',
  'sunny',
  'fun',
  'warm',
  'cool',
  'great',
  'nice',
  'sweet',
  'yummy',
  'fresh',
  'red',
  'cold',
  'hot',
  'good',
  'tall',
  'short',
  'black',
  'pink',
  'green',
  'blue',
  'yellow',
  'orange',
  'purple',
  'tiny',
  'pretty',
  'delicious',
  'tasty',
  'crispy',
  'spicy',
  'salty',
  'little',
  'new',
  'old',
  'super',
]);

export const SUBJECT_WORDS = new Set([
  'it',
  'i',
  'he',
  'she',
  'they',
  'we',
  'my',
  'dog',
  'cat',
  'bird',
  'fish',
  'rabbit',
  'pizza',
  'cake',
  'rice',
  'chicken',
  'robot',
  'ball',
  'doll',
  'car',
]);

export const ANIMAL_DOMAIN_WORDS = new Set([
  'dog',
  'dogs',
  'puppy',
  'puppies',
  'cat',
  'cats',
  'kitten',
  'kittens',
  'rabbit',
  'rabbits',
  'bunny',
  'fish',
  'bird',
  'birds',
  'turtle',
  'turtles',
  'panda',
  'pandas',
  'hamster',
  'hamsters',
  'animal',
  'animals',
  'pet',
  'pets',
  'lion',
  'tiger',
  'bear',
  'elephant',
  'monkey',
  'fox',
  'frog',
  'duck',
  'horse',
  'cow',
  'pig',
  'sheep',
  'koala',
  'giraffe',
  'penguin',
  'whale',
  'dolphin',
  'dinosaur',
  'dino',
  'mouse',
  'owl',
  'deer',
  'run',
  'jump',
  'swim',
  'fly',
  'hop',
]);

export const FOOD_DOMAIN_WORDS = new Set([
  'pizza',
  'ice',
  'cream',
  'cake',
  'rice',
  'chicken',
  'food',
  'strawberry',
  'strawberries',
  'apple',
  'apples',
  'banana',
  'bananas',
  'fruit',
  'bread',
  'cookie',
  'cookies',
  'chocolate',
  'burger',
  'noodle',
  'noodles',
  'pasta',
  'ramen',
  'kimchi',
  'soup',
  'milk',
  'juice',
  'salad',
  'sandwich',
  'egg',
  'eggs',
  'cheese',
  'candy',
  'donut',
  'mango',
  'grape',
  'grapes',
  'watermelon',
  'melon',
  'peach',
  'steak',
  'sushi',
  'curry',
  'toast',
  'fries',
  'sweet',
  'yummy',
  'tasty',
  'delicious',
  'eat',
  'lunch',
  'dinner',
  'breakfast',
  'snack',
]);

export const TOY_DOMAIN_WORDS = new Set([
  'robot',
  'robots',
  'ball',
  'balls',
  'doll',
  'dolls',
  'teddy',
  'bear',
  'car',
  'cars',
  'toy',
  'toys',
  'lego',
  'legos',
  'block',
  'blocks',
  'train',
  'plane',
  'truck',
  'kite',
  'puzzle',
  'game',
  'games',
  'bike',
  'yoyo',
  'skateboard',
  'plush',
  'plushie',
  'slime',
  'drum',
  'play',
]);

// Frame words + common easy words a Grade 3 child may add across topics
export const BASE_ALLOWED_WORDS = new Set([
  'i',
  'like',
  'my',
  'it',
  'is',
  'eat',
  'with',
  'have',
  'a',
  'play',
  'can',
  'and',
  // Common easy words a Grade 3 child may add
  'very',
  'big',
  'so',
  'too',
  'love',
  'the',
  'an',
  'in',
  'on',
  'at',
  'to',
  'for',
  'fast',
  'good',
  'nice',
  'fun',
  'great',
  'little',
  'tiny',
  'happy',
  'brown',
  'black',
  'red',
  'yellow',
  'green',
  'orange',
  'purple',
  'white',
  'pink',
  'blue',
]);

// Topic-specific allowed word lists: Step 1 card words + frame words + easy Grade 3 words
export const TOPIC_ALLOWED_WORDS: Record<TopicId, Set<string>> = {
  'favorite-animal': new Set([
    ...BASE_ALLOWED_WORDS,
    'dog',
    'cat',
    'rabbit',
    'fish',
    'bird',
    'big',
    'small',
    'cute',
    'soft',
    'white',
    'run',
    'jump',
    'swim',
    'fly',
  ]),
  'favorite-food': new Set([
    ...BASE_ALLOWED_WORDS,
    'pizza',
    'ice',
    'cream',
    'cake',
    'rice',
    'chicken',
    'sweet',
    'yummy',
    'cold',
    'hot',
    'soft',
    'my',
    'mom',
    'dad',
    'family',
    'friend',
  ]),
  'favorite-toy': new Set([
    ...BASE_ALLOWED_WORDS,
    'robot',
    'ball',
    'doll',
    'teddy',
    'bear',
    'car',
    'big',
    'small',
    'soft',
    'blue',
    'pink',
    'every',
    'day',
    'at',
    'home',
    'after',
    'school',
    'with',
    'my',
    'friend',
  ]),
};

// Curated Grade 3 word list (used for fast fuzzy spelling suggestions in hints)
export const CURATED_GRADE3_WORDS = new Set([
  ...TOPIC_ALLOWED_WORDS['favorite-animal'],
  ...TOPIC_ALLOWED_WORDS['favorite-food'],
  ...TOPIC_ALLOWED_WORDS['favorite-toy'],
  ...ANIMAL_DOMAIN_WORDS,
  ...FOOD_DOMAIN_WORDS,
  ...TOY_DOMAIN_WORDS,
  ...ACTION_WORDS,
  ...ADJECTIVE_WORDS,
  ...SUBJECT_WORDS,
  'mom',
  'dad',
  'mother',
  'father',
  'sister',
  'brother',
  'family',
  'friend',
  'friends',
  'grandma',
  'grandpa',
  'parents',
  'teacher',
  'am',
  'are',
  'was',
  'were',
  'do',
  'does',
  'did',
  'has',
  'want',
  'wants',
  'need',
  'needs',
  'see',
  'sees',
  'look',
  'looks',
  'feel',
  'feels',
  'smell',
  'smells',
  'taste',
  'tastes',
  'make',
  'makes',
  'give',
  'gives',
  'take',
  'takes',
  'get',
  'gets',
  'go',
  'goes',
  'come',
  'comes',
  'drink',
  'drinks',
  'talk',
  'talks',
  'catch',
  'catches',
  'throw',
  'throws',
  'hug',
  'hugs',
  'hold',
  'holds',
  'keep',
  'keeps',
  'buy',
  'buys',
  'likes',
  'loves',
  'me',
  'you',
  'him',
  'her',
  'them',
  'us',
  'this',
  'that',
  'these',
  'those',
  'today',
  'now',
  'always',
  'sometimes',
  'often',
  'morning',
  'night',
  'evening',
  'weekend',
  'park',
  'room',
  'bedroom',
  'garden',
  'yard',
  'house',
  'home',
  'school',
  'class',
  'outside',
  'inside',
  'together',
  'alone',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'more',
  'much',
  'many',
  'all',
  'some',
  'also',
  'because',
  'but',
  'or',
  'when',
  'where',
  'who',
  'what',
  'how',
  'really',
  'water',
  'sun',
  'sunny',
  'moon',
  'star',
  'stars',
  'sky',
  'tree',
  'flower',
  'hat',
  'shoe',
  'shoes',
  'book',
  'books',
  'bag',
  // Additional common Grade 3 learner words
  'be',
  'been',
  'yes',
  'no',
  'not',
  'here',
  'there',
  'name',
  'color',
  'pet',
  'pets',
  'animal',
  'animals',
  'food',
  'foods',
  'toy',
  'toys',
  'best',
  'favorite',
  'favourite',
  'bad',
  'boy',
  'girl',
  'kid',
  'kids',
  'baby',
  'time',
  'day',
  'days',
  'world',
  'hello',
  'hi',
  'bye',
  'say',
  'says',
  'said',
  'will',
  'could',
  'would',
  'put',
  'live',
  'lives',
  'sleeps',
  'runs',
  'jumps',
  'swims',
  'flies',
  'plays',
  'eats',
  'walks',
  'sings',
  'hops',
  'draws',
  'reads',
  'rides',
  'dances',
  'climbs',
  'smiles',
  'running',
  'jumping',
  'swimming',
  'flying',
  'playing',
  'eating',
  'sleeping',
  'walking',
  'singing',
  'reading',
  'drawing',
  'dancing',
  'climbing',
  'smiling',
  'lovely',
  'kind',
  'friendly',
  'smart',
  'loud',
  'quiet',
  'slow',
  'high',
  'low',
  'up',
  'down',
  'out',
  'off',
  'over',
  'under',
  'near',
  'from',
  'about',
  'into',
  'then',
  'soon',
  'never',
  'its',
  'ok',
  'okay',
  'dino',
]);

// Full English dictionary as a Set for O(1) lookups.
// The word list (an-array-of-english-words, a JSON package) is passed in with
// registerEnglishWords(): src/main.tsx does it in the browser and server.ts on the server,
// because Node cannot import a JSON package the way Vite can.
export const FULL_ENGLISH_DICTIONARY: Set<string> = new Set<string>();

function finalizeDictionary(): void {
  for (const w of CURATED_GRADE3_WORDS) {
    FULL_ENGLISH_DICTIONARY.add(w.toLowerCase());
  }
  // Only "a" and "i" are valid single-letter English words (exclude stray letters like o/u/y)
  FULL_ENGLISH_DICTIONARY.delete('o');
  FULL_ENGLISH_DICTIONARY.delete('u');
  FULL_ENGLISH_DICTIONARY.delete('y');
}

export function registerEnglishWords(words: readonly string[]): void {
  for (const w of words) {
    FULL_ENGLISH_DICTIONARY.add(w.toLowerCase());
  }
  finalizeDictionary();
}

finalizeDictionary();

export const REAL_ENGLISH_WORDS = FULL_ENGLISH_DICTIONARY;

export interface WordCheckFinding {
  word: string;
  sentence: string;
}

export interface TopicWordCheckResult {
  unknownWords: WordCheckFinding[];
  realExtraWords: WordCheckFinding[];
}

export function checkTopicWords(text: string, topicId: TopicId): TopicWordCheckResult {
  const sentences = splitSentences(text);
  const allowed = TOPIC_ALLOWED_WORDS[topicId];
  const unknownWords: WordCheckFinding[] = [];
  const realExtraWords: WordCheckFinding[] = [];

  for (const s of sentences) {
    const rawTokens = s.split(/\s+/).filter(Boolean);
    for (const rawTok of rawTokens) {
      // Strip outer punctuation while preserving internal letters
      const cleaned = rawTok.replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, '');
      if (!cleaned) continue;
      // Handle contractions like "it's" cleanly
      const parts = cleaned.split(/'/).filter(Boolean);
      const primary = parts[0]?.toLowerCase() || '';
      if (!primary) continue;

      if (COMMON_TYPOS[primary] || isGibberishWord(primary)) {
        unknownWords.push({ word: cleaned, sentence: s });
        continue;
      }

      if (allowed.has(primary)) {
        continue;
      }

      if (REAL_ENGLISH_WORDS.has(primary)) {
        realExtraWords.push({ word: cleaned, sentence: s });
        continue;
      }

      unknownWords.push({ word: cleaned, sentence: s });
    }
  }

  return { unknownWords, realExtraWords };
}

function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

export type SpellingMistakeSubtype = 'order' | 'missing' | 'extra' | 'other';

export function classifySpellingMistake(
  word: string,
  topicId: TopicId
): { subtype: SpellingMistakeSubtype; hint2En: string; hint2Ko: string } {
  const lower = word.replace(/[^a-zA-Z]/g, '').toLowerCase();
  if (!lower) {
    return {
      subtype: 'other',
      hint2En: 'Take a close look! Check each letter slowly.',
      hint2Ko: '자세히 보세요! 글자를 하나씩 천천히 확인해 볼까요?',
    };
  }

  let candidate = COMMON_TYPOS[lower] || '';
  if (!candidate) {
    // Prioritize topic domain nouns/adjectives/actions before 2-letter function words so "mo" matches "mom" cleanly
    const priorityPool = [
      'mom',
      'dad',
      'family',
      'friend',
      ...ANIMAL_DOMAIN_WORDS,
      ...FOOD_DOMAIN_WORDS,
      ...TOY_DOMAIN_WORDS,
      ...TOPIC_ALLOWED_WORDS[topicId],
    ];
    const seen = new Set<string>();
    const orderedPool = priorityPool.filter((w) => {
      if (seen.has(w)) return false;
      seen.add(w);
      return true;
    });

    // 1. Prefix completion match first (e.g. "mo" -> "mom", "piz" -> "pizza")
    if (lower.length >= 2) {
      const prefixMatch = orderedPool.find(
        (w) => w.length > lower.length && w.length <= lower.length + 2 && w.startsWith(lower)
      );
      if (prefixMatch) {
        candidate = prefixMatch;
      }
    }

    // 2. Closest Levenshtein match
    if (!candidate) {
      let bestDist = 3;
      for (const w of orderedPool) {
        if (Math.abs(w.length - lower.length) > 2) continue;
        const d = levenshteinDistance(lower, w);
        if (d < bestDist) {
          bestDist = d;
          candidate = w;
        }
      }
    }
  }

  if (candidate) {
    const sortedLower = lower.split('').sort().join('');
    const sortedCand = candidate.split('').sort().join('');
    if (lower.length === candidate.length && sortedLower === sortedCand) {
      return {
        subtype: 'order',
        hint2En: 'Look at the letters. Is the order right?',
        hint2Ko: '글자들의 순서를 살펴보세요. 순서가 맞을까요?',
      };
    }
    if (lower.length < candidate.length) {
      return {
        subtype: 'missing',
        hint2En: 'One letter is missing. Say it slowly!',
        hint2Ko: '글자 하나가 빠졌어요. 천천히 소리 내어 읽어 보세요!',
      };
    }
    if (lower.length > candidate.length) {
      return {
        subtype: 'extra',
        hint2En: 'Take a close look! Is there an extra letter?',
        hint2Ko: '자세히 보세요! 글자가 하나 더 들어갔을까요?',
      };
    }
  }

  return {
    subtype: 'other',
    hint2En: 'Take a close look! Check each letter slowly.',
    hint2Ko: '자세히 보세요! 글자를 하나씩 천천히 확인해 볼까요?',
  };
}

export interface StickerDefinition {
  code: StickerCode;
  emoji: string;
  title: string;
  messageEn: string;
  messageKo: string;
  kind: 'effort' | 'fixed' | 'milestone' | 'growth';
  ruleLabel: string;
  topicId?: TopicId;
}

export const STICKER_CATALOG: Record<StickerCode, StickerDefinition> = {
  finished: {
    code: 'finished',
    emoji: '🦕✏️',
    title: 'I Finished My Writing!',
    messageEn: 'You wrote it all!',
    messageKo: '끝까지 다 썼어요!',
    kind: 'effort',
    ruleLabel: 'Every finished writing',
  },
  found_myself: {
    code: 'found_myself',
    emoji: '🔍',
    title: 'I Found It Myself!',
    messageEn: 'You found it yourself!',
    messageKo: '스스로 찾았어요!',
    kind: 'fixed',
    ruleLabel: 'Fixed a glowing spot after Hint 1 or 2',
  },
  didnt_give_up: {
    code: 'didnt_give_up',
    emoji: '💪',
    title: "I Didn't Give Up!",
    messageEn: 'You kept trying!',
    messageKo: '포기하지 않았어요!',
    kind: 'effort',
    ruleLabel: 'Kept trying through Hint 3',
  },
  writing_grew: {
    code: 'writing_grew',
    emoji: '📈',
    title: 'My Writing Grew!',
    messageEn: 'You grew today!',
    messageKo: '오늘 더 자랐어요!',
    kind: 'growth',
    ruleLabel: 'More target sentences correct than last time',
  },
  // 🐶 My Favorite Animal
  can_animal_i_like_my: {
    code: 'can_animal_i_like_my',
    emoji: '❤️',
    title: "I Can Write 'I like my'!",
    messageEn: "You can write 'I like my'!",
    messageKo: "'I like my' 문장을 쓸 수 있어요!",
    kind: 'milestone',
    ruleLabel: "Animal: 'I like my ___.'",
    topicId: 'favorite-animal',
  },
  can_animal_it_is: {
    code: 'can_animal_it_is',
    emoji: '⭐',
    title: "I Can Write 'It is'!",
    messageEn: "You can write 'It is'!",
    messageKo: "'It is' 문장을 쓸 수 있어요!",
    kind: 'milestone',
    ruleLabel: "Animal: 'It is ___.'",
    topicId: 'favorite-animal',
  },
  can_animal_it_can: {
    code: 'can_animal_it_can',
    emoji: '🏃',
    title: "I Can Write 'It can'!",
    messageEn: "You can write 'It can'!",
    messageKo: "'It can' 문장을 쓸 수 있어요!",
    kind: 'milestone',
    ruleLabel: "Animal: 'It can ___.'",
    topicId: 'favorite-animal',
  },
  // 🍓 My Favorite Food
  can_food_i_like: {
    code: 'can_food_i_like',
    emoji: '🍓',
    title: "I Can Write 'I like'!",
    messageEn: "You can write 'I like'!",
    messageKo: "'I like' 문장을 쓸 수 있어요!",
    kind: 'milestone',
    ruleLabel: "Food: 'I like ___.'",
    topicId: 'favorite-food',
  },
  can_food_it_is: {
    code: 'can_food_it_is',
    emoji: '⭐',
    title: "I Can Write 'It is'!",
    messageEn: "You can write 'It is'!",
    messageKo: "'It is' 문장을 쓸 수 있어요!",
    kind: 'milestone',
    ruleLabel: "Food: 'It is ___.'",
    topicId: 'favorite-food',
  },
  can_food_i_eat_with: {
    code: 'can_food_i_eat_with',
    emoji: '🍽️',
    title: "I Can Write 'I eat it with'!",
    messageEn: "You can write 'I eat it with'!",
    messageKo: "'I eat it with' 문장을 쓸 수 있어요!",
    kind: 'milestone',
    ruleLabel: "Food: 'I eat it with ___.'",
    topicId: 'favorite-food',
  },
  // 🧸 My Favorite Toy
  can_toy_i_have_a: {
    code: 'can_toy_i_have_a',
    emoji: '🧸',
    title: "I Can Write 'I have a'!",
    messageEn: "You can write 'I have a'!",
    messageKo: "'I have a' 문장을 쓸 수 있어요!",
    kind: 'milestone',
    ruleLabel: "Toy: 'I have a ___.'",
    topicId: 'favorite-toy',
  },
  can_toy_it_is: {
    code: 'can_toy_it_is',
    emoji: '⭐',
    title: "I Can Write 'It is'!",
    messageEn: "You can write 'It is'!",
    messageKo: "'It is' 문장을 쓸 수 있어요!",
    kind: 'milestone',
    ruleLabel: "Toy: 'It is ___.'",
    topicId: 'favorite-toy',
  },
  can_toy_i_play_with_it: {
    code: 'can_toy_i_play_with_it',
    emoji: '🎮',
    title: "I Can Write 'I play with it'!",
    messageEn: "You can write 'I play with it'!",
    messageKo: "'I play with it' 문장을 쓸 수 있어요!",
    kind: 'milestone',
    ruleLabel: "Toy: 'I play with it ___.'",
    topicId: 'favorite-toy',
  },
  mixup_order: {
    code: 'mixup_order',
    emoji: '🔀',
    title: 'I Can Put Words in Order!',
    messageEn: 'You put the words in order!',
    messageKo: '단어 순서를 맞췄어요!',
    kind: 'effort',
    ruleLabel: 'Put all 3 sentences in order in Mix-Up Game',
  },
  unscramble_first_try: {
    code: 'unscramble_first_try',
    emoji: '🌀',
    title: 'I Fixed It in One Try!',
    messageEn: 'You fixed the mix-up in one try!',
    messageKo: '섞인 문장을 한 번에 고쳤어요!',
    kind: 'effort',
    ruleLabel: 'Bonus: fixed the mixed-up sentences on the first Check',
  },
};

export interface TopicBadgeInfo {
  topicId: TopicId;
  emoji: string;
  badgeName: string;
  koreanTitle: string;
  stickerCodes: [StickerCode, StickerCode, StickerCode];
  summaryLine: string;
}

export const TOPIC_BADGE_MAP: Record<TopicId, TopicBadgeInfo> = {
  'favorite-animal': {
    topicId: 'favorite-animal',
    emoji: '🐶',
    badgeName: 'Animal Writer',
    koreanTitle: '세 가지 동물 문장을 모두 마스터했어요!',
    stickerCodes: ['can_animal_i_like_my', 'can_animal_it_is', 'can_animal_it_can'],
    summaryLine: '❤️ "I like my", ⭐ "It is", and 🏃 "It can"',
  },
  'favorite-food': {
    topicId: 'favorite-food',
    emoji: '🍓',
    badgeName: 'Food Writer',
    koreanTitle: '세 가지 음식 문장을 모두 마스터했어요!',
    stickerCodes: ['can_food_i_like', 'can_food_it_is', 'can_food_i_eat_with'],
    summaryLine: '🍓 "I like", ⭐ "It is", and 🍽️ "I eat it with"',
  },
  'favorite-toy': {
    topicId: 'favorite-toy',
    emoji: '🧸',
    badgeName: 'Toy Writer',
    koreanTitle: '세 가지 장난감 문장을 모두 마스터했어요!',
    stickerCodes: ['can_toy_i_have_a', 'can_toy_it_is', 'can_toy_i_play_with_it'],
    summaryLine: '🧸 "I have a", ⭐ "It is", and 🎮 "I play with it"',
  },
};

export interface TopicTargetDefinition {
  id: TargetSentenceId;
  numberLabel: string;
  emoji: string;
  cardLabel: string;
  starterPrefix: string;
  stickerCode: StickerCode;
}

export const TOPIC_TARGET_DEFINITIONS: Record<TopicId, TopicTargetDefinition[]> = {
  'favorite-animal': [
    {
      id: 'animal_i_like_my',
      numberLabel: '①',
      emoji: '❤️',
      cardLabel: 'I like my ___.',
      starterPrefix: 'I like my',
      stickerCode: 'can_animal_i_like_my',
    },
    {
      id: 'animal_it_is',
      numberLabel: '②',
      emoji: '⭐',
      cardLabel: 'It is ___.',
      starterPrefix: 'It is',
      stickerCode: 'can_animal_it_is',
    },
    {
      id: 'animal_it_can',
      numberLabel: '③',
      emoji: '🏃',
      cardLabel: 'It can ___.',
      starterPrefix: 'It can',
      stickerCode: 'can_animal_it_can',
    },
  ],
  'favorite-food': [
    {
      id: 'food_i_like',
      numberLabel: '①',
      emoji: '🍓',
      cardLabel: 'I like ___.',
      starterPrefix: 'I like',
      stickerCode: 'can_food_i_like',
    },
    {
      id: 'food_it_is',
      numberLabel: '②',
      emoji: '⭐',
      cardLabel: 'It is ___.',
      starterPrefix: 'It is',
      stickerCode: 'can_food_it_is',
    },
    {
      id: 'food_i_eat_with',
      numberLabel: '③',
      emoji: '🍽️',
      cardLabel: 'I eat it with ___.',
      starterPrefix: 'I eat it with',
      stickerCode: 'can_food_i_eat_with',
    },
  ],
  'favorite-toy': [
    {
      id: 'toy_i_have_a',
      numberLabel: '①',
      emoji: '🧸',
      cardLabel: 'I have a ___.',
      starterPrefix: 'I have a',
      stickerCode: 'can_toy_i_have_a',
    },
    {
      id: 'toy_it_is',
      numberLabel: '②',
      emoji: '⭐',
      cardLabel: 'It is ___.',
      starterPrefix: 'It is',
      stickerCode: 'can_toy_it_is',
    },
    {
      id: 'toy_i_play_with_it',
      numberLabel: '③',
      emoji: '🎮',
      cardLabel: 'I play with it ___.',
      starterPrefix: 'I play with it',
      stickerCode: 'can_toy_i_play_with_it',
    },
  ],
};

export function resolveTopicId(topicTitle?: string, topicId?: string): TopicId {
  if (topicId === 'favorite-food' || topicId === 'favorite-toy' || topicId === 'favorite-animal') {
    return topicId;
  }
  const lower = (topicTitle || '').trim().toLowerCase();
  if (lower.includes('food')) return 'favorite-food';
  if (lower.includes('toy')) return 'favorite-toy';
  return 'favorite-animal';
}

export function splitSentences(text: string): string[] {
  return text
    .trim()
    .split(
      /(?<=[.!?])(?:\s+|(?=[A-Za-z]))|\n+|(?<=\b[a-z]{2,})\s+(?=It\s+(?:is|can)\b|I\s+(?:like|eat\s+it|have|play\s+with)\b)/
    )
    .map((s) => s.trim())
    .filter(Boolean);
}

export function normalizeBlankText(value: string): string {
  return value
    .trim()
    .replace(/[.!?]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function isGibberishWord(word: string): boolean {
  const clean = word.replace(/[^a-zA-Z]/g, '');
  if (!clean) return false;
  if (/(.)\1{3,}/.test(clean)) return true;
  if (clean.length >= 4 && /^[bcdfghjklmnpqrstvwxz]+$/i.test(clean)) return true;
  return false;
}

function looksLikeItIsAttempt(clean: string, lowerWords: string[]): boolean {
  return (
    /^(it|ti|t|is)\s+(is|si|iis|iss|are|am)\b/i.test(clean) ||
    /^is\s+[a-z]+/i.test(clean) ||
    /^it'?s\b/i.test(clean) ||
    (lowerWords.length >= 2 &&
      ['it', 't', 'ti'].includes(lowerWords[0]) &&
      (ADJECTIVE_WORDS.has(lowerWords[lowerWords.length - 1]) ||
        ADJECTIVE_WORDS.has(lowerWords[1]) ||
        lowerWords[1] === 'a' ||
        lowerWords[1] === 'an' ||
        Boolean(COMMON_TYPOS[lowerWords[1]] && ADJECTIVE_WORDS.has(COMMON_TYPOS[lowerWords[1]]))))
  );
}

export function classifyTopicSentence(
  sentence: string,
  topicId: TopicId
): TargetSentenceId | 'extra' {
  const clean = sentence.replace(/[.!?]+$/, '').replace(/\s+/g, ' ').trim();
  if (!clean) return 'extra';
  const words = clean.split(/\s+/).filter(Boolean);
  const lowerWords = words.map((w) => w.toLowerCase());

  if (topicId === 'favorite-animal') {
    if (/^i\s+(like|lik|likes|lke|liik|likee)\b/i.test(clean) || /^(like|lik|lke)\b/i.test(clean)) {
      return 'animal_i_like_my';
    }
    if (
      /^(it|t|ti)\s+(can|caan|cna|cn|cans)\b/i.test(clean) ||
      (words.length >= 2 && ['it', 't', 'ti'].includes(lowerWords[0]) && ACTION_WORDS.has(lowerWords[1])) ||
      (words.length === 1 && ACTION_WORDS.has(lowerWords[0]))
    ) {
      return 'animal_it_can';
    }
    if (looksLikeItIsAttempt(clean, lowerWords)) {
      return 'animal_it_is';
    }
    return 'extra';
  }

  if (topicId === 'favorite-food') {
    if (/^i\s+(like|lik|likes|lke|liik|likee)\b/i.test(clean) || /^(like|lik|lke)\b/i.test(clean)) {
      return 'food_i_like';
    }
    if (
      /^i\s+(eat|eatt|et|eats)\b/i.test(clean) ||
      /^(eat|eatt)\s+(it\s+)?with\b/i.test(clean) ||
      /^with\s+my\b/i.test(clean)
    ) {
      return 'food_i_eat_with';
    }
    if (looksLikeItIsAttempt(clean, lowerWords)) {
      return 'food_it_is';
    }
    return 'extra';
  }

  // favorite-toy
  if (/^i\s+(have|hav|has|hve|havee)\b/i.test(clean) || /^(have|hav|hve)\s+(a\s+)?/i.test(clean)) {
    return 'toy_i_have_a';
  }
  if (/^i\s+(play|ply|pla|plays|playy)\b/i.test(clean) || /^(play|ply|pla)\s+with\b/i.test(clean)) {
    return 'toy_i_play_with_it';
  }
  if (looksLikeItIsAttempt(clean, lowerWords)) {
    return 'toy_it_is';
  }
  return 'extra';
}

export function getTopicForTargetId(targetId: TargetSentenceId): TopicId {
  if (targetId.startsWith('food_')) return 'favorite-food';
  if (targetId.startsWith('toy_')) return 'favorite-toy';
  return 'favorite-animal';
}

const FOOD_ROW3_EXACT = new Set(['my mom', 'my dad', 'my family', 'my friend']);
const FOOD_ROW3_EXTRA_WHO = new Set([
  'mom',
  'dad',
  'mother',
  'father',
  'family',
  'friend',
  'friends',
  'sister',
  'brother',
  'grandma',
  'grandpa',
  'parents',
  'teacher',
]);

const SINGULAR_COUNTABLE_FOODS = new Set([
  'apple',
  'banana',
  'cookie',
  'burger',
  'sandwich',
  'egg',
  'donut',
  'strawberry',
  'peach',
]);

const TOY_ROW3_EXACT = new Set(['every day', 'at home', 'after school', 'with my friend']);
const TOY_HALF_CHUNKS = new Set(['every', 'at', 'after', 'with', 'with my', 'in', 'in my', 'on']);

export function isBlankCompleteForTarget(
  sentence: string,
  targetId: TargetSentenceId
): { complete: boolean; wrongRow: boolean } {
  const clean = sentence.replace(/[.!?]+$/, '').replace(/\s+/g, ' ').trim();
  const topicId = getTopicForTargetId(targetId);

  // Word-level check inside this sentence: every word must be in topic word list or REAL_ENGLISH_WORDS
  const wordRes = checkTopicWords(sentence, topicId);
  if (wordRes.unknownWords.length > 0) {
    return { complete: false, wrongRow: false };
  }

  switch (targetId) {
    case 'animal_i_like_my': {
      if (!/^i like\s+.+/i.test(clean)) return { complete: false, wrongRow: false };
      const rest = clean.replace(/^I like\s+(my\s+)?/i, '').trim().toLowerCase();
      if (!rest || /^(my|a|an|the|very|so)$/i.test(rest)) {
        return { complete: false, wrongRow: false };
      }
      const restWords = rest.split(/\s+/).filter(Boolean);
      const last = restWords[restWords.length - 1];
      // Wrong row if only an action or adjective with no animal noun
      if (restWords.length === 1 && (ACTION_WORDS.has(last) || ADJECTIVE_WORDS.has(last))) {
        return { complete: false, wrongRow: true };
      }
      if (FOOD_DOMAIN_WORDS.has(last) || TOY_DOMAIN_WORDS.has(last)) {
        return { complete: false, wrongRow: true };
      }
      if (/^I like (my|the|a|an)\s+.+/i.test(clean)) {
        return { complete: true, wrongRow: false };
      }
      // Without determiner (e.g. "I like cat."), only plural nouns ("cats") or "fish" are grammatical
      const pluralOrMassAnimal = last === 'fish' || (last.endsWith('s') && ANIMAL_DOMAIN_WORDS.has(last));
      return { complete: pluralOrMassAnimal, wrongRow: false };
    }

    case 'food_i_like': {
      if (!/^i like\s+.+/i.test(clean)) return { complete: false, wrongRow: false };
      const rest = clean.replace(/^I like\s+/i, '').trim().toLowerCase();
      if (!rest || /^(my|a|an|the|very|so|ice)$/i.test(rest)) {
        return { complete: false, wrongRow: false };
      }
      if (FOOD_ROW3_EXACT.has(rest)) {
        return { complete: false, wrongRow: true };
      }
      const restWords = rest.split(/\s+/).filter(Boolean);
      const last = restWords[restWords.length - 1];
      if (restWords.length === 1 && (ADJECTIVE_WORDS.has(last) || ACTION_WORDS.has(last))) {
        return { complete: false, wrongRow: true };
      }
      if (restWords.length === 1 && SINGULAR_COUNTABLE_FOODS.has(last)) {
        return { complete: false, wrongRow: false };
      }
      return { complete: true, wrongRow: false };
    }

    case 'animal_it_is':
    case 'food_it_is':
    case 'toy_it_is': {
      if (!/^it is\s+.+/i.test(clean)) return { complete: false, wrongRow: false };
      const rest = clean.replace(/^It is\s+/i, '').trim().toLowerCase();
      if (!rest || /^(a|an|the|very|so|my)$/i.test(rest)) {
        return { complete: false, wrongRow: false };
      }
      if (FOOD_ROW3_EXACT.has(rest) || TOY_ROW3_EXACT.has(rest)) {
        return { complete: false, wrongRow: true };
      }
      const restWords = rest.split(/\s+/).filter(Boolean);
      const last = restWords[restWords.length - 1];
      if (restWords.length === 1 && ACTION_WORDS.has(last)) {
        return { complete: false, wrongRow: true };
      }
      if (
        restWords.length === 1 &&
        !ADJECTIVE_WORDS.has(last) &&
        (ANIMAL_DOMAIN_WORDS.has(last) || FOOD_DOMAIN_WORDS.has(last) || TOY_DOMAIN_WORDS.has(last))
      ) {
        return { complete: false, wrongRow: true };
      }
      return { complete: true, wrongRow: false };
    }

    case 'animal_it_can': {
      if (!/^it can\s+.+/i.test(clean)) return { complete: false, wrongRow: false };
      const rest = clean.replace(/^It can\s+/i, '').trim().toLowerCase();
      if (!rest || /^(to|very|so)$/i.test(rest)) {
        return { complete: false, wrongRow: false };
      }
      const restWords = rest.split(/\s+/).filter(Boolean);
      const first = restWords[0];
      if (!ACTION_WORDS.has(first) && (ADJECTIVE_WORDS.has(first) || ANIMAL_DOMAIN_WORDS.has(first))) {
        return { complete: false, wrongRow: true };
      }
      return { complete: true, wrongRow: false };
    }

    case 'food_i_eat_with': {
      if (!/^i eat it with\s+.+/i.test(clean)) return { complete: false, wrongRow: false };
      const rest = clean.replace(/^I eat it with\s+/i, '').trim().toLowerCase();
      if (!rest || /^(my|a|an|the|very)$/i.test(rest)) {
        return { complete: false, wrongRow: false };
      }
      if (FOOD_ROW3_EXACT.has(rest)) {
        return { complete: true, wrongRow: false };
      }
      // Allow "my sister", "my brother", etc. if valid real family/friend noun, reject wrong-row foods/adjectives
      const restWords = rest.split(/\s+/).filter(Boolean);
      const last = restWords[restWords.length - 1];
      if (FOOD_ROW3_EXTRA_WHO.has(last) && (restWords.length === 1 || restWords[0] === 'my')) {
        return { complete: true, wrongRow: false };
      }
      if (ADJECTIVE_WORDS.has(last) || FOOD_DOMAIN_WORDS.has(last) || ANIMAL_DOMAIN_WORDS.has(last) || TOY_DOMAIN_WORDS.has(last)) {
        return { complete: false, wrongRow: true };
      }
      return { complete: false, wrongRow: false };
    }

    case 'toy_i_have_a': {
      if (!/^i have (a|an)\s+.+/i.test(clean)) return { complete: false, wrongRow: false };
      const rest = clean.replace(/^I have (a|an)\s+/i, '').trim().toLowerCase();
      if (!rest || /^(my|very|so|teddy)$/i.test(rest)) {
        return { complete: false, wrongRow: false };
      }
      if (TOY_ROW3_EXACT.has(rest) || FOOD_ROW3_EXACT.has(rest)) {
        return { complete: false, wrongRow: true };
      }
      const restWords = rest.split(/\s+/).filter(Boolean);
      const last = restWords[restWords.length - 1];
      if (restWords.length === 1 && (ADJECTIVE_WORDS.has(last) || ACTION_WORDS.has(last))) {
        return { complete: false, wrongRow: true };
      }
      return { complete: true, wrongRow: false };
    }

    case 'toy_i_play_with_it': {
      if (!/^i play with it\s+.+/i.test(clean)) return { complete: false, wrongRow: false };
      const rest = clean.replace(/^I play with it\s+/i, '').trim().toLowerCase();
      if (!rest || TOY_HALF_CHUNKS.has(rest)) {
        return { complete: false, wrongRow: false };
      }
      if (TOY_ROW3_EXACT.has(rest)) {
        return { complete: true, wrongRow: false };
      }
      const restWords = rest.split(/\s+/).filter(Boolean);
      const last = restWords[restWords.length - 1];
      if (restWords.length === 1 && (ADJECTIVE_WORDS.has(last) || TOY_DOMAIN_WORDS.has(last))) {
        return { complete: false, wrongRow: true };
      }
      if (restWords.length >= 2) {
        return { complete: true, wrongRow: false };
      }
      return { complete: rest === 'today' || rest === 'outside' || rest === 'inside' || rest === 'together', wrongRow: false };
    }

    default:
      return { complete: false, wrongRow: false };
  }
}

export const TARGET_ROW_CARD_WORDS: Record<TargetSentenceId, string[]> = {
  animal_i_like_my: ['dog', 'cat', 'rabbit', 'fish', 'bird'],
  animal_it_is: ['big', 'small', 'cute', 'soft', 'white'],
  animal_it_can: ['run', 'jump', 'swim', 'fly'],
  food_i_like: ['pizza', 'ice cream', 'cake', 'rice', 'chicken'],
  food_it_is: ['sweet', 'yummy', 'cold', 'hot', 'soft'],
  food_i_eat_with: ['my mom', 'my dad', 'my family', 'my friend'],
  toy_i_have_a: ['robot', 'ball', 'doll', 'teddy bear', 'car'],
  toy_it_is: ['big', 'small', 'soft', 'blue', 'pink'],
  toy_i_play_with_it: ['every day', 'at home', 'after school', 'with my friend'],
};

export function getChosenWordForTarget(
  targetId: TargetSentenceId,
  basketWords: string[] = []
): string | null {
  if (!basketWords || basketWords.length === 0) return null;
  const allowedCards = TARGET_ROW_CARD_WORDS[targetId];
  for (const bw of basketWords) {
    const normBw = normalizeBlankText(bw);
    const match = allowedCards.find((cardWord) => normalizeBlankText(cardWord) === normBw);
    if (match) return match;
  }
  return null;
}

export function isTopicTargetSentenceCorrect(
  sentence: string,
  targetId: TargetSentenceId,
  basketWords: string[] = []
): boolean {
  const s = sentence.trim();
  if (!s) return false;
  if (!/^[A-Z]/.test(s)) return false;
  if (!/\.$/.test(s) || /\.\.$/.test(s)) return false;

  const body = s.replace(/\.$/, '').replace(/\s+/g, ' ').trim();
  const topicId = getTopicForTargetId(targetId);
  const def = TOPIC_TARGET_DEFINITIONS[topicId].find((d) => d.id === targetId);
  if (!def) return false;

  const expectedPrefix = `${def.starterPrefix} `;
  if (!body.startsWith(expectedPrefix)) return false;

  const rawBlank = body.slice(expectedPrefix.length);
  const normalizedBlank = normalizeBlankText(rawBlank);
  if (!normalizedBlank) return false;

  const chosenWord = getChosenWordForTarget(targetId, basketWords);
  if (chosenWord) {
    return normalizeBlankText(chosenWord) === normalizedBlank;
  }

  const allowedCards = TARGET_ROW_CARD_WORDS[targetId];
  return allowedCards.some((cardWord) => normalizeBlankText(cardWord) === normalizedBlank);
}

export interface TopicTargetEvaluation {
  topicId: TopicId;
  statuses: TargetSentenceCheck[];
  matchedByTarget: Partial<Record<TargetSentenceId, string>>;
  extraSentences: string[];
  correctCount: number;
  completedIds: TargetSentenceId[];
}

export function evaluateTopicTargetSentences(
  text: string,
  topicId: TopicId,
  basketWords: string[] = []
): TopicTargetEvaluation {
  const sentences = splitSentences(text);
  const matchedByTarget: Partial<Record<TargetSentenceId, string>> = {};
  const extraSentences: string[] = [];

  for (const s of sentences) {
    const kind = classifyTopicSentence(s, topicId);
    if (kind === 'extra') {
      extraSentences.push(s);
      continue;
    }
    if (!matchedByTarget[kind]) {
      matchedByTarget[kind] = s;
    } else {
      const existingCorrect = isTopicTargetSentenceCorrect(
        matchedByTarget[kind]!,
        kind,
        basketWords
      );
      const nextCorrect = isTopicTargetSentenceCorrect(s, kind, basketWords);
      if (!existingCorrect && nextCorrect) {
        extraSentences.push(matchedByTarget[kind]!);
        matchedByTarget[kind] = s;
      } else {
        extraSentences.push(s);
      }
    }
  }

  const defs = TOPIC_TARGET_DEFINITIONS[topicId];
  const statuses: TargetSentenceCheck[] = defs.map((def) => {
    const matched = matchedByTarget[def.id] || '';
    const found = Boolean(matched);
    const correct = found ? isTopicTargetSentenceCorrect(matched, def.id, basketWords) : false;
    return {
      id: def.id,
      numberLabel: def.numberLabel,
      emoji: def.emoji,
      cardLabel: def.cardLabel,
      starterPrefix: def.starterPrefix,
      stickerCode: def.stickerCode,
      found,
      correct,
      matchedSentence: matched,
    };
  });

  const completedIds = statuses.filter((st) => st.correct).map((st) => st.id);

  return {
    topicId,
    statuses,
    matchedByTarget,
    extraSentences,
    correctCount: completedIds.length,
    completedIds,
  };
}

export function isWritingOffTopic(
  draft: string,
  topicId: TopicId,
  basketWords: string[] = []
): boolean {
  const clean = draft.trim().toLowerCase();
  if (!clean) return false;
  const words = clean
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (words.length < 2) return false;

  const evalRes = evaluateTopicTargetSentences(draft, topicId);
  const basketLower = new Set(basketWords.map((w) => w.toLowerCase()));

  const hasBasketWord = words.some((w) => basketLower.has(w));
  if (hasBasketWord) return false;

  const hasAnimalWord = words.some((w) => ANIMAL_DOMAIN_WORDS.has(w));
  const hasFoodWord = words.some((w) => FOOD_DOMAIN_WORDS.has(w));
  const hasToyWord = words.some((w) => TOY_DOMAIN_WORDS.has(w));

  if (topicId === 'favorite-animal') {
    if (hasAnimalWord) return false;
    if (hasFoodWord || hasToyWord) return true;
    if (evalRes.matchedByTarget.animal_i_like_my || evalRes.matchedByTarget.animal_it_can) {
      return false;
    }
    return evalRes.statuses.every((st) => !st.found);
  }

  if (topicId === 'favorite-food') {
    if (hasFoodWord) return false;
    if (hasAnimalWord || hasToyWord) return true;
    if (evalRes.matchedByTarget.food_i_eat_with) return false;
    return evalRes.statuses.every((st) => !st.found);
  }

  // favorite-toy
  if (hasToyWord) return false;
  if (hasAnimalWord || hasFoodWord) return true;
  if (evalRes.matchedByTarget.toy_i_have_a || evalRes.matchedByTarget.toy_i_play_with_it) {
    return false;
  }
  return evalRes.statuses.every((st) => !st.found);
}

export function getEarnedTopicBadges(stickers: Array<{ code?: StickerCode }>): TopicBadgeInfo[] {
  const codes = new Set(stickers.map((s) => s.code).filter((c): c is StickerCode => Boolean(c)));
  return (Object.values(TOPIC_BADGE_MAP) as TopicBadgeInfo[]).filter((b) =>
    b.stickerCodes.every((code) => codes.has(code))
  );
}

const TWO_LETTER_REAL_WORDS = new Set([
  'is', 'it', 'in', 'on', 'at', 'to', 'so', 'my', 'me', 'he',
  'we', 'do', 'go', 'no', 'ok', 'an', 'am', 'of', 'or', 'up',
  'us', 'by', 'as', 'if',
]);

export type Step2WordClass = 'valid' | 'close_typo' | 'broken_piece' | 'random_letters';

export function classifyWordForStep2(rawWord: string, topicId: TopicId): Step2WordClass {
  const cleaned = rawWord.replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, '');
  if (!cleaned) return 'valid';

  const parts = cleaned.split(/'/).filter(Boolean);
  const primary = parts[0]?.toLowerCase() || '';
  if (!primary) return 'valid';

  // 1-letter words: only "i" and "a" are real words
  if (primary.length === 1) {
    return primary === 'i' || primary === 'a' ? 'valid' : 'broken_piece';
  }

  // Known topic/English words
  if (TOPIC_ALLOWED_WORDS[topicId].has(primary) || REAL_ENGLISH_WORDS.has(primary)) {
    return 'valid';
  }

  // Known Grade 3 typos (e.g. catt, piza, si, ym)
  if (COMMON_TYPOS[primary]) {
    return 'close_typo';
  }

  // 2-letter words
  if (primary.length === 2) {
    if (TWO_LETTER_REAL_WORDS.has(primary)) return 'valid';
    const sorted = primary.split('').sort().join('');
    if (sorted === 'it' || sorted === 'is' || sorted === 'my') {
      return 'close_typo';
    }
    // e.g. "mo" -> "mom", "da" -> "dad"
    for (const w of TOPIC_ALLOWED_WORDS[topicId]) {
      if (w.length === 3 && levenshteinDistance(primary, w) === 1) {
        return 'close_typo';
      }
    }
    return 'random_letters';
  }

  if (isGibberishWord(primary)) {
    return 'random_letters';
  }

  // 3-letter words: allow 1 edit from length 2..4 topic/real words, OR 2-edit anagram of 3-letter topic word (e.g. "god" <-> "dog")
  if (primary.length === 3) {
    const sortedPrimary = primary.split('').sort().join('');
    for (const w of TOPIC_ALLOWED_WORDS[topicId]) {
      if (w.length >= 2 && w.length <= 4 && levenshteinDistance(primary, w) <= 1) {
        return 'close_typo';
      }
      if (w.length === 3 && sortedPrimary === w.split('').sort().join('') && levenshteinDistance(primary, w) <= 2) {
        return 'close_typo';
      }
    }
    for (const w of CURATED_GRADE3_WORDS) {
      if (w.length >= 3 && w.length <= 4 && levenshteinDistance(primary, w) <= 1) {
        return 'close_typo';
      }
    }
    return 'random_letters';
  }

  // 4+ letter words: allow 1 edit from topic/real words, OR up to 2 edits from topic allowed words of length >= 4
  for (const w of TOPIC_ALLOWED_WORDS[topicId]) {
    if (w.length >= 3 && levenshteinDistance(primary, w) <= 1) {
      return 'close_typo';
    }
    if (w.length >= 4 && levenshteinDistance(primary, w) <= 2) {
      return 'close_typo';
    }
  }
  for (const w of CURATED_GRADE3_WORDS) {
    if (w.length >= 3 && levenshteinDistance(primary, w) <= 1) {
      return 'close_typo';
    }
  }

  return 'random_letters';
}

export function extractSentenceBlankText(sentence: string, targetId: TargetSentenceId): string {
  const clean = sentence.replace(/[.!?]+$/, '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';

  switch (targetId) {
    case 'animal_i_like_my':
      return clean.replace(/^(?:i\s+)?(?:like|lik|likes|lke|liik)\s*(?:my|a|an|the)?\s*/i, '').trim();
    case 'food_i_like':
      return clean.replace(/^(?:i\s+)?(?:like|lik|likes|lke|liik)\s*/i, '').trim();
    case 'animal_it_is':
    case 'food_it_is':
    case 'toy_it_is':
      return clean.replace(/^(?:it|ti|t|is)\s*(?:is|si|iis|are|am)?\s*/i, '').trim();
    case 'animal_it_can':
      return clean.replace(/^(?:it|ti|t)\s*(?:can|caan|cna|cn)?\s*/i, '').trim();
    case 'food_i_eat_with': {
      const rest = clean.replace(/^(?:i\s+)?(?:eat|eatt|et)?\s*(?:it\s+)?(?:with\s*)?/i, '').trim();
      if (/^(my|a|an|the)$/i.test(rest)) return '';
      return rest;
    }
    case 'toy_i_have_a':
      return clean.replace(/^(?:i\s+)?(?:have|hav|has|hve)\s*(?:a|an|the)?\s*/i, '').trim();
    case 'toy_i_play_with_it':
      return clean.replace(/^(?:i\s+)?(?:play|ply|pla)\s*(?:with\s*)?(?:it\s*)?/i, '').trim();
    default:
      return '';
  }
}

export interface ReadMineCheckResult {
  status: 'empty' | 'ok' | 'unreadable';
  unreadableWord?: string;
}

const READ_MINE_CONTRACTIONS = new Set([
  "it's",
  "i'm",
  "don't",
  "doesn't",
  "didn't",
  "can't",
  "couldn't",
  "won't",
  "wouldn't",
  "shouldn't",
  "isn't",
  "aren't",
  "wasn't",
  "weren't",
  "haven't",
  "hasn't",
  "hadn't",
  "we're",
  "they're",
  "you're",
  "he's",
  "she's",
  "that's",
  "what's",
  "who's",
  "where's",
  "there's",
  "here's",
  "let's",
  "i'll",
  "you'll",
  "he'll",
  "she'll",
  "it'll",
  "we'll",
  "they'll",
  "i've",
  "you've",
  "we've",
  "they've",
  "i'd",
  "you'd",
  "he'd",
  "she'd",
  "we'd",
  "they'd",
  "o'clock",
]);

const CONTRACTION_SUFFIXES = new Set(['s', 'm', 're', 've', 'll', 'd', 't']);

function isSingleDictionaryWord(word: string, topicId: TopicId): boolean {
  if (!word) return false;
  if (word.length === 1) {
    return word === 'i' || word === 'a';
  }
  return FULL_ENGLISH_DICTIONARY.has(word) || TOPIC_ALLOWED_WORDS[topicId].has(word);
}

function isReadableToken(strippedToken: string, topicId: TopicId): boolean {
  // Allow numbers like 1, 2, 10
  if (/^\d+$/.test(strippedToken)) {
    return true;
  }

  if (!/^[a-zA-Z']+$/.test(strippedToken)) {
    return false;
  }

  const lower = strippedToken.toLowerCase();

  if (READ_MINE_CONTRACTIONS.has(lower)) {
    return true;
  }

  if (lower.includes("'")) {
    // Handle n't negative contractions like isn't, doesn't, hadn't
    if (lower.endsWith("n't") && lower.length > 3) {
      const base = lower.slice(0, -3);
      return isSingleDictionaryWord(base, topicId);
    }

    const parts = lower.split("'").filter(Boolean);
    if (parts.length !== 2) {
      return false;
    }
    const [base, suffix] = parts;
    if (!isSingleDictionaryWord(base, topicId)) {
      return false;
    }
    return CONTRACTION_SUFFIXES.has(suffix) || isSingleDictionaryWord(suffix, topicId);
  }

  return isSingleDictionaryWord(lower, topicId);
}

export function checkReadMineText(
  text: string,
  topicId: TopicId
): ReadMineCheckResult {
  const trimmed = text.trim();
  if (!trimmed) {
    return { status: 'empty' };
  }

  const rawTokens = trimmed.split(/\s+/).filter(Boolean);
  let hasReadableToken = false;

  for (const rawTok of rawTokens) {
    const normalized = rawTok.replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
    const stripped = normalized.replace(/^[.,!?"'():;]+|[.,!?"'():;]+$/g, '');
    if (!stripped) continue;

    if (!isReadableToken(stripped, topicId)) {
      return { status: 'unreadable', unreadableWord: stripped };
    }
    hasReadableToken = true;
  }

  if (!hasReadableToken) {
    return { status: 'unreadable', unreadableWord: trimmed };
  }

  return { status: 'ok' };
}

export type Step2ProblemKind =
  | 'missing'
  | 'word'
  | 'spelling'
  | 'capital'
  | 'period'
  | 'unreadable';

export interface Step2ShortBubble {
  kind: Step2ProblemKind;
  sentenceIndex: 0 | 1 | 2 | null;
  messageEn: string;
  messageKo: string;
}

export function makeStep2ShortBubble(
  kind: Step2ProblemKind,
  sentenceIndex: 0 | 1 | 2 | null
): Step2ShortBubble {
  const idx = sentenceIndex ?? 0;
  const num = (['①', '②', '③'] as const)[idx];
  switch (kind) {
    case 'missing':
      return {
        kind,
        sentenceIndex,
        messageEn: `Sentence ${num} is missing! Can you write it? 🦕`,
        messageKo: `${num} 문장이 없어요. 써 볼까요?`,
      };
    case 'word':
      return {
        kind,
        sentenceIndex,
        messageEn: `Check your sentence ${num} again! 🔍`,
        messageKo: `${num} 문장을 다시 확인해 볼까요?`,
      };
    case 'spelling':
      return {
        kind,
        sentenceIndex,
        messageEn: `Check the spelling in sentence ${num}! 🔤`,
        messageKo: `${num} 문장의 철자를 확인해 볼까요?`,
      };
    case 'capital':
      return {
        kind,
        sentenceIndex,
        messageEn: 'Does each sentence start with a big letter?',
        messageKo: '문장이 대문자로 시작하나요?',
      };
    case 'period':
      return {
        kind,
        sentenceIndex,
        messageEn: "Don't forget the dot at the end! ⏺",
        messageKo: '문장 끝에 마침표를 찍었나요?',
      };
    case 'unreadable':
      return {
        kind,
        sentenceIndex,
        messageEn: "Hmm, I can't read this word. Try again! 🦕",
        messageKo: '이 단어는 읽을 수 없어요. 다시 써 볼까요?',
      };
  }
}

export interface WritingCompleteResult {
  complete: boolean;
  requiredSentences: [string, string, string];
  sentencePassed: [boolean, boolean, boolean];
  matchedRequiredWords: [string | null, string | null, string | null];
  correctCount: number;
  missingRowIndex: number | null;
  firstProblem: DinoHintResponse | null;
  shortBubble: Step2ShortBubble | null;
}

export function isWritingComplete(
  boxText: string,
  topic: TopicConfig,
  basketWords: string[] = []
): WritingCompleteResult {
  const topicId = topic.id;
  const defs = TOPIC_TARGET_DEFINITIONS[topicId];

  // Clean ONLY by trimming and collapsing multiple spaces; preserve capitals & periods
  const cleanedBox = boxText.trim().replace(/\s+/g, ' ');
  const rawSentences = cleanedBox
    ? cleanedBox
        .split(/(?<=[.!?])\s*/)
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const requiredList: string[] = [];
  const passedList: boolean[] = [];
  const matchedWords: Array<string | null> = [];

  for (const def of defs) {
    const chosenWord = getChosenWordForTarget(def.id, basketWords);
    if (chosenWord) {
      const requiredSentence = `${def.starterPrefix} ${chosenWord}.`;
      requiredList.push(requiredSentence);
      const exactMatch = rawSentences.some((s) => s === requiredSentence);
      passedList.push(exactMatch);
      matchedWords.push(exactMatch ? chosenWord : null);
    } else {
      const allowedWords = TARGET_ROW_CARD_WORDS[def.id];
      requiredList.push(`${def.starterPrefix} ${allowedWords[0]}.`);
      const matchedWord =
        allowedWords.find((w) =>
          rawSentences.some((s) => s === `${def.starterPrefix} ${w}.`)
        ) ?? null;
      passedList.push(matchedWord !== null);
      matchedWords.push(matchedWord);
    }
  }

  const sentencePassed: [boolean, boolean, boolean] = [
    Boolean(passedList[0]),
    Boolean(passedList[1]),
    Boolean(passedList[2]),
  ];
  const matchedRequiredWords: [string | null, string | null, string | null] = [
    matchedWords[0] ?? null,
    matchedWords[1] ?? null,
    matchedWords[2] ?? null,
  ];
  const requiredSentences: [string, string, string] = [
    requiredList[0] || '',
    requiredList[1] || '',
    requiredList[2] || '',
  ];
  const correctCount = sentencePassed.filter(Boolean).length;
  const allThreeExact = correctCount === 3;

  const readCheck = checkReadMineText(cleanedBox, topicId);
  const allWordsReadable = readCheck.status === 'ok';
  const complete = allThreeExact && allWordsReadable;

  let missingRowIndex: number | null = null;
  for (let i = 0; i < sentencePassed.length; i++) {
    if (!sentencePassed[i]) {
      missingRowIndex = i;
      break;
    }
  }

  let firstProblem: DinoHintResponse | null = null;
  let shortBubble: Step2ShortBubble | null = null;

  if (!complete) {
    if (!allThreeExact) {
      const issue = findFirstStep2Issue(cleanedBox, topic, basketWords, ['', '', ''], 2);
      if (issue) {
        firstProblem = issue.hint;
        shortBubble = makeStep2ShortBubble(issue.kind, issue.sentenceIndex);
      } else {
        const failIdx = sentencePassed.findIndex((p) => !p);
        const safeIdx = (failIdx >= 0 && failIdx <= 2 ? failIdx : 0) as 0 | 1 | 2;
        const def = defs[safeIdx];
        const expectedSentence = requiredSentences[safeIdx];
        const isEx = getStep2ExampleSentence(topicId);
        const ordEn = ['first', 'second', 'third'][safeIdx] || 'first';
        const ordKo = ['첫 번째', '두 번째', '세 번째'][safeIdx] || '첫 번째';
        const hasCaseOnlyMismatch = rawSentences.some(
          (s) => s.toLowerCase() === expectedSentence.toLowerCase()
        );
        const fallbackKind: Step2ProblemKind = hasCaseOnlyMismatch ? 'capital' : 'word';
        shortBubble = makeStep2ShortBubble(fallbackKind, safeIdx);
        firstProblem = {
          targetSentence: cleanedBox,
          targetPart: expectedSentence,
          issueType: hasCaseOnlyMismatch ? 'capital' : 'meaning',
          praiseEn: 'Good try! 🐾',
          fixEn: `Look at the ${ordEn} sentence.`,
          questionEn: `Can you write "${expectedSentence}"?`,
          praiseKo: '좋은 시도예요! 🐾',
          fixKo: `${ordKo} 문장을 확인해 볼까요?`,
          questionKo: `"${expectedSentence}" 문장을 정확히 써 볼까요?`,
          hint2En: `Check every letter, capital, and period: "${expectedSentence}"`,
          hint2Ko: `글자, 대문자, 마침표(.)를 모두 확인해 보세요!`,
          hint2SuggestedWords: [getChosenWordForTarget(def.id, basketWords) || TARGET_ROW_CARD_WORDS[def.id][0]],
          hint3PatternEn: isEx.en,
          hint3PatternKo: isEx.ko,
          hint3Emoji: isEx.emoji,
          hint3Keyword: isEx.kw,
          fallback: true,
        };
      }
    } else if (readCheck.status === 'unreadable' && readCheck.unreadableWord) {
      const isEx = getStep2ExampleSentence(topicId);
      const badWord = readCheck.unreadableWord;
      const badSentence =
        rawSentences.find((s) => checkReadMineText(s, topicId).status === 'unreadable') ||
        cleanedBox;
      shortBubble = makeStep2ShortBubble('unreadable', null);
      firstProblem = {
        targetSentence: badSentence,
        targetPart: badWord,
        issueType: 'spelling',
        praiseEn: 'Nice target sentences! 🌟',
        fixEn: 'Take a close look at this word.',
        questionEn: 'Can you fix it yourself?',
        praiseKo: '세 목표 문장을 잘 썼어요! 🌟',
        fixKo: '반짝이는 단어를 자세히 살펴보세요.',
        questionKo: '이 단어는 읽을 수 없어요. 다시 써 볼까요?',
        hint2En: "Hmm, I can't read this word. Try again! 🦕",
        hint2Ko: '이 단어는 읽을 수 없어요. 다시 써 볼까요?',
        hint2SuggestedWords: [],
        hint3PatternEn: isEx.en,
        hint3PatternKo: isEx.ko,
        hint3Emoji: isEx.emoji,
        hint3Keyword: isEx.kw,
        fallback: true,
      };
    }
  }

  return {
    complete,
    requiredSentences,
    sentencePassed,
    matchedRequiredWords,
    correctCount,
    missingRowIndex,
    firstProblem,
    shortBubble,
  };
}

function getStep2ExampleSentence(topicId: TopicId): {
  en: string;
  ko: string;
  emoji: string;
  kw: string;
} {
  if (topicId === 'favorite-food') {
    return { en: 'The milk is cold.', ko: '우유는 차가워요.', emoji: '🥛', kw: 'is' };
  }
  if (topicId === 'favorite-toy') {
    return { en: 'I have a hat.', ko: '나는 모자가 있어요.', emoji: '🧢', kw: 'a' };
  }
  return { en: 'The sun is hot.', ko: '태양은 뜨거워요.', emoji: '☀️', kw: 'is' };
}

function getStep2MissingSentenceConfig(
  targetId: TargetSentenceId,
  suggestedWords: string[]
): {
  fixEn: string;
  fixKo: string;
  questionEn: string;
  questionKo: string;
  hint2En: string;
  hint2Ko: string;
  hint3PatternEn: string;
  hint3PatternKo: string;
  hint3Emoji: string;
  hint3Keyword: string;
  suggestions: string[];
} {
  const suggestions = suggestedWords.slice(0, 3);
  switch (targetId) {
    case 'animal_i_like_my':
      return {
        fixEn: 'One sentence is missing: I like my.',
        fixKo: '첫 번째 목표 문장(I like my)이 빠져 있어요.',
        questionEn: 'What animal do you like?',
        questionKo: '어떤 동물을 좋아하는지 써 볼까요?',
        hint2En: 'Write a sentence starting with "I like my".',
        hint2Ko: '"I like my"로 시작하는 문장을 써 보세요!',
        hint3PatternEn: 'I like my friend.',
        hint3PatternKo: '나는 내 친구를 좋아해요.',
        hint3Emoji: '🤝',
        hint3Keyword: 'like my',
        suggestions,
      };
    case 'animal_it_is':
      return {
        fixEn: 'One sentence is missing: It is.',
        fixKo: '두 번째 목표 문장(It is)이 빠져 있어요.',
        questionEn: 'What is your animal like?',
        questionKo: '그 동물이 어떤 모습인지 써 볼까요?',
        hint2En: 'Write a sentence starting with "It is".',
        hint2Ko: '"It is"로 시작하는 문장을 써 보세요!',
        hint3PatternEn: 'The sun is hot.',
        hint3PatternKo: '태양은 뜨거워요.',
        hint3Emoji: '☀️',
        hint3Keyword: 'is',
        suggestions,
      };
    case 'animal_it_can':
      return {
        fixEn: 'One sentence is missing: It can.',
        fixKo: '세 번째 목표 문장(It can)이 빠져 있어요.',
        questionEn: 'What can your animal do?',
        questionKo: '그 동물이 무엇을 할 수 있는지 써 볼까요?',
        hint2En: 'Write a sentence starting with "It can".',
        hint2Ko: '"It can"으로 시작하는 문장을 써 보세요!',
        hint3PatternEn: 'A fish can swim.',
        hint3PatternKo: '물고기는 수영할 수 있어요.',
        hint3Emoji: '🐟',
        hint3Keyword: 'can',
        suggestions,
      };
    case 'food_i_like':
      return {
        fixEn: 'One sentence is missing: I like.',
        fixKo: '첫 번째 목표 문장(I like)이 빠져 있어요.',
        questionEn: 'What food do you like?',
        questionKo: '어떤 음식을 좋아하는지 써 볼까요?',
        hint2En: 'Write a sentence starting with "I like".',
        hint2Ko: '"I like"로 시작하는 문장을 써 보세요!',
        hint3PatternEn: 'I like sunny days.',
        hint3PatternKo: '나는 맑은 날을 좋아해요.',
        hint3Emoji: '☀️',
        hint3Keyword: 'like',
        suggestions,
      };
    case 'food_it_is':
      return {
        fixEn: 'One sentence is missing: It is.',
        fixKo: '두 번째 목표 문장(It is)이 빠져 있어요.',
        questionEn: 'What is your food like?',
        questionKo: '그 음식이 어떤 맛이나 느낌인지 써 볼까요?',
        hint2En: 'Write a sentence starting with "It is".',
        hint2Ko: '"It is"로 시작하는 문장을 써 보세요!',
        hint3PatternEn: 'The milk is cold.',
        hint3PatternKo: '우유는 차가워요.',
        hint3Emoji: '🥛',
        hint3Keyword: 'is',
        suggestions,
      };
    case 'food_i_eat_with':
      return {
        fixEn: 'One sentence is missing: I eat it with.',
        fixKo: '세 번째 목표 문장(I eat it with)이 빠져 있어요.',
        questionEn: 'Who do you eat it with?',
        questionKo: '누구와 함께 먹는지 써 볼까요?',
        hint2En: 'Write a sentence starting with "I eat it with".',
        hint2Ko: '"I eat it with"로 시작하는 문장을 써 보세요!',
        hint3PatternEn: 'I eat lunch with my friend.',
        hint3PatternKo: '나는 친구와 점심을 먹어요.',
        hint3Emoji: '🍱',
        hint3Keyword: 'with',
        suggestions,
      };
    case 'toy_i_have_a':
      return {
        fixEn: 'One sentence is missing: I have a.',
        fixKo: '첫 번째 목표 문장(I have a)이 빠져 있어요.',
        questionEn: 'What toy do you have?',
        questionKo: '어떤 장난감을 가지고 있는지 써 볼까요?',
        hint2En: 'Write a sentence starting with "I have a".',
        hint2Ko: '"I have a"로 시작하는 문장을 써 보세요!',
        hint3PatternEn: 'I have a hat.',
        hint3PatternKo: '나는 모자가 있어요.',
        hint3Emoji: '🧢',
        hint3Keyword: 'a',
        suggestions,
      };
    case 'toy_it_is':
      return {
        fixEn: 'One sentence is missing: It is.',
        fixKo: '두 번째 목표 문장(It is)이 빠져 있어요.',
        questionEn: 'What is your toy like?',
        questionKo: '그 장난감이 어떤 모습인지 써 볼까요?',
        hint2En: 'Write a sentence starting with "It is".',
        hint2Ko: '"It is"로 시작하는 문장을 써 보세요!',
        hint3PatternEn: 'The sun is hot.',
        hint3PatternKo: '태양은 뜨거워요.',
        hint3Emoji: '☀️',
        hint3Keyword: 'is',
        suggestions,
      };
    case 'toy_i_play_with_it':
    default:
      return {
        fixEn: 'One sentence is missing: I play with it.',
        fixKo: '세 번째 목표 문장(I play with it)이 빠져 있어요.',
        questionEn: 'When or where do you play?',
        questionKo: '언제 또는 어디서 노는지 써 볼까요?',
        hint2En: 'Write a sentence starting with "I play with it".',
        hint2Ko: '"I play with it"로 시작하는 문장을 써 보세요!',
        hint3PatternEn: 'I play with it at the park.',
        hint3PatternKo: '나는 공원에서 그것으로 놀아요.',
        hint3Emoji: '🌳',
        hint3Keyword: 'with it',
        suggestions,
      };
  }
}

function isTokenRealEnglishWord(rawWord: string, topicId: TopicId): boolean {
  const normalized = rawWord.replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
  const stripped = normalized.replace(/^[.,!?"'():;]+|[.,!?"'():;]+$/g, '');
  if (!stripped) return true;
  const lower = stripped.toLowerCase();
  if (COMMON_TYPOS[lower]) return false;
  return isReadableToken(stripped, topicId);
}

/**
 * Deterministic app-code hint engine for Step 2 (Write).
 * Checks ONLY the 3 target sentences (extra sentences are allowed and NOT checked)
 * in strict priority order:
 * 1) missing sentence -> 2) wrong or missing word -> 3) spelling -> 4) capital letter -> 5) period.
 * Returns null when all 3 target sentences are strictly correct (3 / 3 ✓).
 */
interface Step2IssueResult {
  hint: DinoHintResponse;
  kind: Step2ProblemKind;
  sentenceIndex: 0 | 1 | 2;
}

export function findFirstStep2Hint(
  fullText: string,
  topic: TopicConfig,
  basketWords: string[] = [],
  frameSlots: [string, string, string] = ['', '', ''],
  level: DinoLevel = 1
): DinoHintResponse | null {
  return findFirstStep2Issue(fullText, topic, basketWords, frameSlots, level)?.hint ?? null;
}

function findFirstStep2Issue(
  fullText: string,
  topic: TopicConfig,
  basketWords: string[] = [],
  _frameSlots: [string, string, string] = ['', '', ''],
  _level: DinoLevel = 1
): Step2IssueResult | null {
  const topicId = topic.id;
  const defs = TOPIC_TARGET_DEFINITIONS[topicId];
  const evalRes = evaluateTopicTargetSentences(fullText, topicId, basketWords);
  if (evalRes.correctCount === 3) {
    return null;
  }

  const sentences = splitSentences(fullText);
  const lastSentence = sentences[sentences.length - 1] || fullText.trim();
  const hasExtraSentences = evalRes.extraSentences.length > 0;
  const ordEnList = ['first', 'second', 'third'];
  const ordKoList = ['첫 번째', '두 번째', '세 번째'];
  const isEx = getStep2ExampleSentence(topicId);

  // Tier 1: Missing target sentence (① -> ② -> ③)
  for (let idx = 0; idx < defs.length; idx++) {
    const def = defs[idx];
    const status = evalRes.statuses[idx];
    if (!status.found) {
      const chosen = getChosenWordForTarget(def.id, basketWords);
      const suggested = chosen ? [chosen] : basketWords.length > 0 ? basketWords : TARGET_ROW_CARD_WORDS[def.id];
      const cfg = getStep2MissingSentenceConfig(def.id, suggested);
      return {
        kind: 'missing',
        sentenceIndex: idx as 0 | 1 | 2,
        hint: {
          targetSentence: lastSentence,
          targetPart: lastSentence,
          issueType: 'missing',
          praiseEn: fullText.trim()
            ? hasExtraSentences
              ? 'Love your extra sentence too! 🌟'
              : 'You wrote great ideas! 🐾'
            : "Let's write 3 sentences together! 🦕",
          fixEn: cfg.fixEn,
          questionEn: cfg.questionEn,
          praiseKo: fullText.trim()
            ? hasExtraSentences
              ? '추가로 쓴 문장도 정말 멋져요! 🌟'
              : '멋진 생각을 잘 썼어요! 🐾'
            : '세 문장을 함께 써 볼까요? 🦕',
          fixKo: cfg.fixKo,
          questionKo: cfg.questionKo,
          hint2En: cfg.hint2En,
          hint2Ko: cfg.hint2Ko,
          hint2SuggestedWords: cfg.suggestions,
          hint3PatternEn: cfg.hint3PatternEn,
          hint3PatternKo: cfg.hint3PatternKo,
          hint3Emoji: cfg.hint3Emoji,
          hint3Keyword: cfg.hint3Keyword,
          fallback: true,
        },
      };
    }
  }

  // Tier 2: Wrong or missing word inside one of the 3 target sentences
  for (let idx = 0; idx < defs.length; idx++) {
    const def = defs[idx];
    const status = evalRes.statuses[idx];
    if (status.correct) continue;

    const s = status.matchedSentence;
    const targetId = def.id;
    const ordEn = ordEnList[idx] ?? `#${idx + 1}`;
    const ordKo = ordKoList[idx] ?? `${idx + 1}번째`;
    const clean = s.replace(/[.!?]+$/, '').replace(/\s+/g, ' ').trim();
    const words = clean.split(/\s+/).filter(Boolean);
    const lowerWords = words.map((w) => w.toLowerCase());
    const chosenWord = getChosenWordForTarget(targetId, basketWords);
    const expectedWords = chosenWord ? [chosenWord] : TARGET_ROW_CARD_WORDS[targetId];
    const praiseEn = hasExtraSentences ? 'Love your extra sentence too! 🌟' : 'Great ideas in your story! 🐾';
    const praiseKo = hasExtraSentences ? '추가로 쓴 문장도 정말 멋져요! 🌟' : '멋진 생각을 잘 썼어요! 🐾';

    // 2a. Single-word fragment
    if (words.length === 1) {
      const only = lowerWords[0] || '';
      const isAction = ACTION_WORDS.has(only);
      return {
        kind: 'word',
        sentenceIndex: idx as 0 | 1 | 2,
        hint: {
          targetSentence: s,
          targetPart: clean || s,
          issueType: 'meaning',
          praiseEn,
          fixEn: `Look at the ${ordEn} sentence.`,
          questionEn: isAction ? 'Who can do this action?' : 'Can you make a full sentence?',
          praiseKo,
          fixKo: `${ordKo} 문장을 볼까요?`,
          questionKo: isAction ? '누가 할 수 있는지 앞말을 넣어 볼까요?' : '완전한 문장으로 써 볼까요?',
          hint2En: isAction
            ? 'Try adding "It can" before your action word!'
            : `Start with "${def.starterPrefix}"!`,
          hint2Ko: isAction
            ? '동작 단어 앞에 "It can"을 넣어 볼까요?'
            : `"${def.starterPrefix}"(으)로 시작해 보세요!`,
          hint2SuggestedWords: isAction ? ['It can'] : [def.starterPrefix],
          hint3PatternEn: isAction ? 'A fish can swim.' : isEx.en,
          hint3PatternKo: isAction ? '물고기는 수영할 수 있어요.' : isEx.ko,
          hint3Emoji: isAction ? '🐟' : isEx.emoji,
          hint3Keyword: isAction ? 'can' : isEx.kw,
          fallback: true,
        },
      };
    }

    // 2b. Truncated starter like "t is hot." or "ti is hot."
    if (words.length >= 2 && /^(t|ti)$/i.test(lowerWords[0])) {
      return {
        kind: 'word',
        sentenceIndex: idx as 0 | 1 | 2,
        hint: {
          targetSentence: s,
          targetPart: words[0],
          issueType: 'meaning',
          praiseEn,
          fixEn: 'Look at the glowing word.',
          questionEn: "Did a letter fall off 'It'?",
          praiseKo,
          fixKo: '반짝이는 단어를 볼까요?',
          questionKo: "'It'에서 앞 글자가 빠졌을까요?",
          hint2En: 'Check the first word! Did you mean "It"?',
          hint2Ko: '첫 번째 단어를 보세요! "It"을 쓰려고 했나요?',
          hint2SuggestedWords: ['It'],
          hint3PatternEn: isEx.en,
          hint3PatternKo: isEx.ko,
          hint3Emoji: isEx.emoji,
          hint3Keyword: 'is',
          fallback: true,
        },
      };
    }

    // 2c. Missing subject at start ("is hot.", "like chicken.", "eat it with my dad.")
    if (
      words.length >= 2 &&
      /^(is|are|am|can|have|has|like|likes|eat|play)$/i.test(lowerWords[0])
    ) {
      return {
        kind: 'word',
        sentenceIndex: idx as 0 | 1 | 2,
        hint: {
          targetSentence: s,
          targetPart: words[0],
          issueType: 'meaning',
          praiseEn,
          fixEn: `Look at the ${ordEn} sentence.`,
          questionEn: 'Who goes at the start?',
          praiseKo,
          fixKo: `${ordKo} 문장을 볼까요?`,
          questionKo: '문장 맨 앞에 누가 빠졌을까요?',
          hint2En: 'Start your sentence with "It" or "I"!',
          hint2Ko: '문장 맨 앞에 "It" 또는 "I"를 넣어 볼까요?',
          hint2SuggestedWords: ['It', 'I'],
          hint3PatternEn: isEx.en,
          hint3PatternKo: isEx.ko,
          hint3Emoji: isEx.emoji,
          hint3Keyword: isEx.kw,
          fallback: true,
        },
      };
    }

    // 2d. Missing linking/frame word inside target pattern
    if (
      targetId === 'animal_i_like_my' &&
      /^i\s+(like|lik|likes|lke|liik|likee)\s+/i.test(clean) &&
      !/^i\s+(like|lik|likes|lke|liik|likee)\s+my\b/i.test(clean)
    ) {
      return {
        kind: 'word',
        sentenceIndex: idx as 0 | 1 | 2,
        hint: {
          targetSentence: s,
          targetPart: words[2] || s,
          issueType: 'meaning',
          praiseEn,
          fixEn: `Look at the ${ordEn} sentence.`,
          questionEn: 'What little word goes before it?',
          praiseKo,
          fixKo: `${ordKo} 문장을 볼까요?`,
          questionKo: '단어 앞에 어떤 짧은 말이 들어가야 할까요?',
          hint2En: 'Try adding "my" after "I like"!',
          hint2Ko: '"I like" 뒤에 "my"를 넣어 볼까요?',
          hint2SuggestedWords: ['my'],
          hint3PatternEn: 'I like my friend.',
          hint3PatternKo: '나는 내 친구를 좋아해요.',
          hint3Emoji: '🤝',
          hint3Keyword: 'like my',
          fallback: true,
        },
      };
    }

    if (targetId === 'food_i_eat_with' && !/\bwith\b/i.test(clean)) {
      return {
        kind: 'word',
        sentenceIndex: idx as 0 | 1 | 2,
        hint: {
          targetSentence: s,
          targetPart: s,
          issueType: 'meaning',
          praiseEn,
          fixEn: `Look at the ${ordEn} sentence.`,
          questionEn: 'What little words are missing?',
          praiseKo,
          fixKo: `${ordKo} 문장을 볼까요?`,
          questionKo: '중간에 어떤 짧은 말들이 빠졌을까요?',
          hint2En: 'Check the pattern: "I eat it with ___."',
          hint2Ko: '"I eat it with ___." 문장 틀을 확인해 보세요!',
          hint2SuggestedWords: ['it with'],
          hint3PatternEn: 'I eat lunch with my friend.',
          hint3PatternKo: '나는 친구와 점심을 먹어요.',
          hint3Emoji: '🍱',
          hint3Keyword: 'with',
          fallback: true,
        },
      };
    }

    if (targetId === 'food_i_eat_with' && /\beat\s+with\b/i.test(clean) && !/\beat\s+it\s+with\b/i.test(clean)) {
      return {
        kind: 'word',
        sentenceIndex: idx as 0 | 1 | 2,
        hint: {
          targetSentence: s,
          targetPart: s,
          issueType: 'meaning',
          praiseEn,
          fixEn: `Look at the ${ordEn} sentence.`,
          questionEn: 'What little word goes after eat?',
          praiseKo,
          fixKo: `${ordKo} 문장을 볼까요?`,
          questionKo: '"eat" 뒤에 어떤 짧은 단어가 빠졌을까요?',
          hint2En: 'Check the pattern: "I eat it with ___."',
          hint2Ko: '"eat" 뒤에 "it"을 넣어 볼까요?',
          hint2SuggestedWords: ['it'],
          hint3PatternEn: 'I eat lunch with my friend.',
          hint3PatternKo: '나는 친구와 점심을 먹어요.',
          hint3Emoji: '🍱',
          hint3Keyword: 'with',
          fallback: true,
        },
      };
    }

    if (targetId === 'toy_i_have_a' && !/^i\s+\S+\s+a\b/i.test(clean)) {
      return {
        kind: 'word',
        sentenceIndex: idx as 0 | 1 | 2,
        hint: {
          targetSentence: s,
          targetPart: s,
          issueType: 'meaning',
          praiseEn,
          fixEn: `Look at the ${ordEn} sentence.`,
          questionEn: 'What tiny word goes after have?',
          praiseKo,
          fixKo: `${ordKo} 문장을 볼까요?`,
          questionKo: '"have" 뒤에 어떤 짧은 단어가 들어갈까요?',
          hint2En: 'Try adding "a" after "I have"!',
          hint2Ko: '"I have" 뒤에 "a"를 넣어 볼까요?',
          hint2SuggestedWords: ['a'],
          hint3PatternEn: 'I have a hat.',
          hint3PatternKo: '나는 모자가 있어요.',
          hint3Emoji: '🧢',
          hint3Keyword: 'a',
          fallback: true,
        },
      };
    }

    if (targetId === 'toy_i_play_with_it' && !/\bwith\s+it\b/i.test(clean)) {
      return {
        kind: 'word',
        sentenceIndex: idx as 0 | 1 | 2,
        hint: {
          targetSentence: s,
          targetPart: s,
          issueType: 'meaning',
          praiseEn,
          fixEn: `Look at the ${ordEn} sentence.`,
          questionEn: 'What words are missing after play?',
          praiseKo,
          fixKo: `${ordKo} 문장을 볼까요?`,
          questionKo: '"play" 뒤에 어떤 말이 빠졌을까요?',
          hint2En: 'Try adding "with it" after "I play"!',
          hint2Ko: '"I play" 뒤에 "with it"을 넣어 볼까요?',
          hint2SuggestedWords: ['with it'],
          hint3PatternEn: 'I play with it at the park.',
          hint3PatternKo: '나는 공원에서 그것으로 놀아요.',
          hint3Emoji: '🌳',
          hint3Keyword: 'with it',
          fallback: true,
        },
      };
    }

    if (
      targetId === 'animal_it_can' &&
      lowerWords.length >= 2 &&
      lowerWords[0] === 'it' &&
      ACTION_WORDS.has(lowerWords[1])
    ) {
      return {
        kind: 'word',
        sentenceIndex: idx as 0 | 1 | 2,
        hint: {
          targetSentence: s,
          targetPart: s,
          issueType: 'meaning',
          praiseEn,
          fixEn: `Look at the ${ordEn} sentence.`,
          questionEn: 'What little word goes before the action?',
          praiseKo,
          fixKo: `${ordKo} 문장을 볼까요?`,
          questionKo: '동작 단어 앞에 어떤 짧은 말이 빠졌을까요?',
          hint2En: 'Try adding "can" after "It"!',
          hint2Ko: '"It" 뒤에 "can"을 넣어 볼까요?',
          hint2SuggestedWords: ['can'],
          hint3PatternEn: 'A fish can swim.',
          hint3PatternKo: '물고기는 수영할 수 있어요.',
          hint3Emoji: '🐟',
          hint3Keyword: 'can',
          fallback: true,
        },
      };
    }

    if (
      (targetId === 'animal_it_is' || targetId === 'food_it_is' || targetId === 'toy_it_is') &&
      lowerWords.length >= 2 &&
      lowerWords[0] === 'it' &&
      !['is', 'si', 'iis', 'iss', 'are', 'am'].includes(lowerWords[1])
    ) {
      return {
        kind: 'word',
        sentenceIndex: idx as 0 | 1 | 2,
        hint: {
          targetSentence: s,
          targetPart: s,
          issueType: 'meaning',
          praiseEn,
          fixEn: `Look at the ${ordEn} sentence.`,
          questionEn: 'What little word is missing?',
          praiseKo,
          fixKo: `${ordKo} 문장을 볼까요?`,
          questionKo: '중간에 어떤 짧은 단어가 빠졌을까요?',
          hint2En: 'Try adding "is" after "It"!',
          hint2Ko: '"It" 뒤에 "is"를 넣어 볼까요?',
          hint2SuggestedWords: ['is'],
          hint3PatternEn: isEx.en,
          hint3PatternKo: isEx.ko,
          hint3Emoji: isEx.emoji,
          hint3Keyword: isEx.kw,
          fallback: true,
        },
      };
    }

    // 2e. Subject-verb / modal mismatch with real words
    if (
      words.length >= 2 &&
      lowerWords[0] === 'i' &&
      ['likes', 'loves', 'has', 'eats', 'plays', 'runs', 'jumps', 'swims', 'flies', 'is'].includes(
        lowerWords[1]
      )
    ) {
      return {
        kind: 'word',
        sentenceIndex: idx as 0 | 1 | 2,
        hint: {
          targetSentence: s,
          targetPart: words[1],
          issueType: 'meaning',
          praiseEn,
          fixEn: 'Look at the glowing word.',
          questionEn: "With 'I', check this word!",
          praiseKo,
          fixKo: '반짝이는 단어를 볼까요?',
          questionKo: "'I' 뒤에는 어떤 모양이 맞을까요?",
          hint2En: `Check "${words[1]}" after "I"!`,
          hint2Ko: `"I" 뒤에 나오는 "${words[1]}"을 알맞게 고쳐 볼까요?`,
          hint2SuggestedWords: [def.starterPrefix.split(' ')[1] || ''],
          hint3PatternEn: 'I like my friend.',
          hint3PatternKo: '나는 내 친구를 좋아해요.',
          hint3Emoji: '🤝',
          hint3Keyword: 'like',
          fallback: true,
        },
      };
    }

    if (words.length >= 2 && lowerWords[0] === 'it' && ['are', 'am'].includes(lowerWords[1])) {
      return {
        kind: 'word',
        sentenceIndex: idx as 0 | 1 | 2,
        hint: {
          targetSentence: s,
          targetPart: words[1],
          issueType: 'meaning',
          praiseEn,
          fixEn: 'Look at the glowing word.',
          questionEn: "What little word goes with 'It'?",
          praiseKo,
          fixKo: '반짝이는 단어를 볼까요?',
          questionKo: "'It' 뒤에는 어떤 짧은 말이 올까요?",
          hint2En: 'With "It", try "is" instead!',
          hint2Ko: '"It" 뒤에는 "is"를 써 보세요!',
          hint2SuggestedWords: ['is'],
          hint3PatternEn: isEx.en,
          hint3PatternKo: isEx.ko,
          hint3Emoji: isEx.emoji,
          hint3Keyword: 'is',
          fallback: true,
        },
      };
    }

    if (
      words.length >= 3 &&
      lowerWords[0] === 'it' &&
      lowerWords[1] === 'is' &&
      ACTION_WORDS.has(lowerWords[2])
    ) {
      return {
        kind: 'word',
        sentenceIndex: idx as 0 | 1 | 2,
        hint: {
          targetSentence: s,
          targetPart: words[1],
          issueType: 'meaning',
          praiseEn,
          fixEn: 'Look at the glowing word.',
          questionEn: "Use 'is' or 'can' here?",
          praiseKo,
          fixKo: '반짝이는 단어를 볼까요?',
          questionKo: "동작 앞에는 'is'와 'can' 중 무엇이 맞을까요?",
          hint2En: 'For an action, try "It can" instead of "It is"!',
          hint2Ko: '할 수 있는 동작 앞에는 "It can"을 써 보세요!',
          hint2SuggestedWords: ['can'],
          hint3PatternEn: 'A fish can swim.',
          hint3PatternKo: '물고기는 수영할 수 있어요.',
          hint3Emoji: '🐟',
          hint3Keyword: 'can',
          fallback: true,
        },
      };
    }

    if (
      words.length >= 3 &&
      lowerWords[1] === 'can' &&
      (lowerWords[2] === 'to' ||
        ['runs', 'jumps', 'swims', 'flies', 'eats', 'plays', 'walks', 'sings'].includes(
          lowerWords[2]
        ))
    ) {
      return {
        kind: 'word',
        sentenceIndex: idx as 0 | 1 | 2,
        hint: {
          targetSentence: s,
          targetPart: words[2],
          issueType: 'meaning',
          praiseEn,
          fixEn: 'Look at the glowing word.',
          questionEn: "After 'can', check this word!",
          praiseKo,
          fixKo: '반짝이는 단어를 볼까요?',
          questionKo: "'can' 뒤에는 원래 모양의 단어가 와요!",
          hint2En: 'Say "It can" + base word (no -s, no "to")!',
          hint2Ko: '"It can" 뒤에는 -s나 "to" 없이 원래 단어를 써 보세요!',
          hint2SuggestedWords: expectedWords.slice(0, 3),
          hint3PatternEn: 'A fish can swim.',
          hint3PatternKo: '물고기는 수영할 수 있어요.',
          hint3Emoji: '🐟',
          hint3Keyword: 'swim',
          fallback: true,
        },
      };
    }

    // 2f. Missing blank word (empty blank)
    const blankText = extractSentenceBlankText(s, targetId);
    if (!blankText) {
      const cfg = getStep2MissingSentenceConfig(targetId, expectedWords);
      return {
        kind: 'word',
        sentenceIndex: idx as 0 | 1 | 2,
        hint: {
          targetSentence: s,
          targetPart: s,
          issueType: 'missing',
          praiseEn,
          fixEn: `Look at the ${ordEn} sentence.`,
          questionEn: 'What word goes in the blank?',
          praiseKo,
          fixKo: `${ordKo} 문장을 볼까요?`,
          questionKo: '빈칸에 어떤 단어가 들어갈까요?',
          hint2En: chosenWord
            ? 'Use the word you picked in your Word Basket! 🧺'
            : 'Pick a word from your Word Basket! 🧺',
          hint2Ko: chosenWord
            ? '단어 바구니에서 골랐던 단어를 넣어 볼까요! 🧺'
            : '단어 바구니에서 단어를 골라 넣어 보세요! 🧺',
          hint2SuggestedWords: expectedWords.slice(0, 3),
          hint3PatternEn: cfg.hint3PatternEn,
          hint3PatternKo: cfg.hint3PatternKo,
          hint3Emoji: cfg.hint3Emoji,
          hint3Keyword: cfg.hint3Keyword,
          fallback: true,
        },
      };
    }

    // 2g. Wrong blank word (only when all tokens in blank are real English words, so typos fall to Tier 3 Spelling)
    const blankTokens = blankText.split(/\s+/).filter(Boolean);
    const allBlankWordsReal =
      blankTokens.length > 0 && blankTokens.every((t) => isTokenRealEnglishWord(t, topicId));
    const normBlank = normalizeBlankText(blankText);
    const matchesExpected = expectedWords.some((ew) => normalizeBlankText(ew) === normBlank);

    if (allBlankWordsReal && !matchesExpected) {
      const cfg = getStep2MissingSentenceConfig(targetId, expectedWords);
      return {
        kind: 'word',
        sentenceIndex: idx as 0 | 1 | 2,
        hint: {
          targetSentence: s,
          targetPart: blankText,
          issueType: 'meaning',
          praiseEn,
          fixEn: 'Take a close look at this word.',
          questionEn: chosenWord ? 'Did you pick this word?' : 'Can you use a basket word?',
          praiseKo,
          fixKo: '반짝이는 단어를 자세히 살펴보세요.',
          questionKo: chosenWord
            ? '연습할 때 골랐던 단어가 맞을까요?'
            : '단어 바구니에 있는 단어로 써 볼까요?',
          hint2En: chosenWord
            ? 'Use the word you picked in your Word Basket! 🧺'
            : 'Pick a word from this row in your Word Basket! 🧺',
          hint2Ko: chosenWord
            ? '단어 바구니에서 내가 고른 단어를 사용해 보세요! 🧺'
            : '이 줄의 단어 바구니에서 단어를 골라 보세요! 🧺',
          hint2SuggestedWords: expectedWords.slice(0, 3),
          hint3PatternEn: cfg.hint3PatternEn,
          hint3PatternKo: cfg.hint3PatternKo,
          hint3Emoji: cfg.hint3Emoji,
          hint3Keyword: cfg.hint3Keyword,
          fallback: true,
        },
      };
    }

    // 2h. Extra or wrong real word in frame prefix (when blank itself matches)
    const prefixLower = def.starterPrefix.toLowerCase();
    const allSentenceWordsReal = words.every((w) => isTokenRealEnglishWord(w, topicId));
    if (
      allSentenceWordsReal &&
      matchesExpected &&
      !clean.toLowerCase().startsWith(`${prefixLower} `)
    ) {
      const prefixWords = def.starterPrefix.split(/\s+/);
      let diffWord = words[0] || s;
      for (let wIdx = 0; wIdx < words.length; wIdx++) {
        if (wIdx >= prefixWords.length || words[wIdx].toLowerCase() !== prefixWords[wIdx].toLowerCase()) {
          diffWord = words[wIdx];
          break;
        }
      }
      return {
        kind: 'word',
        sentenceIndex: idx as 0 | 1 | 2,
        hint: {
          targetSentence: s,
          targetPart: diffWord,
          issueType: 'meaning',
          praiseEn,
          fixEn: `Look at the ${ordEn} sentence.`,
          questionEn: `Does it match "${def.starterPrefix}"?`,
          praiseKo,
          fixKo: `${ordKo} 문장을 볼까요?`,
          questionKo: `"${def.starterPrefix}" 문장 틀과 똑같은지 확인해 볼까요?`,
          hint2En: `Check the starter words: "${def.starterPrefix} ___."`,
          hint2Ko: `문장 시작 부분 "${def.starterPrefix}"을(를) 다시 확인해 보세요!`,
          hint2SuggestedWords: [def.starterPrefix],
          hint3PatternEn: isEx.en,
          hint3PatternKo: isEx.ko,
          hint3Emoji: isEx.emoji,
          hint3Keyword: isEx.kw,
          fallback: true,
        },
      };
    }
  }

  // Tier 3: Spelling mistakes (e.g., "chickern", "hor", "ym", random letters) in any of the 3 target sentences
  for (let idx = 0; idx < defs.length; idx++) {
    const status = evalRes.statuses[idx];
    if (status.correct) continue;

    const s = status.matchedSentence;
    const rawTokens = s.split(/\s+/).filter(Boolean);
    for (const rawTok of rawTokens) {
      const cleaned = rawTok.replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, '');
      if (!cleaned) continue;
      if (!isTokenRealEnglishWord(cleaned, topicId)) {
        const wordClass = classifyWordForStep2(cleaned, topicId);
        const spDiag = classifySpellingMistake(cleaned, topicId);
        const isRandom = wordClass === 'random_letters' || wordClass === 'broken_piece';
        return {
          kind: isRandom ? 'unreadable' : 'spelling',
          sentenceIndex: idx as 0 | 1 | 2,
          hint: {
            targetSentence: s,
            targetPart: cleaned,
            issueType: 'spelling',
            praiseEn: hasExtraSentences ? 'Love your extra sentence too! 🌟' : 'I love your story words! 🐾',
            fixEn: 'Take a close look at this word.',
            questionEn: 'Can you fix it yourself?',
            praiseKo: hasExtraSentences ? '추가로 쓴 문장도 정말 멋져요! 🌟' : '고른 단어들이 정말 좋아요! 🐾',
            fixKo: '반짝이는 단어를 자세히 살펴보세요.',
            questionKo: '스스로 글자를 고쳐 볼 수 있을까요?',
            hint2En: isRandom
              ? 'Try a word from your Word Basket! 🧺'
              : spDiag.hint2En,
            hint2Ko: isRandom
              ? '단어 바구니에서 알맞은 단어를 골라 볼까요! 🧺'
              : spDiag.hint2Ko,
            hint2SuggestedWords: [],
            hint3PatternEn: isEx.en,
            hint3PatternKo: isEx.ko,
            hint3Emoji: isEx.emoji,
            hint3Keyword: isEx.kw,
            fallback: true,
          },
        };
      }
    }
  }

  // Tier 4: Capital letter at start (or wrong capital in starter frame words)
  for (let idx = 0; idx < defs.length; idx++) {
    const def = defs[idx];
    const status = evalRes.statuses[idx];
    if (status.correct) continue;

    const s = status.matchedSentence;
    const ordEn = ordEnList[idx] ?? `#${idx + 1}`;
    const ordKo = ordKoList[idx] ?? `${idx + 1}번째`;
    const praiseEn = hasExtraSentences ? 'Love your extra sentence too! 🌟' : 'You wrote great ideas! 🐾';
    const praiseKo = hasExtraSentences ? '추가로 쓴 문장도 정말 멋져요! 🌟' : '멋진 생각을 잘 썼어요! 🐾';

    if (/^[a-z]/.test(s)) {
      return {
        kind: 'capital',
        sentenceIndex: idx as 0 | 1 | 2,
        hint: {
          targetSentence: s,
          targetPart: s.charAt(0),
          issueType: 'capital',
          praiseEn,
          fixEn: `Look at the ${ordEn} sentence.`,
          questionEn: 'How does a sentence start?',
          praiseKo,
          fixKo: `${ordKo} 문장의 맨 앞 글자를 보세요.`,
          questionKo: '영어 문장의 첫 글자는 어떻게 시작할까요?',
          hint2En: 'Is this a big letter or a small letter?',
          hint2Ko: '이 글자가 큰 글자(대문자)일까요, 작은 글자(소문자)일까요?',
          hint2SuggestedWords: [],
          hint3PatternEn: 'Sam is my friend.',
          hint3PatternKo: '샘은 내 친구예요.',
          hint3Emoji: '👋',
          hint3Keyword: 'S',
          fallback: true,
        },
      };
    }

    const body = s.replace(/[.!?]+$/, '').replace(/\s+/g, ' ').trim();
    const words = body.split(/\s+/).filter(Boolean);
    const prefixWords = def.starterPrefix.split(/\s+/);
    for (let wIdx = 0; wIdx < prefixWords.length && wIdx < words.length; wIdx++) {
      if (
        words[wIdx].toLowerCase() === prefixWords[wIdx].toLowerCase() &&
        words[wIdx] !== prefixWords[wIdx]
      ) {
        return {
          kind: 'capital',
          sentenceIndex: idx as 0 | 1 | 2,
          hint: {
            targetSentence: s,
            targetPart: words[wIdx],
            issueType: 'capital',
            praiseEn,
            fixEn: `Look at the ${ordEn} sentence.`,
            questionEn: 'Check big and small letters!',
            praiseKo,
            fixKo: `${ordKo} 문장의 대문자와 소문자를 보세요.`,
            questionKo: '큰 글자와 작은 글자가 맞는지 확인해 볼까요?',
            hint2En: 'Only the first letter of a sentence is big!',
            hint2Ko: '문장의 맨 첫 글자만 큰 글자(대문자)로 써요!',
            hint2SuggestedWords: [],
            hint3PatternEn: 'Sam is my friend.',
            hint3PatternKo: '샘은 내 친구예요.',
            hint3Emoji: '👋',
            hint3Keyword: 'S',
            fallback: true,
          },
        };
      }
    }
  }

  // Tier 5: Period / ending punctuation missing
  for (let idx = 0; idx < defs.length; idx++) {
    const status = evalRes.statuses[idx];
    if (status.correct) continue;

    const s = status.matchedSentence.trim();
    if (!/\.$/.test(s) || /\.\.$/.test(s)) {
      const ordEn = ordEnList[idx] ?? `#${idx + 1}`;
      const ordKo = ordKoList[idx] ?? `${idx + 1}번째`;
      const words = s.replace(/[.!?]+$/, '').trim().split(/\s+/).filter(Boolean);
      const lastWord = words[words.length - 1] || s;
      return {
        kind: 'period',
        sentenceIndex: idx as 0 | 1 | 2,
        hint: {
          targetSentence: s,
          targetPart: lastWord,
          issueType: 'period',
          praiseEn: hasExtraSentences ? 'Love your extra sentence too! 🌟' : 'Your sentences read nicely! 🌟',
          fixEn: `Look at the ${ordEn} sentence.`,
          questionEn: 'What goes at the end?',
          praiseKo: hasExtraSentences ? '추가로 쓴 문장도 정말 멋져요! 🌟' : '문장을 정말 잘 썼어요! 🌟',
          fixKo: `${ordKo} 문장의 맨 끝을 보세요.`,
          questionKo: '문장 끝에는 무엇이 들어가야 할까요?',
          hint2En: 'What goes at the end? A dot?',
          hint2Ko: '문장 끝에는 무엇이 들어갈까요? 마침표(.)일까요?',
          hint2SuggestedWords: [],
          hint3PatternEn: 'I like cats.',
          hint3PatternKo: '나는 고양이를 좋아해요.',
          hint3Emoji: '🐱',
          hint3Keyword: '.',
          fallback: true,
        },
      };
    }
  }

  // Safety fallback if a target sentence is still not strictly matched
  for (let idx = 0; idx < defs.length; idx++) {
    const def = defs[idx];
    const status = evalRes.statuses[idx];
    if (!status.correct) {
      const ordEn = ordEnList[idx] ?? `#${idx + 1}`;
      const ordKo = ordKoList[idx] ?? `${idx + 1}번째`;
      const chosenWord = getChosenWordForTarget(def.id, basketWords);
      const expectedWords = chosenWord ? [chosenWord] : TARGET_ROW_CARD_WORDS[def.id];
      return {
        kind: 'word',
        sentenceIndex: idx as 0 | 1 | 2,
        hint: {
          targetSentence: status.matchedSentence,
          targetPart: status.matchedSentence,
          issueType: 'meaning',
          praiseEn: 'You wrote great ideas! 🐾',
          fixEn: `Look at the ${ordEn} sentence.`,
          questionEn: `Does it match "${def.cardLabel}"?`,
          praiseKo: '멋진 생각을 잘 썼어요! 🐾',
          fixKo: `${ordKo} 문장을 볼까요?`,
          questionKo: `"${def.cardLabel}" 문장과 딱 맞는지 확인해 볼까요?`,
          hint2En: 'Check your starter words, chosen word, capital letter, and period!',
          hint2Ko: '시작 단어, 고른 단어, 첫 글자 대문자, 마침표(.)를 모두 확인해 보세요!',
          hint2SuggestedWords: expectedWords.slice(0, 3),
          hint3PatternEn: isEx.en,
          hint3PatternKo: isEx.ko,
          hint3Emoji: isEx.emoji,
          hint3Keyword: isEx.kw,
          fallback: true,
        },
      };
    }
  }

  return null;
}

export function extractFrameSlotsFromText(
  text: string,
  topic: TopicConfig
): { frameSlots: [string, string, string]; extraBoxText: string } {
  const slots: [string, string, string] = ['', '', ''];
  const extraParts: string[] = [];
  const sentences = splitSentences(text);
  const defs = TOPIC_TARGET_DEFINITIONS[topic.id];
  const idToIndex = new Map<TargetSentenceId, number>();
  defs.forEach((d, idx) => idToIndex.set(d.id, idx));

  for (const s of sentences) {
    const kind = classifyTopicSentence(s, topic.id);
    if (kind !== 'extra') {
      const idx = idToIndex.get(kind);
      if (idx !== undefined && !slots[idx]) {
        const blank = extractSentenceBlankText(s, kind);
        slots[idx] = blank;
        continue;
      }
    }
    extraParts.push(s);
  }

  return {
    frameSlots: slots,
    extraBoxText: extraParts.join(' ').trim(),
  };
}


