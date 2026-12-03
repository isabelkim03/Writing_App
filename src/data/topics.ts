import type { TopicConfig } from '../types/dino';

export const ASSETS = {
  coachDino: '/src/assets/images/coach_dino_avatar_1795677567998.jpg',
  dinoEgg: '/src/assets/images/dino_egg_friend_1795677567619.jpg',
  topicAnimal: '/src/assets/images/topic_favorite_animal_1795677568020.jpg',
  topicFood: '/src/assets/images/topic_yummy_food_1795677566627.jpg',
  topicToy: '/src/assets/images/topic_favorite_toy_1796113872856.jpg',
} as const;

export const LEVEL_INFO = {
  1: {
    label: 'Level 1',
    name: 'Egg',
    emoji: '🥚',
    korean: '알 단계 (문장 틀)',
    description: 'Full sentence frames with picture blanks',
  },
  2: {
    label: 'Level 2',
    name: 'Baby Dino',
    emoji: '🐣',
    korean: '아기 공룡 (첫 단어)',
    description: 'Starter words at the beginning of each line',
  },
  3: {
    label: 'Level 3',
    name: 'Big Dino',
    emoji: '🦕',
    korean: '큰 공룡 (자유 쓰기)',
    description: 'Free writing with your own ideas',
  },
} as const;

