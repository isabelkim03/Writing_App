export type DinoLevel = 1 | 2 | 3;

export type TopicId = 'favorite-animal' | 'favorite-food' | 'favorite-toy';

export type AppView = 'start' | 'wizard' | 'stickers' | 'records' | 'teacher';

export type WizardStep = 1 | 2 | 3 | 4;

export interface WordCard {
  id: string;
  word: string;
  emoji: string;
  korean: string;
  rowKey: 'row1' | 'row2' | 'row3';
}

export interface TopicRow {
  key: 'row1' | 'row2' | 'row3';
  title: string;
  koreanTitle: string;
  cards: WordCard[];
}

export interface TopicFrameBlank {
  prefix: string;
  placeholder: string;
  suffix: string;
  suggestedRow: 'row1' | 'row2' | 'row3';
}

export interface TopicConfig {
  id: TopicId;
  emoji: string;
  title: string;
  koreanTitle: string;
  subtitle: string;
  imagePath: string;
  patternHint: string;
  badgeTitle: string;
  rows: TopicRow[];
  level1Frames: TopicFrameBlank[];
  level2Starters: string[];
  sampleParagraph: string;
}

export type HintIssueType =
  | 'meaning'
  | 'missing'
  | 'capital'
  | 'period'
  | 'spelling'
  | 'off_topic'
  | 'great';

export interface DinoHintResponse {
  targetSentence: string;
  targetPart?: string;
  issueType: HintIssueType;
  praiseEn: string;
  fixEn: string;
  questionEn: string;
  praiseKo: string;
  fixKo: string;
  questionKo: string;
  hint2En: string;
  hint2Ko: string;
  hint2SuggestedWords: string[];
  hint3PatternEn: string;
  hint3PatternKo: string;
  hint3Emoji: string;
  hint3Keyword?: string;
  fallback?: boolean;
}

export interface SelfCheckAnswers {
  bigLetter: 'yes' | 'working' | null;
  periodEnd: 'yes' | 'working' | null;
  usedBasket: 'yes' | 'working' | null;
}

export type StickerCode =
  | 'finished'
  | 'found_myself'
  | 'didnt_give_up'
  | 'writing_grew'
  | 'can_animal_i_like_my'
  | 'can_animal_it_is'
  | 'can_animal_it_can'
  | 'can_food_i_like'
  | 'can_food_it_is'
  | 'can_food_i_eat_with'
  | 'can_toy_i_have_a'
  | 'can_toy_it_is'
  | 'can_toy_i_play_with_it'
  | 'mixup_order'
  | 'unscramble_first_try';

export interface StickerItem {
  id: string;
  code?: StickerCode;
  title: string;
  emoji: string;
  messageEn?: string;
  messageKo?: string;
  kind: 'effort' | 'fixed' | 'milestone' | 'growth';
  topicId?: TopicId;
  topicTitle: string;
  earnedAt: string;
}

export type TargetSentenceId =
  | 'animal_i_like_my'
  | 'animal_it_is'
  | 'animal_it_can'
  | 'food_i_like'
  | 'food_it_is'
  | 'food_i_eat_with'
  | 'toy_i_have_a'
  | 'toy_it_is'
  | 'toy_i_play_with_it';

export interface TargetSentenceCheck {
  id: TargetSentenceId;
  numberLabel: string;
  emoji: string;
  cardLabel: string;
  starterPrefix: string;
  stickerCode: StickerCode;
  found: boolean;
  correct: boolean;
  matchedSentence: string;
}

export interface DinoFriend {
  id: string;
  name: string;
  emoji: string;
  hatchedAt: string;
  note: string;
}

export interface LeftoverProblem {
  targetSentence: string;
  targetPart: string;
  issueType: HintIssueType;
  fixEn: string;
}

export interface RoundMistakeEntry {
  round: number;
  issueType: HintIssueType;
  targetPart: string;
  fixed: boolean;
}

export interface WritingRecord {
  id: string;
  studentId: string;
  studentName: string;
  date: string;
  topicId: string;
  topicTitle: string;
  level: DinoLevel;
  nextLevel: DinoLevel;
  levelChangeReason: 'up' | 'down' | 'same';
  roundsCount: number;
  hintsUsedCount: number;
  maxHintLevel: 1 | 2 | 3;
  roundMistakes?: RoundMistakeEntry[];
  firstDraft: string;
  finalText: string;
  correctedSample: string;
  wordCountBefore: number;
  wordCountAfter: number;
  pointFixed: boolean;
  fixedCount: number;
  correctTargetsCount?: number;
  completedTargets?: TargetSentenceId[];
  leftoverProblems: LeftoverProblem[];
  changedChoice: string;
  changedNote: string;
  selfCheck: SelfCheckAnswers;
  basketWords: string[];
  earnedStickers: StickerItem[];
  mixupDone?: boolean;
  mixupTries?: number;
  mixupHintsUsed?: number;
  mixupHintTypes?: MixUpHintCounts;
}

export interface MixUpHintCounts {
  lookHere: number;
  listen: number;
  firstLetter: number;
}

export interface StudentProfile {
  id: string;
  name: string;
  currentLevel: DinoLevel;
  consecutiveFirstFixes: number;
  consecutiveStucks: number;
  stickers: StickerItem[];
  dinoFriends: DinoFriend[];
  updatedAt: string;
}

export interface UserSession {
  token: string;
  role: 'student' | 'teacher';
  userId: string;
  name: string;
  email?: string;
}