export const TOPICS: TopicConfig[] = [
  {
    id: 'favorite-animal',
    emoji: '🐶',
    title: 'My Favorite Animal',
    koreanTitle: '내가 좋아하는 동물',
    subtitle: 'Tell Coach Dino about an animal you like!',
    imagePath: ASSETS.topicAnimal,
    patternHint: 'I like my ___. It is ___. It can ___.',
    badgeTitle: 'Animal Writer',
    rows: [
      {
        key: 'row1',
        title: 'Animal',
        koreanTitle: '어떤 동물인가요?',
        cards: [
          { id: 'dog', word: 'dog', emoji: '🐶', korean: '강아지', rowKey: 'row1' },
          { id: 'cat', word: 'cat', emoji: '🐱', korean: '고양이', rowKey: 'row1' },
          { id: 'rabbit', word: 'rabbit', emoji: '🐰', korean: '토끼', rowKey: 'row1' },
          { id: 'fish', word: 'fish', emoji: '🐟', korean: '물고기', rowKey: 'row1' },
          { id: 'bird', word: 'bird', emoji: '🐦', korean: '새', rowKey: 'row1' },
        ],
      },
      {
        key: 'row2',
        title: 'What is it like?',
        koreanTitle: '어떤 모습이나 느낌인가요?',
        cards: [
          { id: 'big', word: 'big', emoji: '🐘', korean: '큰', rowKey: 'row2' },
          { id: 'small', word: 'small', emoji: '🐣', korean: '작은', rowKey: 'row2' },
          { id: 'cute', word: 'cute', emoji: '🥰', korean: '귀여운', rowKey: 'row2' },
          { id: 'soft', word: 'soft', emoji: '☁️', korean: '부드러운', rowKey: 'row2' },
          { id: 'white', word: 'white', emoji: '⬜', korean: '하얀', rowKey: 'row2' },
        ],
      },
      {
        key: 'row3',
        title: 'What can it do?',
        koreanTitle: '무엇을 할 수 있나요?',
        cards: [
          { id: 'run', word: 'run', emoji: '🏃', korean: '달리다', rowKey: 'row3' },
          { id: 'jump', word: 'jump', emoji: '🦘', korean: '점프하다', rowKey: 'row3' },
          { id: 'swim', word: 'swim', emoji: '🏊', korean: '수영하다', rowKey: 'row3' },
          { id: 'fly', word: 'fly', emoji: '🦋', korean: '날다', rowKey: 'row3' },
        ],
      },
    ],
    level1Frames: [
      { prefix: 'I like my ', placeholder: '___', suffix: '.', suggestedRow: 'row1' },
      { prefix: 'It is ', placeholder: '___', suffix: '.', suggestedRow: 'row2' },
      { prefix: 'It can ', placeholder: '___', suffix: '.', suggestedRow: 'row3' },
    ],
    level2Starters: ['I like my ...', 'It is ...', 'It can ...'],
    sampleParagraph: 'I like my dog. It is big and brown. It can run fast. I love my dog!',
  },
  {
    id: 'favorite-food',
    emoji: '🍓',
    title: 'My Favorite Food',
    koreanTitle: '내가 좋아하는 음식',
    subtitle: 'Tell Coach Dino about a yummy food you like!',
    imagePath: ASSETS.topicFood,
    patternHint: 'I like ___. It is ___. I eat it with ___.',
    badgeTitle: 'Food Writer',
    rows: [
      {
        key: 'row1',
        title: 'Food',
        koreanTitle: '어떤 음식인가요?',
        cards: [
          { id: 'pizza', word: 'pizza', emoji: '🍕', korean: '피자', rowKey: 'row1' },
          { id: 'ice-cream', word: 'ice cream', emoji: '🍦', korean: '아이스크림', rowKey: 'row1' },
          { id: 'cake', word: 'cake', emoji: '🍰', korean: '케이크', rowKey: 'row1' },
          { id: 'rice', word: 'rice', emoji: '🍚', korean: '밥', rowKey: 'row1' },
          { id: 'chicken', word: 'chicken', emoji: '🍗', korean: '치킨', rowKey: 'row1' },
        ],
      },
      {
        key: 'row2',
        title: 'What is it like?',
        koreanTitle: '맛이나 느낌은 어떤가요?',
        cards: [
          { id: 'sweet', word: 'sweet', emoji: '🍬', korean: '달콤한', rowKey: 'row2' },
          { id: 'yummy', word: 'yummy', emoji: '😋', korean: '맛있는', rowKey: 'row2' },
          { id: 'cold', word: 'cold', emoji: '🧊', korean: '차가운', rowKey: 'row2' },
          { id: 'hot', word: 'hot', emoji: '🔥', korean: '따뜻한/뜨거운', rowKey: 'row2' },
          { id: 'soft', word: 'soft', emoji: '☁️', korean: '부드러운', rowKey: 'row2' },
        ],
      },
      {
        key: 'row3',
        title: 'Who with?',
        koreanTitle: '누구와 함께 먹나요?',
        cards: [
          { id: 'my-mom', word: 'my mom', emoji: '👩', korean: '엄마', rowKey: 'row3' },
          { id: 'my-dad', word: 'my dad', emoji: '👨', korean: '아빠', rowKey: 'row3' },
          { id: 'my-family', word: 'my family', emoji: '👨‍👩‍👧', korean: '가족', rowKey: 'row3' },
          { id: 'my-friend', word: 'my friend', emoji: '🧑‍🤝‍🧑', korean: '친구', rowKey: 'row3' },
        ],
      },
    ],
    level1Frames: [
      { prefix: 'I like ', placeholder: '___', suffix: '.', suggestedRow: 'row1' },
      { prefix: 'It is ', placeholder: '___', suffix: '.', suggestedRow: 'row2' },
      { prefix: 'I eat it with ', placeholder: '___', suffix: '.', suggestedRow: 'row3' },
    ],
    level2Starters: ['I like ...', 'It is ...', 'I eat it with ...'],
    sampleParagraph: 'I like pizza. It is hot and yummy. I eat it with my family. I love pizza!',
  },
  {
    id: 'favorite-toy',
    emoji: '🧸',
    title: 'My Favorite Toy',
    koreanTitle: '내가 좋아하는 장난감',
    subtitle: 'Tell Coach Dino about a favorite toy you play with!',
    imagePath: ASSETS.topicToy,
    patternHint: 'I have a ___. It is ___. I play with it ___.',
    badgeTitle: 'Toy Writer',
    rows: [
      {
        key: 'row1',
        title: 'Toy',
        koreanTitle: '어떤 장난감인가요?',
        cards: [
          { id: 'robot', word: 'robot', emoji: '🤖', korean: '로봇', rowKey: 'row1' },
          { id: 'ball', word: 'ball', emoji: '⚽', korean: '공', rowKey: 'row1' },
          { id: 'doll', word: 'doll', emoji: '🪆', korean: '인형', rowKey: 'row1' },
          { id: 'teddy-bear', word: 'teddy bear', emoji: '🧸', korean: '테디베어 곰인형', rowKey: 'row1' },
          { id: 'car', word: 'car', emoji: '🚗', korean: '자동차', rowKey: 'row1' },
        ],
      },
      {
        key: 'row2',
        title: 'What is it like?',
        koreanTitle: '어떤 모습이나 색깔인가요?',
        cards: [
          { id: 'big', word: 'big', emoji: '🐘', korean: '큰', rowKey: 'row2' },
          { id: 'small', word: 'small', emoji: '🐣', korean: '작은', rowKey: 'row2' },
          { id: 'soft', word: 'soft', emoji: '☁️', korean: '부드러운', rowKey: 'row2' },
          { id: 'blue', word: 'blue', emoji: '🔵', korean: '파란', rowKey: 'row2' },
          { id: 'pink', word: 'pink', emoji: '🩷', korean: '분홍색', rowKey: 'row2' },
        ],
      },
      {
        key: 'row3',
        title: 'When or where?',
        koreanTitle: '언제 또는 어디서 노나요?',
        cards: [
          { id: 'every-day', word: 'every day', emoji: '📅', korean: '매일', rowKey: 'row3' },
          { id: 'at-home', word: 'at home', emoji: '🏠', korean: '집에서', rowKey: 'row3' },
          { id: 'after-school', word: 'after school', emoji: '🎒', korean: '방과 후에', rowKey: 'row3' },
          { id: 'toy-with-my-friend', word: 'with my friend', emoji: '🧑‍🤝‍🧑', korean: '친구와 함께', rowKey: 'row3' },
        ],
      },
    ],
    level1Frames: [
      { prefix: 'I have a ', placeholder: '___', suffix: '.', suggestedRow: 'row1' },
      { prefix: 'It is ', placeholder: '___', suffix: '.', suggestedRow: 'row2' },
      { prefix: 'I play with it ', placeholder: '___', suffix: '.', suggestedRow: 'row3' },
    ],
    level2Starters: ['I have a ...', 'It is ...', 'I play with it ...'],
    sampleParagraph: 'I have a robot. It is big and blue. I play with it every day. I love my robot!',
  },
];

export const WHAT_I_CHANGED_CHOICES = [
  { id: 'capital', emoji: '🔠', label: 'Big letter' },
  { id: 'period', emoji: '⏺', label: 'Period' },
  { id: 'added', emoji: '✏️', label: 'Added a word' },
  { id: 'spelling', emoji: '✨', label: 'Fixed spelling' },
  { id: 'clearer', emoji: '🦕', label: 'Made it clearer' },
] as const;

export const DINO_FRIEND_POOL = [
  { name: 'Sunny Rex', emoji: '🦖', note: 'Loves sunny morning stories!' },
  { name: 'Pip Bronto', emoji: '🦕', note: 'Always brings extra words!' },
  { name: 'Bibi Trike', emoji: '🐉', note: 'Cheers when you fix a sentence!' },
  { name: 'Coco Stego', emoji: '🐊', note: 'Collects bright periods and capitals!' },
];
