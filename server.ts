import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { checkPrivacy, checkStrangeSymbols } from './src/utils/privacyCheck.js';
import { DINO_FRIEND_POOL } from './src/data/topics.js';
import {
  ACTION_WORDS,
  ADJECTIVE_WORDS,
  ANIMAL_DOMAIN_WORDS,
  COMMON_TYPOS,
  FOOD_DOMAIN_WORDS,
  STICKER_CATALOG,
  SUBJECT_WORDS,
  TARGET_ROW_CARD_WORDS,
  TOPIC_BADGE_MAP,
  TOY_DOMAIN_WORDS,
  checkTopicWords,
  classifySpellingMistake,
  classifyTopicSentence,
  evaluateTopicTargetSentences,
  extractSentenceBlankText,
  isBlankCompleteForTarget,
  isTopicTargetSentenceCorrect,
  isWritingOffTopic,
  normalizeBlankText,
  registerEnglishWords,
  resolveTopicId,
  splitSentences,
} from './src/utils/targetSentences.js';
import type {
  DinoFriend,
  DinoHintResponse,
  DinoLevel,
  HintIssueType,
  LeftoverProblem,
  MixUpHintCounts,
  RoundMistakeEntry,
  SelfCheckAnswers,
  StickerCode,
  StickerItem,
  StudentProfile,
  TargetSentenceId,
  TopicId,
  WritingRecord,
} from './src/types/dino.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// The word list package is plain JSON, which Node can only load through require().
registerEnglishWords(createRequire(import.meta.url)('an-array-of-english-words') as string[]);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
// Set TEACHER_EMAIL in the environment (Vercel → Settings → Environment Variables).
const TEACHER_EMAIL = (process.env.TEACHER_EMAIL || '').trim().toLowerCase();

// Storage: Upstash Redis when configured (Vercel), otherwise a local JSON file (local dev).
const IS_VERCEL = Boolean(process.env.VERCEL);
const DATA_DIR = IS_VERCEL ? '/tmp/.data' : path.resolve(__dirname, '.data');
const DB_PATH = path.resolve(DATA_DIR, 'dinowrite-db.json');
const REDIS_URL = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '').replace(/\/+$/, '');
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
const REDIS_KEY = 'dinowrite-db';
const USE_REDIS = Boolean(REDIS_URL && REDIS_TOKEN);

if (IS_VERCEL && !USE_REDIS) {
  console.warn('[storage] Redis is not configured. Data is kept in /tmp and will be lost.');
}

interface StoredSession {
  token: string;
  role: 'student' | 'teacher';
  userId: string;
  name: string;
  email?: string;
  createdAt: string;
}

interface DatabaseSchema {
  teacherPasscodeHash: string | null;
  students: Record<string, StudentProfile>;
  records: WritingRecord[];
  sessions: Record<string, StoredSession>;
}

function emptyDb(): DatabaseSchema {
  return { teacherPasscodeHash: null, students: {}, records: [], sessions: {} };
}

function normalizeDb(parsed: Partial<DatabaseSchema> | null | undefined): DatabaseSchema {
  if (!parsed) return emptyDb();
  return {
    teacherPasscodeHash: parsed.teacherPasscodeHash ?? null,
    students: parsed.students ?? {},
    records: Array.isArray(parsed.records) ? parsed.records : [],
    sessions: parsed.sessions ?? {},
  };
}

async function redisCommand(command: string[]): Promise<unknown> {
  const res = await fetch(REDIS_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${REDIS_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
  });
  const data = (await res.json()) as { result?: unknown; error?: string };
  if (!res.ok || data.error) {
    throw new Error(`Redis error: ${data.error || res.status}`);
  }
  return data.result;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

async function loadDb(): Promise<DatabaseSchema> {
  if (USE_REDIS) {
    const raw = await redisCommand(['GET', REDIS_KEY]);
    if (typeof raw !== 'string' || !raw) return emptyDb();
    try {
      return normalizeDb(JSON.parse(raw) as Partial<DatabaseSchema>);
    } catch {
      return emptyDb();
    }
  }
  ensureDataDir();
  if (!fs.existsSync(DB_PATH)) {
    const initial = emptyDb();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    return normalizeDb(JSON.parse(fs.readFileSync(DB_PATH, 'utf8')) as Partial<DatabaseSchema>);
  } catch {
    return emptyDb();
  }
}

async function saveDb(db: DatabaseSchema): Promise<void> {
  if (USE_REDIS) {
    await redisCommand(['SET', REDIS_KEY, JSON.stringify(db)]);
    return;
  }
  ensureDataDir();
  const tmpPath = path.resolve(DATA_DIR, `dinowrite-db.${process.pid}.tmp`);
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasscodeHash(passcode: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, hashHex] = parts;
  const derived = crypto.scryptSync(passcode, salt, 64);
  const expected = Buffer.from(hashHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function verifyPlainSecret(input: string, expected: string): boolean {
  const a = Buffer.from(input, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function sanitizeStudentId(name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9가-힣_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || `student-${crypto.randomBytes(3).toString('hex')}`;
}

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return '***';
  const visible = local.slice(0, 2);
  return `${visible}${'*'.repeat(Math.max(local.length - 2, 2))}@${domain}`;
}

// Initialize Gemini client lazily when API key exists
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const QUOTA_COOLDOWN_MS = 10 * 60 * 1000;
let hydrogenCooldownUntil = 0;
let flashLiteCooldownUntil = 0;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const HINT_CACHE = new Map<string, CacheEntry<DinoHintResponse>>();
const STEP5_CACHE = new Map<string, CacheEntry<string>>();
const CACHE_TTL_MS = 15 * 60 * 1000;

function getCachedValue<T>(cache: Map<string, CacheEntry<T>>, key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.value;
}

function setCachedValue<T>(cache: Map<string, CacheEntry<T>>, key: string, value: T): void {
  if (cache.size >= 200) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey) cache.delete(oldestKey);
  }
  cache.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
}

function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.toLowerCase().includes('quota');
}

async function generateWithModelFallback(
  ai: GoogleGenAI,
  params: {
    contents: string;
    systemInstruction?: string;
    responseSchema: Record<string, unknown>;
  }
): Promise<{ text: string; quotaExhausted: boolean }> {
  const now = Date.now();
  const candidates: Array<{ model: string; thinkingLevel: ThinkingLevel }> = [];
  if (now >= hydrogenCooldownUntil) {
    candidates.push({ model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW });
  }
  if (now >= flashLiteCooldownUntil) {
    candidates.push({ model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL });
  }

  let sawQuota = now < hydrogenCooldownUntil && now < flashLiteCooldownUntil;

  for (const candidate of candidates) {
    try {
      const response = await Promise.race([
        ai.models.generateContent({
          model: candidate.model,
          contents: params.contents,
          config: {
            ...(params.systemInstruction ? { systemInstruction: params.systemInstruction } : {}),
            thinkingConfig: { thinkingLevel: candidate.thinkingLevel },
            responseMimeType: 'application/json',
            responseSchema: params.responseSchema,
          },
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('MODEL_TIMEOUT')), 8000)
        ),
      ]);
      return { text: (response.text ?? '{}').trim(), quotaExhausted: false };
    } catch (err) {
      if (isQuotaError(err)) {
        sawQuota = true;
        if (candidate.model === 'gemini-4-hydrogen') {
          hydrogenCooldownUntil = Date.now() + QUOTA_COOLDOWN_MS;
        } else {
          flashLiteCooldownUntil = Date.now() + QUOTA_COOLDOWN_MS;
        }
        continue;
      }
      if (err instanceof Error && err.message === 'MODEL_TIMEOUT') {
        continue;
      }
      throw err;
    }
  }

  return { text: '', quotaExhausted: sawQuota };
}

const BANNED_WORD_RE =
  /\b(wrong|bad|mistake|mistakes|error|errors|incorrect|verb|verbs|noun|nouns|adjective|adjectives|adverb|tense|punctuation|pronoun|grammar|capitalization|score|grade|grades)\b/i;

function trimToSevenWords(sentence: string): string {
  const clean = sentence.replace(/\s+/g, ' ').trim();
  const words = clean.split(' ');
  if (words.length <= 7) return clean;
  const truncated = words.slice(0, 7).join(' ');
  if (clean.endsWith('?') && !truncated.endsWith('?')) {
    return `${truncated.replace(/[.!,;:]+$/, '')}?`;
  }
  return truncated;
}

function ordinalSentenceWord(index: number): string {
  const words = ['first', 'second', 'third', 'fourth', 'fifth'];
  return words[index] ?? `#${index + 1}`;
}

function ordinalSentenceKorean(index: number): string {
  const words = ['첫 번째', '두 번째', '세 번째', '네 번째', '다섯 번째'];
  return words[index] ?? `${index + 1}번째`;
}

function findSentenceIndex(sentences: string[], targetSentence: string): number {
  const norm = targetSentence.trim().toLowerCase();
  const idx = sentences.findIndex((s) => s.trim().toLowerCase() === norm);
  return idx >= 0 ? idx : 0;
}

interface PrioritizedIssue {
  priority: 0 | 1 | 2 | 3 | 4;
  sentenceIndex: number;
  hint: DinoHintResponse;
}

function getMissingTargetConfig(
  targetId: TargetSentenceId,
  basketWords: string[]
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
  const suggestions = basketWords.slice(0, 3);
  switch (targetId) {
    case 'animal_i_like_my':
      return {
        fixEn: 'One sentence is missing: I like my.',
        fixKo: '첫 번째 목표 문장(I like my)이 빠져 있어요.',
        questionEn: 'What animal do you like?',
        questionKo: '어떤 동물을 좋아하는지 써 볼까요?',
        hint2En: 'Add a sentence starting with "I like my".',
        hint2Ko: '"I like my"로 시작하는 문장을 넣어 보세요!',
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
        hint2En: 'Add a sentence starting with "It is".',
        hint2Ko: '"It is"로 시작하는 문장을 넣어 보세요!',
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
        hint2En: 'Add a sentence starting with "It can".',
        hint2Ko: '"It can"으로 시작하는 문장을 넣어 보세요!',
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
        hint2En: 'Add a sentence starting with "I like".',
        hint2Ko: '"I like"로 시작하는 문장을 넣어 보세요!',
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
        hint2En: 'Add a sentence starting with "It is".',
        hint2Ko: '"It is"로 시작하는 문장을 넣어 보세요!',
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
        hint2En: 'Add a sentence starting with "I eat it with".',
        hint2Ko: '"I eat it with"로 시작하는 문장을 넣어 보세요!',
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
        hint2En: 'Add a sentence starting with "I have a".',
        hint2Ko: '"I have a"로 시작하는 문장을 넣어 보세요!',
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
        hint2En: 'Add a sentence starting with "It is".',
        hint2Ko: '"It is"로 시작하는 문장을 넣어 보세요!',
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
        hint2En: 'Add a sentence starting with "I play with it".',
        hint2Ko: '"I play with it"로 시작하는 문장을 넣어 보세요!',
        hint3PatternEn: 'I play with it at the park.',
        hint3PatternKo: '나는 공원에서 그것으로 놀아요.',
        hint3Emoji: '🌳',
        hint3Keyword: 'with it',
        suggestions,
      };
  }
}

function getTopicIsExample(topicId: TopicId): { en: string; ko: string; emoji: string; kw: string } {
  if (topicId === 'favorite-food') {
    return {
      en: 'The milk is cold.',
      ko: '우유는 차가워요.',
      emoji: '🥛',
      kw: 'is',
    };
  }
  return {
    en: 'The sun is hot.',
    ko: '태양은 뜨거워요.',
    emoji: '☀️',
    kw: 'is',
  };
}

function collectAllIssues(
  draft: string,
  topicTitle: string,
  basketWords: string[],
  topicId?: string
): PrioritizedIssue[] {
  const resolvedTopic = resolveTopicId(topicTitle, topicId);
  const sentences = splitSentences(draft);
  const issues: PrioritizedIssue[] = [];
  const lastSentence = sentences[sentences.length - 1] || draft.trim();

  // Off-topic check for the chosen topic (does NOT use the hint ladder and is NOT counted as a round)
  if (isWritingOffTopic(draft, resolvedTopic, basketWords)) {
    const firstSentence = sentences[0] || draft.trim();
    const draftTokens = draft
      .toLowerCase()
      .replace(/[^a-z\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);
    const hasFoodWord = draftTokens.some((w) => FOOD_DOMAIN_WORDS.has(w));
    const hasToyWord = draftTokens.some((w) => TOY_DOMAIN_WORDS.has(w));
    const hasAnimalWord = draftTokens.some((w) => ANIMAL_DOMAIN_WORDS.has(w));

    const offTopicCfg =
      resolvedTopic === 'favorite-animal'
        ? {
            praiseEn: hasFoodWord ? 'Yummy! 🍓' : hasToyWord ? 'Sounds fun! 🧸' : 'Nice ideas! 🌟',
            praiseKo: hasFoodWord ? '맛있겠어요! 🍓' : hasToyWord ? '재미있겠어요! 🧸' : '좋은 생각이에요! 🌟',
            fixEn: 'Today we write about animals.',
            fixKo: '오늘은 동물에 대해 써요.',
            questionEn: 'What animal do you like?',
            questionKo: '어떤 동물을 좋아하나요?',
            hint2En: 'Pick an animal picture card below!',
            hint2Ko: '아래 동물 그림 단어 카드에서 골라 보세요!',
            hint3En: 'I like my friend.',
            hint3Ko: '나는 내 친구를 좋아해요.',
            emoji: '🐶',
            kw: 'like my',
          }
        : resolvedTopic === 'favorite-food'
          ? {
              praiseEn: hasAnimalWord ? 'Cute! 🐶' : hasToyWord ? 'Sounds fun! 🧸' : 'Nice ideas! 🌟',
              praiseKo: hasAnimalWord ? '귀여워요! 🐶' : hasToyWord ? '재미있겠어요! 🧸' : '좋은 생각이에요! 🌟',
              fixEn: 'Today we write about food.',
              fixKo: '오늘은 음식에 대해 써요.',
              questionEn: 'What food do you like?',
              questionKo: '어떤 음식을 좋아하나요?',
              hint2En: 'Pick a food picture card below!',
              hint2Ko: '아래 음식 그림 단어 카드에서 골라 보세요!',
              hint3En: 'I like sunny days.',
              hint3Ko: '나는 맑은 날을 좋아해요.',
              emoji: '🍓',
              kw: 'like',
            }
          : {
              praiseEn: hasFoodWord ? 'Yummy! 🍓' : hasAnimalWord ? 'Cute! 🐶' : 'Nice ideas! 🌟',
              praiseKo: hasFoodWord ? '맛있겠어요! 🍓' : hasAnimalWord ? '귀여워요! 🐶' : '좋은 생각이에요! 🌟',
              fixEn: 'Today we write about toys.',
              fixKo: '오늘은 장난감에 대해 써요.',
              questionEn: 'What toy do you have?',
              questionKo: '어떤 장난감을 가지고 있나요?',
              hint2En: 'Pick a toy picture card below!',
              hint2Ko: '아래 장난감 그림 단어 카드에서 골라 보세요!',
              hint3En: 'I have a hat.',
              hint3Ko: '나는 모자가 있어요.',
              emoji: '🧸',
              kw: 'a',
            };

    issues.push({
      priority: 0,
      sentenceIndex: 0,
      hint: {
        targetSentence: firstSentence,
        targetPart: firstSentence,
        issueType: 'off_topic',
        praiseEn: offTopicCfg.praiseEn,
        fixEn: offTopicCfg.fixEn,
        questionEn: offTopicCfg.questionEn,
        praiseKo: offTopicCfg.praiseKo,
        fixKo: offTopicCfg.fixKo,
        questionKo: offTopicCfg.questionKo,
        hint2En: offTopicCfg.hint2En,
        hint2Ko: offTopicCfg.hint2Ko,
        hint2SuggestedWords: [],
        hint3PatternEn: offTopicCfg.hint3En,
        hint3PatternKo: offTopicCfg.hint3Ko,
        hint3Emoji: offTopicCfg.emoji,
        hint3Keyword: offTopicCfg.kw,
        fallback: true,
      },
    });
    return issues;
  }

  const evalRes = evaluateTopicTargetSentences(draft, resolvedTopic, basketWords);
  const hasExtraSentences = evalRes.extraSentences.length > 0;
  const targetSet = new Set(
    Object.values(evalRes.matchedByTarget)
      .filter((s): s is string => Boolean(s))
      .map((s) => s.trim().toLowerCase())
  );

  // Priority (0): Missing target sentence for the chosen topic
  evalRes.statuses.forEach((status, tIdx) => {
    if (!status.found) {
      const cfg = getMissingTargetConfig(status.id, basketWords);
      issues.push({
        priority: 0,
        sentenceIndex: tIdx,
        hint: {
          targetSentence: lastSentence,
          targetPart: lastSentence,
          issueType: 'missing',
          praiseEn: hasExtraSentences
            ? 'Love your extra sentence too! 🌟'
            : 'You wrote great ideas! 🐾',
          fixEn: cfg.fixEn,
          questionEn: cfg.questionEn,
          praiseKo: hasExtraSentences
            ? '추가로 쓴 문장도 정말 멋져요! 🌟'
            : '멋진 생각을 잘 썼어요! 🐾',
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
      });
    }
  });

  const isEx = getTopicIsExample(resolvedTopic);

  const singularNeedsDeterminer = new Set([
    'dog',
    'cat',
    'rabbit',
    'bird',
    'puppy',
    'kitten',
    'turtle',
    'panda',
    'hamster',
    'lion',
    'tiger',
    'bear',
    'frog',
    'duck',
    'horse',
    'cow',
    'pig',
    'animal',
    'pet',
    'dino',
    'dinosaur',
    'apple',
    'banana',
    'cookie',
    'burger',
    'sandwich',
    'egg',
    'donut',
    'strawberry',
    'peach',
    'robot',
    'ball',
    'doll',
    'car',
    'toy',
  ]);

  const sentencesForKind = sentences.map((s) => ({
    s,
    kind: classifyTopicSentence(s, resolvedTopic),
  }));

  sentencesForKind.forEach(({ s, kind }, idx) => {
    const inTargetSet = targetSet.has(s.trim().toLowerCase());

    const ordEn = ordinalSentenceWord(idx);
    const ordKo = ordinalSentenceKorean(idx);
    const clean = s.replace(/[.!?]+$/, '').trim();
    const words = clean.split(/\s+/).filter(Boolean);
    const lowerWords = words.map((w) => w.toLowerCase());
    const wordCheck = checkTopicWords(s, resolvedTopic);
    const hasUnknownWord = wordCheck.unknownWords.length > 0;
    const extraPraiseEn = hasExtraSentences ? 'Love your extra sentence too! 🌟' : null;
    const extraPraiseKo = hasExtraSentences ? '추가로 쓴 문장도 정말 멋져요! 🌟' : null;
    let pushedMeaningOrMissing = false;

    // Priority (1): Hard to understand, broken words, grammar, or missing crucial words (checked across ALL sentences)
    // 1a. Single-word fragment like "fly"
    if (words.length === 1) {
      const only = lowerWords[0] || '';
      const isAction = ACTION_WORDS.has(only);
      pushedMeaningOrMissing = true;
      issues.push({
        priority: 1,
        sentenceIndex: idx,
        hint: {
          targetSentence: s,
          targetPart: clean || s,
          issueType: 'meaning',
          praiseEn: extraPraiseEn || 'Nice idea for your story! 🌟',
          fixEn: `Look at the ${ordEn} sentence.`,
          questionEn: isAction ? 'Who can do this action?' : 'Can you make a full sentence?',
          praiseKo: extraPraiseKo || '좋은 생각이에요! 🌟',
          fixKo: `${ordKo} 문장을 볼까요?`,
          questionKo: isAction ? '누가 할 수 있는지 앞말을 넣어 볼까요?' : '완전한 문장으로 써 볼까요?',
          hint2En: isAction
            ? `Try adding "It can" before "${clean}."`
            : `Add words before "${clean}" to make a full sentence!`,
          hint2Ko: isAction
            ? `"${clean}" 앞에 "It can" 같은 말을 넣어 볼까요?`
            : `"${clean}" 앞에 단어를 넣어 완전한 문장으로 만들어 보세요!`,
          hint2SuggestedWords: isAction ? ['It can'] : basketWords.slice(0, 3),
          hint3PatternEn: isAction ? 'A fish can swim.' : isEx.en,
          hint3PatternKo: isAction ? '물고기는 수영할 수 있어요.' : isEx.ko,
          hint3Emoji: isAction ? '🐟' : isEx.emoji,
          hint3Keyword: isAction ? 'can' : isEx.kw,
          fallback: true,
        },
      });
    }

    // 1a-2. Truncated starter word like "t is big." or "ti is big."
    if (!pushedMeaningOrMissing && words.length >= 2 && /^(t|ti)$/i.test(lowerWords[0])) {
      pushedMeaningOrMissing = true;
      issues.push({
        priority: 1,
        sentenceIndex: idx,
        hint: {
          targetSentence: s,
          targetPart: words[0],
          issueType: 'meaning',
          praiseEn: extraPraiseEn || 'Nice idea for your story! 🌟',
          fixEn: 'Look at the glowing word.',
          questionEn: "Did a letter fall off 'It'?",
          praiseKo: extraPraiseKo || '좋은 생각이에요! 🌟',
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
      });
    }

    // 1a-3. Sentence missing a subject at the beginning like "is big." or "eat it with my mom."
    if (
      !pushedMeaningOrMissing &&
      words.length >= 2 &&
      /^(is|are|am|can|have|has|like|likes|eat|play)$/i.test(lowerWords[0])
    ) {
      pushedMeaningOrMissing = true;
      issues.push({
        priority: 1,
        sentenceIndex: idx,
        hint: {
          targetSentence: s,
          targetPart: words[0],
          issueType: 'meaning',
          praiseEn: extraPraiseEn || 'Great idea for your story! 🌟',
          fixEn: `Look at the ${ordEn} sentence.`,
          questionEn: 'Who goes at the start?',
          praiseKo: extraPraiseKo || '좋은 생각이에요! 🌟',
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
      });
    }

    // 1b. Topic-specific & grammar missing linking words ("my" in "I like cat.", "with" in food, "a" / "with it" in toy)
    if (
      !pushedMeaningOrMissing &&
      /^i\s+(like|lik|likes|love|lov)\s+([a-z]+)$/i.test(clean) &&
      singularNeedsDeterminer.has(lowerWords[2] || '')
    ) {
      pushedMeaningOrMissing = true;
      const useMy = resolvedTopic === 'favorite-animal';
      issues.push({
        priority: 1,
        sentenceIndex: idx,
        hint: {
          targetSentence: s,
          targetPart: words[2] || s,
          issueType: 'meaning',
          praiseEn: extraPraiseEn || 'Great choice for your story! 🐾',
          fixEn: `Look at the ${ordEn} sentence.`,
          questionEn: 'What little word goes before it?',
          praiseKo: extraPraiseKo || '좋은 단어를 골랐어요! 🐾',
          fixKo: `${ordKo} 문장을 볼까요?`,
          questionKo: '단어 앞에 어떤 짧은 말이 들어가야 할까요?',
          hint2En: useMy
            ? 'Try adding "my" before that word (or add -s)!'
            : 'Try adding "my" or "a" before it, or add -s!',
          hint2Ko: useMy
            ? '그 단어 앞에 "my"를 넣거나 끝에 -s를 붙여 볼까요?'
            : '앞에 "my"나 "a"를 넣거나 -s를 붙여 볼까요?',
          hint2SuggestedWords: useMy ? ['my'] : ['a', 'my'],
          hint3PatternEn: useMy ? 'I like my friend.' : 'I have a hat.',
          hint3PatternKo: useMy ? '나는 내 친구를 좋아해요.' : '나는 모자가 있어요.',
          hint3Emoji: useMy ? '🤝' : '🧢',
          hint3Keyword: useMy ? 'like my' : 'a',
          fallback: true,
        },
      });
    }

    if (
      !pushedMeaningOrMissing &&
      resolvedTopic === 'favorite-food' &&
      /^i\s+(eat|eatt)\b/i.test(clean) &&
      !/\bwith\b/i.test(clean)
    ) {
      pushedMeaningOrMissing = true;
      issues.push({
        priority: 1,
        sentenceIndex: idx,
        hint: {
          targetSentence: s,
          targetPart: s,
          issueType: 'meaning',
          praiseEn: extraPraiseEn || 'Great food story! 🍓',
          fixEn: `Look at the ${ordEn} sentence.`,
          questionEn: 'What little word is missing?',
          praiseKo: extraPraiseKo || '멋진 음식 이야기예요! 🍓',
          fixKo: `${ordKo} 문장을 볼까요?`,
          questionKo: '어떤 짧은 단어가 빠졌을까요?',
          hint2En: 'Say "I eat it ___ my family." Is "with" missing?',
          hint2Ko: '"I eat it ___ ..."를 읽어 보세요. "with"가 빠졌을까요?',
          hint2SuggestedWords: ['with'],
          hint3PatternEn: 'I eat lunch with my friend.',
          hint3PatternKo: '나는 친구와 점심을 먹어요.',
          hint3Emoji: '🍱',
          hint3Keyword: 'with',
          fallback: true,
        },
      });
    }

    if (
      !pushedMeaningOrMissing &&
      /^i\s+(have|hav|has)\s+/i.test(clean) &&
      !/^i\s+(have|hav|has)\s+(a|an|my|the|two|three|some|many)\b/i.test(clean) &&
      singularNeedsDeterminer.has(lowerWords[2] || '')
    ) {
      pushedMeaningOrMissing = true;
      issues.push({
        priority: 1,
        sentenceIndex: idx,
        hint: {
          targetSentence: s,
          targetPart: s,
          issueType: 'meaning',
          praiseEn: extraPraiseEn || 'Awesome idea! 🧸',
          fixEn: `Look at the ${ordEn} sentence.`,
          questionEn: 'What tiny word goes after have?',
          praiseKo: extraPraiseKo || '멋진 생각이에요! 🧸',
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
      });
    }

    if (
      !pushedMeaningOrMissing &&
      resolvedTopic === 'favorite-toy' &&
      /^i\s+(play|ply)\b/i.test(clean) &&
      !/\bwith\s+it\b/i.test(clean)
    ) {
      pushedMeaningOrMissing = true;
      issues.push({
        priority: 1,
        sentenceIndex: idx,
        hint: {
          targetSentence: s,
          targetPart: s,
          issueType: 'meaning',
          praiseEn: extraPraiseEn || 'Great play idea! 🎮',
          fixEn: `Look at the ${ordEn} sentence.`,
          questionEn: 'What words are missing after play?',
          praiseKo: extraPraiseKo || '재미있는 놀이 이야기예요! 🎮',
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
      });
    }

    // 1b-2. Subject-verb & modal grammar errors ("I likes", "It are", "It is run", "It can runs")
    if (
      !pushedMeaningOrMissing &&
      words.length >= 2 &&
      lowerWords[0] === 'i' &&
      ['likes', 'loves', 'has', 'eats', 'plays', 'runs', 'jumps', 'swims', 'flies', 'is'].includes(lowerWords[1])
    ) {
      pushedMeaningOrMissing = true;
      issues.push({
        priority: 1,
        sentenceIndex: idx,
        hint: {
          targetSentence: s,
          targetPart: words[1],
          issueType: 'meaning',
          praiseEn: extraPraiseEn || 'Great sentence idea! 🌟',
          fixEn: 'Look at the glowing word.',
          questionEn: "With 'I', check this word!",
          praiseKo: extraPraiseKo || '좋은 문장이에요! 🌟',
          fixKo: '반짝이는 단어를 볼까요?',
          questionKo: "'I' 뒤에는 어떤 모양이 맞을까요?",
          hint2En: `Try changing "${words[1]}" after "I"!`,
          hint2Ko: `"I" 뒤에 나오는 "${words[1]}"을 알맞게 고쳐 볼까요?`,
          hint2SuggestedWords: [],
          hint3PatternEn: 'I like my friend.',
          hint3PatternKo: '나는 내 친구를 좋아해요.',
          hint3Emoji: '🤝',
          hint3Keyword: 'like',
          fallback: true,
        },
      });
    }

    if (
      !pushedMeaningOrMissing &&
      words.length >= 2 &&
      lowerWords[0] === 'it' &&
      ['are', 'am'].includes(lowerWords[1])
    ) {
      pushedMeaningOrMissing = true;
      issues.push({
        priority: 1,
        sentenceIndex: idx,
        hint: {
          targetSentence: s,
          targetPart: words[1],
          issueType: 'meaning',
          praiseEn: extraPraiseEn || 'Nice sentence start! 🌟',
          fixEn: 'Look at the glowing word.',
          questionEn: "What little word goes with 'It'?",
          praiseKo: extraPraiseKo || '좋은 문장이에요! 🌟',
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
      });
    }

    if (
      !pushedMeaningOrMissing &&
      words.length >= 3 &&
      lowerWords[0] === 'it' &&
      lowerWords[1] === 'is' &&
      ACTION_WORDS.has(lowerWords[2])
    ) {
      pushedMeaningOrMissing = true;
      issues.push({
        priority: 1,
        sentenceIndex: idx,
        hint: {
          targetSentence: s,
          targetPart: words[1],
          issueType: 'meaning',
          praiseEn: extraPraiseEn || 'Great action idea! 🌟',
          fixEn: 'Look at the glowing word.',
          questionEn: "Use 'is' or 'can' here?",
          praiseKo: extraPraiseKo || '멋진 동작 단어예요! 🌟',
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
      });
    }

    if (
      !pushedMeaningOrMissing &&
      words.length >= 3 &&
      lowerWords[1] === 'can' &&
      (lowerWords[2] === 'to' ||
        (['runs', 'jumps', 'swims', 'flies', 'eats', 'plays', 'walks', 'sings'].includes(lowerWords[2])))
    ) {
      pushedMeaningOrMissing = true;
      issues.push({
        priority: 1,
        sentenceIndex: idx,
        hint: {
          targetSentence: s,
          targetPart: words[2],
          issueType: 'meaning',
          praiseEn: extraPraiseEn || 'Great action word! 🌟',
          fixEn: 'Look at the glowing word.',
          questionEn: "After 'can', check this word!",
          praiseKo: extraPraiseKo || '멋진 동작 단어예요! 🌟',
          fixKo: '반짝이는 단어를 볼까요?',
          questionKo: "'can' 뒤에는 원래 모양의 단어가 와요!",
          hint2En: 'Say "It can" + base word (no -s, no "to")!',
          hint2Ko: '"It can" 뒤에는 -s나 "to" 없이 원래 단어를 써 보세요!',
          hint2SuggestedWords: [],
          hint3PatternEn: 'A fish can swim.',
          hint3PatternKo: '물고기는 수영할 수 있어요.',
          hint3Emoji: '🐟',
          hint3Keyword: 'swim',
          fallback: true,
        },
      });
    }

    // 1c. Missing "is"/"are" or missing "can" (e.g., "It small.", "It jump.", "It a bird.")
    const hasVerb = lowerWords.some((w) =>
      ['is', 'am', 'are', 'like', 'likes', 'love', 'loves', 'can', 'go', 'goes', 'eat', 'eats', 'play', 'plays', 'ride', 'rides', 'fly', 'flies', 'swim', 'swims', 'run', 'runs', 'jump', 'jumps', 'have', 'has', 'see', 'sees', 'si'].includes(w)
    );
    const looksLikeMissingIs =
      !hasVerb &&
      words.length >= 2 &&
      (SUBJECT_WORDS.has(lowerWords[0]) || lowerWords[0] === 'the' || lowerWords[0] === 'my') &&
      (ADJECTIVE_WORDS.has(lowerWords[lowerWords.length - 1]) || lowerWords[1] === 'a' || lowerWords[1] === 'an');

    const hasGibberish = words.some(
      (w) => /(.)\1{3,}/.test(w) || (w.length >= 4 && /^[bcdfghjklmnpqrstvwxz]+$/i.test(w))
    );

    const missingCanInItAction =
      words.length >= 2 &&
      lowerWords[0] === 'it' &&
      ACTION_WORDS.has(lowerWords[1]);

    if (!pushedMeaningOrMissing && missingCanInItAction) {
      pushedMeaningOrMissing = true;
      issues.push({
        priority: 1,
        sentenceIndex: idx,
        hint: {
          targetSentence: s,
          targetPart: s,
          issueType: 'meaning',
          praiseEn: extraPraiseEn || 'Great action idea! 🌟',
          fixEn: `Look at the ${ordEn} sentence.`,
          questionEn: 'What little word goes before the action?',
          praiseKo: extraPraiseKo || '멋진 동작 단어예요! 🌟',
          fixKo: `${ordKo} 문장을 볼까요?`,
          questionKo: '동작 단어 앞에 어떤 짧은 말이 빠졌을까요?',
          hint2En: `Try adding "can" after "It"!`,
          hint2Ko: '"It" 뒤에 "can"을 넣어 볼까요?',
          hint2SuggestedWords: ['can'],
          hint3PatternEn: 'A fish can swim.',
          hint3PatternKo: '물고기는 수영할 수 있어요.',
          hint3Emoji: '🐟',
          hint3Keyword: 'can',
          fallback: true,
        },
      });
    }

    if (
      !pushedMeaningOrMissing &&
      (looksLikeMissingIs ||
        hasGibberish ||
        (!hasVerb && words.length >= 2 && !/^(it is|i like|it can|i eat|i have|i play)/i.test(clean)))
    ) {
      pushedMeaningOrMissing = true;
      issues.push({
        priority: 1,
        sentenceIndex: idx,
        hint: {
          targetSentence: s,
          targetPart: s,
          issueType: 'meaning',
          praiseEn: extraPraiseEn || 'Great idea for your story! 🌟',
          fixEn: `Look at the ${ordEn} sentence.`,
          questionEn: looksLikeMissingIs ? 'What little word is missing?' : 'Can you make this clearer?',
          praiseKo: extraPraiseKo || '좋은 생각이에요! 🌟',
          fixKo: `${ordKo} 문장을 볼까요?`,
          questionKo: looksLikeMissingIs ? '중간에 어떤 짧은 단어가 빠졌을까요?' : '뜻이 더 잘 통하게 고쳐 볼까요?',
          hint2En: looksLikeMissingIs
            ? `Say "${clean}" aloud. Is "is" missing?`
            : `Tell more about "${topicTitle}" clearly.`,
          hint2Ko: looksLikeMissingIs
            ? `"${clean}"을 소리 내어 읽어 보세요. "is"가 빠졌을까요?`
            : `"${topicTitle}"에 대해 뜻이 잘 통하게 단어를 넣어 보세요.`,
          hint2SuggestedWords: looksLikeMissingIs ? ['is'] : basketWords.slice(0, 3),
          hint3PatternEn: isEx.en,
          hint3PatternKo: isEx.ko,
          hint3Emoji: isEx.emoji,
          hint3Keyword: isEx.kw,
          fallback: true,
        },
      });
    }

    // Priority (2): Incomplete stem like "It is." / "I like my." / "I eat it with." / "I have a." / "I play with it."
    if (
      !pushedMeaningOrMissing &&
      /^(it is|i like|i like my|it can|i eat|i eat it|i eat it with|i have|i have a|i play|i play with|i play with it)$/i.test(clean)
    ) {
      const lowerClean = clean.toLowerCase();
      let hint3En = isEx.en;
      let hint3Ko = isEx.ko;
      let hint3Emoji = isEx.emoji;
      let hint3Kw = isEx.kw;
      if (lowerClean.includes('can')) {
        hint3En = 'A fish can swim.';
        hint3Ko = '물고기는 수영할 수 있어요.';
        hint3Emoji = '🐟';
        hint3Kw = 'can';
      } else if (lowerClean.includes('eat')) {
        hint3En = 'I eat lunch with my friend.';
        hint3Ko = '나는 친구와 점심을 먹어요.';
        hint3Emoji = '🍱';
        hint3Kw = 'with';
      } else if (lowerClean.includes('have')) {
        hint3En = 'I have a hat.';
        hint3Ko = '나는 모자가 있어요.';
        hint3Emoji = '🧢';
        hint3Kw = 'a';
      } else if (lowerClean.includes('play')) {
        hint3En = 'I play with it at the park.';
        hint3Ko = '나는 공원에서 그것으로 놀아요.';
        hint3Emoji = '🌳';
        hint3Kw = 'with it';
      }
      pushedMeaningOrMissing = true;
      issues.push({
        priority: 2,
        sentenceIndex: idx,
        hint: {
          targetSentence: s,
          targetPart: s,
          issueType: 'missing',
          praiseEn: extraPraiseEn || 'Great start on your sentence! 🦕',
          fixEn: `Look at the ${ordEn} sentence.`,
          questionEn: 'What word can you add here?',
          praiseKo: extraPraiseKo || '멋진 시작이에요! 🦕',
          fixKo: `${ordKo} 문장을 볼까요?`,
          questionKo: '여기에 어떤 단어를 더 넣을 수 있을까요?',
          hint2En: `Something is missing after "${clean}." Pick a word!`,
          hint2Ko: `"${clean}." 뒤에 말이 빠졌어요. 단어 하나를 넣어 볼까요?`,
          hint2SuggestedWords: basketWords.slice(0, 3),
          hint3PatternEn: hint3En,
          hint3PatternKo: hint3Ko,
          hint3Emoji: hint3Emoji,
          hint3Keyword: hint3Kw,
          fallback: true,
        },
      });
    }

    // Priority (1)/(2) blank completeness check on matched target sentences when all words are recognized
    let pushedBlankIssue = pushedMeaningOrMissing;
    if (!pushedMeaningOrMissing && !hasUnknownWord && inTargetSet && kind !== 'extra') {
      const blankCheck = isBlankCompleteForTarget(s, kind);
      if (!blankCheck.complete) {
        const cfg = getMissingTargetConfig(kind, basketWords);
        pushedBlankIssue = true;
        issues.push({
          priority: blankCheck.wrongRow ? 1 : 2,
          sentenceIndex: idx,
          hint: {
            targetSentence: s,
            targetPart: s,
            issueType: blankCheck.wrongRow ? 'meaning' : 'missing',
            praiseEn: extraPraiseEn || 'Great start on your sentence! 🦕',
            fixEn: `Look at the ${ordEn} sentence.`,
            questionEn: blankCheck.wrongRow ? cfg.questionEn : 'Can you finish the blank?',
            praiseKo: extraPraiseKo || '멋진 시작이에요! 🦕',
            fixKo: `${ordKo} 문장을 볼까요?`,
            questionKo: blankCheck.wrongRow ? cfg.questionKo : '빈칸 단어를 끝까지 채워 볼까요?',
            hint2En: blankCheck.wrongRow
              ? `Pick a matching word from this row in your Word Basket!`
              : `Check "${clean}." Make sure the full word is there!`,
            hint2Ko: blankCheck.wrongRow
              ? '단어 바구니에서 이 문장에 맞는 줄의 단어를 골라 보세요!'
              : `"${clean}."의 마지막 단어가 다 쓰였는지 확인해 볼까요?`,
            hint2SuggestedWords: basketWords.slice(0, 3),
            hint3PatternEn: cfg.hint3PatternEn,
            hint3PatternKo: cfg.hint3PatternKo,
            hint3Emoji: cfg.hint3Emoji,
            hint3Keyword: cfg.hint3Keyword,
            fallback: true,
          },
        });
      }
    }

    // Priority (3): Capital letter or period
    if (/^[a-z]/.test(s)) {
      const firstChar = s.charAt(0);
      issues.push({
        priority: 3,
        sentenceIndex: idx,
        hint: {
          targetSentence: s,
          targetPart: firstChar,
          issueType: 'capital',
          praiseEn: extraPraiseEn || 'You wrote great ideas! 🐾',
          fixEn: `Look at the ${ordEn} sentence.`,
          questionEn: 'How does a sentence start?',
          praiseKo: extraPraiseKo || '멋진 생각을 잘 썼어요! 🐾',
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
      });
    } else if (!/[.!?]$/.test(s)) {
      const lastWord = words[words.length - 1] || s;
      issues.push({
        priority: 3,
        sentenceIndex: idx,
        hint: {
          targetSentence: s,
          targetPart: lastWord,
          issueType: 'period',
          praiseEn: extraPraiseEn || 'Your sentences read nicely! 🌟',
          fixEn: `Look at the ${ordEn} sentence.`,
          questionEn: 'What goes at the end?',
          praiseKo: extraPraiseKo || '문장을 정말 잘 썼어요! 🌟',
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
      });
    }

    // Priority (4): Spelling (known Grade-3 typos OR any non-word not in topic word list / English dictionary)
    const typoWord = words.find((w) => COMMON_TYPOS[w.toLowerCase()]);
    const unknownWord = wordCheck.unknownWords[0]?.word;
    const spellingTarget = typoWord || unknownWord;
    if (spellingTarget && !pushedBlankIssue) {
      const spDiag = classifySpellingMistake(spellingTarget, resolvedTopic);
      issues.push({
        priority: 4,
        sentenceIndex: idx,
        hint: {
          targetSentence: s,
          targetPart: spellingTarget,
          issueType: 'spelling',
          praiseEn: extraPraiseEn || 'I love your story words! 🐾',
          fixEn: 'Take a close look at this word.',
          questionEn: 'Can you fix it yourself?',
          praiseKo: extraPraiseKo || '고른 단어들이 정말 좋아요! 🐾',
          fixKo: '반짝이는 단어를 자세히 살펴보세요.',
          questionKo: '스스로 글자를 고쳐 볼 수 있을까요?',
          hint2En: spDiag.hint2En,
          hint2Ko: spDiag.hint2Ko,
          hint2SuggestedWords: [],
          hint3PatternEn: resolvedTopic === 'favorite-food' ? 'The milk is cold.' : resolvedTopic === 'favorite-toy' ? 'I have a hat.' : 'This is a cat.',
          hint3PatternKo: resolvedTopic === 'favorite-food' ? '우유는 차가워요.' : resolvedTopic === 'favorite-toy' ? '나는 모자가 있어요.' : '이것은 고양이예요.',
          hint3Emoji: resolvedTopic === 'favorite-food' ? '🥛' : resolvedTopic === 'favorite-toy' ? '🧢' : '🐱',
          hint3Keyword: resolvedTopic === 'favorite-toy' ? 'a' : 'is',
          fallback: true,
        },
      });
    } else if (
      inTargetSet &&
      kind !== 'extra' &&
      !issues.some((it) => it.sentenceIndex === idx && it.priority >= 1) &&
      !isTopicTargetSentenceCorrect(s, kind, basketWords)
    ) {
      // Enforce the exact same strict check as the green checkmark and stickers
      const blankText = extractSentenceBlankText(s, kind);
      const normalizedBlank = normalizeBlankText(blankText);
      const matchesCard = Boolean(
        normalizedBlank &&
          TARGET_ROW_CARD_WORDS[kind].some((c) => normalizeBlankText(c) === normalizedBlank)
      );
      if (!matchesCard && blankText) {
        issues.push({
          priority: 4,
          sentenceIndex: idx,
          hint: {
            targetSentence: s,
            targetPart: blankText,
            issueType: 'meaning',
            praiseEn: extraPraiseEn || 'I love your story words! 🐾',
            fixEn: 'Take a close look at this word.',
            questionEn: 'Can you pick a basket word?',
            praiseKo: extraPraiseKo || '고른 단어들이 정말 좋아요! 🐾',
            fixKo: '반짝이는 단어를 자세히 살펴보세요.',
            questionKo: '단어 바구니에 있는 단어로 골라 볼까요?',
            hint2En: 'Pick a matching word from your Word Basket! 🧺',
            hint2Ko: '단어 바구니에서 이 줄에 맞는 단어를 골라 보세요! 🧺',
            hint2SuggestedWords: basketWords.slice(0, 3),
            hint3PatternEn: resolvedTopic === 'favorite-food' ? 'The milk is cold.' : resolvedTopic === 'favorite-toy' ? 'I have a hat.' : 'This is a cat.',
            hint3PatternKo: resolvedTopic === 'favorite-food' ? '우유는 차가워요.' : resolvedTopic === 'favorite-toy' ? '나는 모자가 있어요.' : '이것은 고양이예요.',
            hint3Emoji: resolvedTopic === 'favorite-food' ? '🥛' : resolvedTopic === 'favorite-toy' ? '🧢' : '🐱',
            hint3Keyword: resolvedTopic === 'favorite-toy' ? 'a' : 'is',
            fallback: true,
          },
        });
      } else {
        issues.push({
          priority: 3,
          sentenceIndex: idx,
          hint: {
            targetSentence: s,
            targetPart: words[1] || words[0] || s,
            issueType: 'meaning',
            praiseEn: extraPraiseEn || 'You wrote great ideas! 🐾',
            fixEn: `Look at the ${ordEn} sentence.`,
            questionEn: 'Check the first words carefully?',
            praiseKo: extraPraiseKo || '멋진 생각을 잘 썼어요! 🐾',
            fixKo: `${ordKo} 문장을 볼까요?`,
            questionKo: '문장 앞부분의 글자와 철자를 확인해 볼까요?',
            hint2En: 'Check the starter words and capital letters!',
            hint2Ko: '문장 시작 단어와 대소문자를 확인해 보세요!',
            hint2SuggestedWords: [],
            hint3PatternEn: isEx.en,
            hint3PatternKo: isEx.ko,
            hint3Emoji: isEx.emoji,
            hint3Keyword: isEx.kw,
            fallback: true,
          },
        });
      }
    }
  });

  // Check EVERY word written in the draft against the topic list & English dictionary
  // so an unknown/non-word in any sentence (e.g., if verb typo caused extra classification) is still caught!
  const allWordCheck = checkTopicWords(draft, resolvedTopic);
  for (const finding of allWordCheck.unknownWords) {
    const alreadyFlagged = issues.some(
      (it) =>
        it.hint.issueType === 'spelling' &&
        (it.hint.targetPart || '').toLowerCase() === finding.word.toLowerCase()
    );
    if (!alreadyFlagged) {
      const sentIdx = findSentenceIndex(sentences, finding.sentence);
      const spDiag = classifySpellingMistake(finding.word, resolvedTopic);
      issues.push({
        priority: 4,
        sentenceIndex: sentIdx,
        hint: {
          targetSentence: finding.sentence,
          targetPart: finding.word,
          issueType: 'spelling',
          praiseEn: hasExtraSentences ? 'Love your extra sentence too! 🌟' : 'I love your story words! 🐾',
          fixEn: 'Take a close look at this word.',
          questionEn: 'Can you fix it yourself?',
          praiseKo: hasExtraSentences ? '추가로 쓴 문장도 정말 멋져요! 🌟' : '고른 단어들이 정말 좋아요! 🐾',
          fixKo: '반짝이는 단어를 자세히 살펴보세요.',
          questionKo: '스스로 글자를 고쳐 볼 수 있을까요?',
          hint2En: spDiag.hint2En,
          hint2Ko: spDiag.hint2Ko,
          hint2SuggestedWords: [],
          hint3PatternEn: resolvedTopic === 'favorite-food' ? 'The milk is cold.' : resolvedTopic === 'favorite-toy' ? 'I have a hat.' : 'This is a cat.',
          hint3PatternKo: resolvedTopic === 'favorite-food' ? '우유는 차가워요.' : resolvedTopic === 'favorite-toy' ? '나는 모자가 있어요.' : '이것은 고양이예요.',
          hint3Emoji: resolvedTopic === 'favorite-food' ? '🥛' : resolvedTopic === 'favorite-toy' ? '🧢' : '🐱',
          hint3Keyword: resolvedTopic === 'favorite-toy' ? 'a' : 'is',
          fallback: true,
        },
      });
    }
  }

  // Sort strictly by priority (0 -> 1 -> 2 -> 3 -> 4), then by earliest sentence
  issues.sort((a, b) => a.priority - b.priority || a.sentenceIndex - b.sentenceIndex);
  return issues;
}

function buildFallbackHint(
  draft: string,
  topicTitle: string,
  basketWords: string[],
  skipTargets: string[] = [],
  topicId?: string
): DinoHintResponse {
  const resolvedTopic = resolveTopicId(topicTitle, topicId);
  const sentences = splitSentences(draft);
  const lastSentence = sentences[sentences.length - 1] || draft.trim();
  const skipSet = new Set(skipTargets.map((t) => t.trim().toLowerCase()).filter(Boolean));

  const allIssues = collectAllIssues(draft, topicTitle, basketWords, resolvedTopic);
  const filteredIssues = allIssues.filter((item) => {
    const part = (item.hint.targetPart || '').trim().toLowerCase();
    const sent = item.hint.targetSentence.trim().toLowerCase();
    const fix = item.hint.fixEn.trim().toLowerCase();
    if (item.priority === 0) {
      return !skipSet.has(fix);
    }
    return !skipSet.has(part) && !skipSet.has(sent) && !skipSet.has(fix);
  });

  // Never declare writing "great" if any target sentence fails the strict check or is missing
  const evalRes = evaluateTopicTargetSentences(draft, resolvedTopic, basketWords);
  const missingTargetIssues = allIssues.filter((item) => item.priority === 0);
  const issues =
    filteredIssues.length > 0
      ? filteredIssues
      : missingTargetIssues.length > 0
        ? missingTargetIssues
        : evalRes.correctCount < 3 && allIssues.length > 0
          ? [allIssues[0]]
          : [];

  if (issues.length > 0) {
    return issues[0].hint;
  }

  const wordCheck = checkTopicWords(draft, resolvedTopic);
  const hasRealExtraWord = wordCheck.realExtraWords.length > 0;

  return {
    targetSentence: lastSentence,
    targetPart: '',
    issueType: 'great',
    praiseEn: hasRealExtraWord
      ? 'I think this word is OK. Check your Word Basket! 🧺 All three sentences are great! 🎉'
      : 'Wow! All three sentences are perfect! 🎉',
    fixEn: '',
    questionEn: '',
    praiseKo: hasRealExtraWord
      ? '이 단어도 괜찮은 것 같아요! 단어 바구니도 확인해 보세요! 🧺 세 문장 모두 멋져요!'
      : '세 문장 모두 완벽해요!',
    fixKo: '',
    questionKo: '',
    hint2En: '',
    hint2Ko: '',
    hint2SuggestedWords: [],
    hint3PatternEn: '',
    hint3PatternKo: '',
    hint3Emoji: '🎉',
    fallback: true,
  };
}

function sanitizeAiHint(
  raw: Partial<DinoHintResponse>,
  draft: string,
  topicTitle: string,
  basketWords: string[],
  skipTargets: string[] = [],
  topicId?: string
): DinoHintResponse {
  const resolvedTopic = resolveTopicId(topicTitle, topicId);
  const fallback = buildFallbackHint(draft, topicTitle, basketWords, skipTargets, resolvedTopic);
  const sentences = splitSentences(draft);

  // Two-gate perfection rule:
  // "Nothing to fix" ONLY when BOTH app check (fallback.issueType === 'great') AND AI check (raw.issueType === 'great') pass.
  if (fallback.issueType === 'great') {
    if (!raw.issueType || raw.issueType === 'great') {
      return fallback;
    }
    // AI found a grammar, spelling, capital, period, or meaning problem in the writing!
  } else {
    // App check found a real problem — NEVER allow AI to mark it 'great'
    if (!raw.issueType || raw.issueType === 'great') {
      return fallback;
    }
    if (
      fallback.fixEn.startsWith('One sentence is missing:') ||
      fallback.issueType === 'missing' ||
      fallback.issueType === 'off_topic'
    ) {
      return fallback;
    }
    if (
      fallback.issueType === 'spelling' &&
      (raw.issueType !== 'spelling' ||
        (raw.targetPart || '').trim().toLowerCase() !== (fallback.targetPart || '').trim().toLowerCase())
    ) {
      return fallback;
    }
  }

  const candidateTarget = (raw.targetSentence || '').trim();
  const targetInDraft =
    candidateTarget && draft.toLowerCase().includes(candidateTarget.toLowerCase())
      ? candidateTarget
      : fallback.targetSentence || sentences[0] || draft.trim();

  const candidatePart = (raw.targetPart || '').trim();
  const fallbackPart =
    fallback.targetPart || targetInDraft.split(/\s+/).filter(Boolean).pop() || targetInDraft;
  const targetPartInDraft =
    candidatePart && draft.toLowerCase().includes(candidatePart.toLowerCase())
      ? candidatePart
      : fallbackPart;

  const sentIdx = findSentenceIndex(sentences, targetInDraft);
  const ordEn = ordinalSentenceWord(sentIdx);
  const ordKo = ordinalSentenceKorean(sentIdx);
  const isEx = getTopicIsExample(resolvedTopic);

  const defaultPraiseEn = fallback.issueType === 'great' ? 'You wrote great ideas! 🐾' : fallback.praiseEn;
  const defaultFixEn =
    fallback.fixEn || (raw.issueType === 'spelling' ? 'Take a close look at this word.' : `Look at the ${ordEn} sentence.`);
  const defaultQuestionEn =
    fallback.questionEn || (raw.issueType === 'spelling' ? 'Can you fix it yourself?' : 'Can you check this word?');
  const defaultPraiseKo = fallback.issueType === 'great' ? '멋진 생각을 잘 썼어요! 🐾' : fallback.praiseKo;
  const defaultFixKo =
    fallback.fixKo || (raw.issueType === 'spelling' ? '반짝이는 단어를 자세히 살펴보세요.' : `${ordKo} 문장을 볼까요?`);
  const defaultQuestionKo =
    fallback.questionKo || (raw.issueType === 'spelling' ? '스스로 글자를 고쳐 볼 수 있을까요?' : '여기를 한 번 다시 확인해 볼까요?');
  const defaultHint2En =
    fallback.hint2En ||
    (raw.issueType === 'spelling' ? 'Check each letter slowly! Sound it out!' : 'Look closely and check each word!');
  const defaultHint2Ko =
    fallback.hint2Ko ||
    (raw.issueType === 'spelling' ? '글자를 하나씩 천천히 살펴보고 소리 내어 읽어 보세요!' : '단어를 하나씩 천천히 살펴보세요!');
  const defaultHint3En = fallback.hint3PatternEn || isEx.en;
  const defaultHint3Ko = fallback.hint3PatternKo || isEx.ko;

  const praiseEn = BANNED_WORD_RE.test(raw.praiseEn || '')
    ? defaultPraiseEn
    : trimToSevenWords(raw.praiseEn || defaultPraiseEn);

  // Never allow vague "this sentence" / "that sentence" in fixEn
  let rawFixEn = (raw.fixEn || defaultFixEn).trim();
  if (/\b(this|that|your)\s+sentence\b/i.test(rawFixEn) || BANNED_WORD_RE.test(rawFixEn)) {
    rawFixEn = raw.issueType === 'spelling' ? 'Take a close look at this word.' : `Look at the ${ordEn} sentence.`;
  }
  const fixEn = trimToSevenWords(rawFixEn);

  let questionEn = BANNED_WORD_RE.test(raw.questionEn || '')
    ? defaultQuestionEn
    : trimToSevenWords(raw.questionEn || defaultQuestionEn);
  if (!questionEn.endsWith('?')) {
    questionEn = `${questionEn.replace(/[.!]+$/, '')}?`;
  }

  let rawFixKo = (raw.fixKo || defaultFixKo).trim();
  if (/이\s*문장/.test(rawFixKo)) {
    rawFixKo = `${ordKo} 문장을 볼까요?`;
  }

  // Never allow the AI to show the student's corrected sentence inside any field
  const normalizeCmp = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const draftNorm = normalizeCmp(draft);
  const hint3Candidate = (raw.hint3PatternEn || '').trim();
  const hint3Safe =
    hint3Candidate &&
    !BANNED_WORD_RE.test(hint3Candidate) &&
    normalizeCmp(hint3Candidate) !== draftNorm
      ? hint3Candidate
      : defaultHint3En;

  const validIssueTypes: HintIssueType[] = ['meaning', 'missing', 'capital', 'period', 'spelling', 'off_topic', 'great'];
  const issueType: HintIssueType = validIssueTypes.includes(raw.issueType as HintIssueType)
    ? (raw.issueType as HintIssueType)
    : fallback.issueType;

  // For capital letter issues, highlight ONLY the first letter (PRD H1 rule)
  const finalTargetPart =
    issueType === 'capital' && /^[a-z]/.test(targetInDraft)
      ? targetInDraft.charAt(0)
      : targetPartInDraft;

  // Never reveal the corrected spelling word in hint2En or hint2SuggestedWords
  const knownFix = COMMON_TYPOS[finalTargetPart.toLowerCase()];
  const spDiag = issueType === 'spelling' ? classifySpellingMistake(finalTargetPart, resolvedTopic) : null;
  const rawHint2En = (raw.hint2En || defaultHint2En).trim();
  const leaksKnownFix =
    issueType === 'spelling' &&
    Boolean(knownFix) &&
    new RegExp(`\\b${knownFix}\\b`, 'i').test(rawHint2En);
  const safeHint2En =
    issueType === 'capital'
      ? 'Is this a big letter or a small letter?'
      : issueType === 'period'
        ? 'What goes at the end? A dot?'
        : issueType === 'spelling' && spDiag
          ? BANNED_WORD_RE.test(rawHint2En) || leaksKnownFix
            ? spDiag.hint2En
            : spDiag.subtype !== 'other'
              ? spDiag.hint2En
              : rawHint2En
          : BANNED_WORD_RE.test(rawHint2En) || leaksKnownFix
            ? defaultHint2En
            : rawHint2En;

  const safeHint2Ko =
    issueType === 'capital'
      ? '이 글자가 큰 글자(대문자)일까요, 작은 글자(소문자)일까요?'
      : issueType === 'period'
        ? '문장 끝에는 무엇이 들어갈까요? 마침표(.)일까요?'
        : issueType === 'spelling' && spDiag && (leaksKnownFix || spDiag.subtype !== 'other')
          ? spDiag.hint2Ko
          : (raw.hint2Ko || defaultHint2Ko).trim();

  const safeHint3En =
    issueType === 'capital'
      ? 'Sam is my friend.'
      : issueType === 'period'
        ? 'I like cats.'
        : hint3Safe;
  const safeHint3Ko =
    issueType === 'capital'
      ? '샘은 내 친구예요.'
      : issueType === 'period'
        ? '나는 고양이를 좋아해요.'
        : (raw.hint3PatternKo || defaultHint3Ko).trim();
  const safeHint3Emoji =
    issueType === 'capital'
      ? '👋'
      : issueType === 'period'
        ? '🐱'
        : (raw.hint3Emoji || fallback.hint3Emoji || isEx.emoji || '☀️').trim();
  const safeHint3Keyword =
    issueType === 'capital'
      ? 'S'
      : issueType === 'period'
        ? '.'
        : (raw.hint3Keyword || fallback.hint3Keyword || isEx.kw || '').trim() || undefined;

  const safeSuggestedWords =
    issueType === 'spelling' || issueType === 'off_topic'
      ? []
      : Array.isArray(raw.hint2SuggestedWords)
        ? raw.hint2SuggestedWords.slice(0, 3).map((w) => String(w))
        : fallback.hint2SuggestedWords;

  return {
    targetSentence: targetInDraft,
    targetPart: finalTargetPart,
    issueType,
    praiseEn,
    fixEn,
    questionEn,
    praiseKo: (raw.praiseKo || defaultPraiseKo).trim(),
    fixKo: rawFixKo,
    questionKo: (raw.questionKo || defaultQuestionKo).trim(),
    hint2En: safeHint2En,
    hint2Ko: safeHint2Ko,
    hint2SuggestedWords: safeSuggestedWords,
    hint3PatternEn: safeHint3En,
    hint3PatternKo: safeHint3Ko,
    hint3Emoji: safeHint3Emoji,
    hint3Keyword: safeHint3Keyword,
    fallback: false,
  };
}

function buildFallbackCorrectedSample(finalText: string, topicId?: TopicId): string {
  const sentences = splitSentences(finalText);
  if (sentences.length === 0) return finalText;

  const fixed = sentences.map((s) => {
    let clean = s.replace(/[.!?]+$/, '').trim();
    const words = clean.split(/\s+/).filter(Boolean);
    if (words.length === 0) return '';

    // Replace common typos (like si -> is)
    const fixedWords = words.map((w) => {
      const rep = COMMON_TYPOS[w.toLowerCase()];
      if (!rep) return w;
      return /^[A-Z]/.test(w) ? rep.charAt(0).toUpperCase() + rep.slice(1) : rep;
    });

    // Fix common broken starters & grammar patterns cleanly for Step 5 sample
    if (/^(t|ti)$/i.test(fixedWords[0] || '')) {
      fixedWords[0] = 'It';
    }
    if (/^i$/i.test(fixedWords[0] || '') && /^likes$/i.test(fixedWords[1] || '')) {
      fixedWords[1] = 'like';
    }
    if (/^it$/i.test(fixedWords[0] || '') && /^(are|am)$/i.test(fixedWords[1] || '')) {
      fixedWords[1] = 'is';
    }

    if (fixedWords.length === 1 && ACTION_WORDS.has(fixedWords[0].toLowerCase())) {
      clean = `It can ${fixedWords[0].toLowerCase()}`;
    } else if (
      topicId === 'favorite-animal' &&
      /^i$/i.test(fixedWords[0]) &&
      /^like$/i.test(fixedWords[1] || '') &&
      fixedWords.length === 3 &&
      ['dog', 'cat', 'rabbit', 'bird'].includes(fixedWords[2].toLowerCase())
    ) {
      clean = `I like my ${fixedWords[2].toLowerCase()}`;
    } else if (
      fixedWords.length >= 2 &&
      /^it$/i.test(fixedWords[0]) &&
      ACTION_WORDS.has((fixedWords[1] || '').toLowerCase())
    ) {
      clean = `It can ${fixedWords.slice(1).join(' ')}`;
    } else if (
      topicId === 'favorite-toy' &&
      /^i$/i.test(fixedWords[0]) &&
      /^have$/i.test(fixedWords[1] || '') &&
      fixedWords[2] &&
      !/^(a|an)$/i.test(fixedWords[2])
    ) {
      clean = `I have a ${fixedWords.slice(2).join(' ')}`;
    } else if (
      topicId === 'favorite-toy' &&
      /^i$/i.test(fixedWords[0]) &&
      /^play$/i.test(fixedWords[1] || '') &&
      !/\bwith\s+it\b/i.test(fixedWords.join(' '))
    ) {
      clean = `I play with it ${fixedWords.slice(2).join(' ')}`.trim();
    } else if (
      topicId === 'favorite-food' &&
      /^i$/i.test(fixedWords[0]) &&
      /^eat$/i.test(fixedWords[1] || '') &&
      !/\bwith\b/i.test(fixedWords.join(' '))
    ) {
      const rest = fixedWords.slice(2).filter((w) => w.toLowerCase() !== 'it');
      clean = `I eat it with ${rest.join(' ')}`.trim();
    } else if (
      fixedWords.length >= 2 &&
      (SUBJECT_WORDS.has(fixedWords[0].toLowerCase()) || fixedWords[0].toLowerCase() === 'the' || fixedWords[0].toLowerCase() === 'my') &&
      !fixedWords.some((w) => ['is', 'am', 'are', 'can', 'like', 'likes', 'love', 'go', 'eat', 'have', 'has', 'see'].includes(w.toLowerCase())) &&
      (ADJECTIVE_WORDS.has(fixedWords[fixedWords.length - 1].toLowerCase()) || fixedWords[1].toLowerCase() === 'a' || fixedWords[1].toLowerCase() === 'an')
    ) {
      clean = `${fixedWords[0]} is ${fixedWords.slice(1).join(' ')}`;
    } else {
      clean = fixedWords.join(' ');
    }

    clean = clean.charAt(0).toUpperCase() + clean.slice(1);
    if (!/[.!?]$/.test(s)) {
      return `${clean}.`;
    }
    const endMark = s.slice(-1);
    return `${clean}${endMark}`;
  });

  return fixed.filter(Boolean).join(' ');
}

interface AuthedRequest extends Request {
  session?: StoredSession;
}

async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): Promise<void> {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) {
    res.status(401).json({ error: 'Please sign in first.' });
    return;
  }
  const db = await loadDb();
  const session = db.sessions[token];
  if (!session) {
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }
  req.session = session;
  next();
}

async function requireTeacher(req: AuthedRequest, res: Response, next: NextFunction): Promise<void> {
  await requireAuth(req, res, () => {
    if (!req.session || req.session.role !== 'teacher' || req.session.email?.toLowerCase() !== TEACHER_EMAIL) {
      res.status(403).json({ error: 'Teacher access required.' });
      return;
    }
    next();
  });
}

// Wraps a handler so a rejected promise (e.g. a storage failure) reaches the JSON error handler.
function wrapAsync(handler: (req: any, res: Response, next: NextFunction) => unknown) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

export function createApp(): express.Express {
  const app = express();
  app.use(express.json({ limit: '100kb' }));
  const rawGet = app.get.bind(app);
  const rawPost = app.post.bind(app);
  (app as any).get = (route: any, ...handlers: any[]) =>
    handlers.length === 0 ? rawGet(route) : rawGet(route, ...handlers.map((h) => wrapAsync(h)));
  (app as any).post = (route: any, ...handlers: any[]) => rawPost(route, ...handlers.map((h) => wrapAsync(h)));

  // Auth: Student sign-in (nickname/classroom name)
  app.post('/api/auth/student', async (req: Request, res: Response) => {
    const rawName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    if (!rawName || rawName.length > 40) {
      res.status(400).json({ error: 'Please enter a short student nickname (1–40 characters).' });
      return;
    }

    const db = await loadDb();
    const studentId = sanitizeStudentId(rawName);
    if (!db.students[studentId]) {
      db.students[studentId] = {
        id: studentId,
        name: rawName,
        currentLevel: 1,
        consecutiveFirstFixes: 0,
        consecutiveStucks: 0,
        stickers: [],
        dinoFriends: [],
        updatedAt: new Date().toISOString(),
      };
    }

    const token = crypto.randomBytes(32).toString('hex');
    const session: StoredSession = {
      token,
      role: 'student',
      userId: studentId,
      name: db.students[studentId].name,
      createdAt: new Date().toISOString(),
    };
    db.sessions[token] = session;
    await saveDb(db);

    res.json({
      session,
      profile: db.students[studentId],
    });
  });

  // Auth: Check teacher passcode status
  app.get('/api/auth/teacher-status', async (_req: Request, res: Response) => {
    const db = await loadDb();
    const envConfigured = Boolean(process.env.TEACHER_PASSCODE && process.env.TEACHER_PASSCODE.trim().length > 0);
    res.json({
      teacherEmailMasked: maskEmail(TEACHER_EMAIL),
      passcodeClaimed: envConfigured || Boolean(db.teacherPasscodeHash),
      envConfigured,
    });
  });

  // Auth: Teacher sign-in (email + passcode, or first-run claim if unset)
  app.post('/api/auth/teacher', async (req: Request, res: Response) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    const isSetup = Boolean(req.body?.isSetup);

    if (!email || email !== TEACHER_EMAIL) {
      res.status(403).json({ error: 'This email does not match the authorized teacher email.' });
      return;
    }

    if (!passcode || passcode.length < 4 || passcode.length > 64) {
      res.status(400).json({ error: 'Please enter a passcode (4–64 characters).' });
      return;
    }

    const db = await loadDb();
    const envPasscode = process.env.TEACHER_PASSCODE?.trim();

    if (envPasscode) {
      if (!verifyPlainSecret(passcode, envPasscode)) {
        res.status(401).json({ error: 'Incorrect teacher passcode.' });
        return;
      }
    } else if (!db.teacherPasscodeHash) {
      if (!isSetup) {
        res.status(400).json({ error: 'Teacher passcode has not been set up yet.' });
        return;
      }
      db.teacherPasscodeHash = hashPasscode(passcode);
    } else {
      if (!verifyPasscodeHash(passcode, db.teacherPasscodeHash)) {
        res.status(401).json({ error: 'Incorrect teacher passcode.' });
        return;
      }
    }

    const token = crypto.randomBytes(32).toString('hex');
    const session: StoredSession = {
      token,
      role: 'teacher',
      userId: 'teacher-admin',
      name: 'Teacher',
      email: TEACHER_EMAIL,
      createdAt: new Date().toISOString(),
    };
    db.sessions[token] = session;
    await saveDb(db);

    res.json({ session });
  });

  // Auth: Logout
  app.post('/api/auth/logout', async (req: Request, res: Response) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    if (token) {
      const db = await loadDb();
      delete db.sessions[token];
      await saveDb(db);
    }
    res.json({ ok: true });
  });

  // Current student profile
  app.get('/api/me', requireAuth, async (req: AuthedRequest, res: Response) => {
    const session = req.session!;
    if (session.role === 'teacher') {
      res.json({
        session,
        profile: null,
      });
      return;
    }
    const db = await loadDb();
    const profile = db.students[session.userId];
    res.json({ session, profile });
  });

  // Student's own records ONLY
  app.get('/api/records', requireAuth, async (req: AuthedRequest, res: Response) => {
    const session = req.session!;
    const db = await loadDb();
    const ownRecords = db.records
      .filter((r) => r.studentId === session.userId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    res.json({ records: ownRecords });
  });

  // Save completed writing + compute level up/down + award stickers + hatch dino eggs
  app.post('/api/records', requireAuth, async (req: AuthedRequest, res: Response) => {
    const session = req.session!;
    if (session.role !== 'student') {
      res.status(403).json({ error: 'Only student accounts save writing records.' });
      return;
    }

    const body = req.body ?? {};
    const topicId = typeof body.topicId === 'string' ? body.topicId.slice(0, 64) : '';
    const topicTitle = typeof body.topicTitle === 'string' ? body.topicTitle.slice(0, 80) : '';
    const firstDraft = typeof body.firstDraft === 'string' ? body.firstDraft.slice(0, 1000) : '';
    const finalText = typeof body.finalText === 'string' ? body.finalText.slice(0, 1000) : '';
    const correctedSample = typeof body.correctedSample === 'string' ? body.correctedSample.slice(0, 1000) : finalText;
    const roundsCount = Math.max(1, Math.min(3, Number(body.roundsCount || 1)));
    const hintsUsedCount = Math.max(0, Math.min(12, Number(body.hintsUsedCount ?? 0)));
    const maxHintLevel = ([1, 2, 3].includes(Number(body.maxHintLevel)) ? Number(body.maxHintLevel) : 1) as 1 | 2 | 3;
    const validIssueTypes: HintIssueType[] = ['meaning', 'missing', 'capital', 'period', 'spelling', 'off_topic', 'great'];
    const roundMistakes: RoundMistakeEntry[] = Array.isArray(body.roundMistakes)
      ? body.roundMistakes.slice(0, 5).map((m: Partial<RoundMistakeEntry>, i: number) => ({
          round: Math.max(1, Math.min(3, Number(m?.round || i + 1))),
          issueType: validIssueTypes.includes(m?.issueType as HintIssueType)
            ? (m!.issueType as HintIssueType)
            : 'meaning',
          targetPart: String(m?.targetPart || '').slice(0, 60),
          fixed: Boolean(m?.fixed),
        }))
      : [];
    const fixedCount = Math.max(0, Math.min(10, Number(body.fixedCount ?? (body.pointFixed ? 1 : 0))));
    const fixedAfterHint1Or2 = Boolean(body.fixedAfterHint1Or2);
    const reachedHint3 = Boolean(body.reachedHint3 || maxHintLevel === 3);
    const pointFixed = fixedCount > 0;
    const leftoverProblems: LeftoverProblem[] = Array.isArray(body.leftoverProblems)
      ? body.leftoverProblems.slice(0, 10).map((p: Partial<LeftoverProblem>) => ({
          targetSentence: String(p?.targetSentence || '').slice(0, 200),
          targetPart: String(p?.targetPart || '').slice(0, 120),
          issueType: (p?.issueType || 'meaning') as HintIssueType,
          fixEn: String(p?.fixEn || '').slice(0, 120),
        }))
      : [];
    const changedChoice = typeof body.changedChoice === 'string' ? body.changedChoice.slice(0, 50) : '';
    const changedNote = typeof body.changedNote === 'string' ? body.changedNote.slice(0, 160) : '';
    const basketWords = Array.isArray(body.basketWords)
      ? body.basketWords.slice(0, 20).map((w: unknown) => String(w).slice(0, 32))
      : [];
    const mixupDone = Boolean(body.mixupDone);
    const mixupTries = Math.max(0, Math.min(200, Number(body.mixupTries ?? 0)));
    const mixupHintsUsed = Math.max(0, Math.min(200, Number(body.mixupHintsUsed ?? 0)));
    const mixupHintTypes: MixUpHintCounts = {
      lookHere: Math.max(0, Math.min(200, Number(body.mixupHintTypes?.lookHere ?? 0))),
      listen: Math.max(0, Math.min(200, Number(body.mixupHintTypes?.listen ?? 0))),
      firstLetter: Math.max(0, Math.min(200, Number(body.mixupHintTypes?.firstLetter ?? 0))),
    };
    const selfCheck: SelfCheckAnswers = {
      bigLetter: body.selfCheck?.bigLetter === 'yes' || body.selfCheck?.bigLetter === 'working' ? body.selfCheck.bigLetter : null,
      periodEnd: body.selfCheck?.periodEnd === 'yes' || body.selfCheck?.periodEnd === 'working' ? body.selfCheck.periodEnd : null,
      usedBasket: body.selfCheck?.usedBasket === 'yes' || body.selfCheck?.usedBasket === 'working' ? body.selfCheck.usedBasket : null,
    };

    if (!topicId || !firstDraft.trim() || !finalText.trim()) {
      res.status(400).json({ error: 'Missing writing content to save.' });
      return;
    }

    const db = await loadDb();
    const profile = db.students[session.userId];
    if (!profile) {
      res.status(404).json({ error: 'Student profile not found.' });
      return;
    }

    const currentLevel = profile.currentLevel;
    let nextLevel: DinoLevel = currentLevel;
    let levelChangeReason: 'up' | 'down' | 'same' = 'same';

    if (pointFixed && maxHintLevel === 1) {
      profile.consecutiveFirstFixes += 1;
      profile.consecutiveStucks = 0;
      if (profile.consecutiveFirstFixes >= 2 && currentLevel < 3) {
        nextLevel = (currentLevel + 1) as DinoLevel;
        levelChangeReason = 'up';
        profile.consecutiveFirstFixes = 0;
      }
    } else if (!pointFixed && maxHintLevel >= 2) {
      profile.consecutiveStucks += 1;
      profile.consecutiveFirstFixes = 0;
      if (profile.consecutiveStucks >= 2 && currentLevel > 1) {
        nextLevel = (currentLevel - 1) as DinoLevel;
        levelChangeReason = 'down';
        profile.consecutiveStucks = 0;
      }
    } else {
      profile.consecutiveFirstFixes = 0;
      profile.consecutiveStucks = 0;
    }

    profile.currentLevel = nextLevel;

    const now = new Date().toISOString();

    const resolvedTopic = resolveTopicId(topicTitle, topicId);

    const makeSticker = (code: StickerCode): StickerItem => {
      const def = STICKER_CATALOG[code];
      return {
        id: `stk-${crypto.randomBytes(4).toString('hex')}`,
        code: def.code,
        title: def.title,
        emoji: def.emoji,
        messageEn: def.messageEn,
        messageKo: def.messageKo,
        kind: def.kind,
        topicId: resolvedTopic,
        topicTitle,
        earnedAt: now,
      };
    };

    const existingStickerCodes = new Set(
      profile.stickers.map((s) => s.code).filter((c): c is StickerCode => Boolean(c))
    );
    const topicBadge = TOPIC_BADGE_MAP[resolvedTopic];
    const hadBadgeBefore = topicBadge.stickerCodes.every((c) => existingStickerCodes.has(c));

    // Evaluate target sentences on finalText for the chosen topic
    const topicEval = evaluateTopicTargetSentences(finalText, resolvedTopic, basketWords);
    const correctTargetsCount = topicEval.correctCount;
    const completedTargets: TargetSentenceId[] = topicEval.completedIds;

    // Find student's most recent previous record for growth comparison
    const prevRecords = db.records
      .filter((r) => r.studentId === profile.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const lastSameTopicOrAny =
      prevRecords.find((r) => resolveTopicId(r.topicTitle, r.topicId) === resolvedTopic) ||
      prevRecords[0];

    const earnedStickers: StickerItem[] = [];

    // 1. 🦕✏️ "I Finished My Writing!" — every finished writing
    earnedStickers.push(makeSticker('finished'));

    // 2. 🔍 "I Found It Myself!" — fixed a glowing spot after Hint 1 or 2
    if (fixedAfterHint1Or2) {
      earnedStickers.push(makeSticker('found_myself'));
    }

    // 3. 💪 "I Didn't Give Up!" — kept trying through Hint 3
    if (reachedHint3) {
      earnedStickers.push(makeSticker('didnt_give_up'));
    }

    // 4-6. First time writing ① / ② / ③ correctly for this topic
    for (const st of topicEval.statuses) {
      if (st.correct && !existingStickerCodes.has(st.stickerCode)) {
        earnedStickers.push(makeSticker(st.stickerCode));
      }
    }

    // 7. 📈 "My Writing Grew!" — more target sentences correct than last time
    if (
      lastSameTopicOrAny &&
      correctTargetsCount > (lastSameTopicOrAny.correctTargetsCount ?? 0)
    ) {
      earnedStickers.push(makeSticker('writing_grew'));
    }

    // 8. 🔀 "I Can Put Words in Order!" — completed all 3 sentences in Mix-Up Game
    if (mixupDone) {
      earnedStickers.push(makeSticker('mixup_order'));
    }

    const prevCount = profile.stickers.length;
    profile.stickers.push(...earnedStickers);
    const newCount = profile.stickers.length;

    const updatedCodes = new Set(
      profile.stickers.map((s) => s.code).filter((c): c is StickerCode => Boolean(c))
    );
    const hasTopicBadge = topicBadge.stickerCodes.every((c) => updatedCodes.has(c));
    const justCompletedTopicBadge = !hadBadgeBefore && hasTopicBadge;

    let hatchedFriend: DinoFriend | null = null;
    if (Math.floor(newCount / 5) > Math.floor(prevCount / 5)) {
      const template = DINO_FRIEND_POOL[profile.dinoFriends.length % DINO_FRIEND_POOL.length];
      hatchedFriend = {
        id: `dino-${crypto.randomBytes(4).toString('hex')}`,
        name: template.name,
        emoji: template.emoji,
        note: template.note,
        hatchedAt: now,
      };
      profile.dinoFriends.push(hatchedFriend);
    }

    profile.updatedAt = now;

    const countWords = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;

    const newRecord: WritingRecord = {
      id: `rec-${crypto.randomBytes(5).toString('hex')}`,
      studentId: profile.id,
      studentName: profile.name,
      date: now,
      topicId: resolvedTopic,
      topicTitle,
      level: currentLevel,
      nextLevel,
      levelChangeReason,
      roundsCount,
      hintsUsedCount,
      maxHintLevel,
      roundMistakes,
      firstDraft,
      finalText,
      correctedSample,
      wordCountBefore: countWords(firstDraft),
      wordCountAfter: countWords(finalText),
      pointFixed,
      fixedCount,
      correctTargetsCount,
      completedTargets,
      leftoverProblems,
      changedChoice,
      changedNote,
      selfCheck,
      basketWords,
      earnedStickers,
      mixupDone,
      mixupTries,
      mixupHintsUsed,
      mixupHintTypes,
    };

    db.records.push(newRecord);
    await saveDb(db);

    res.json({
      record: newRecord,
      profile,
      hatchedFriend,
      hasTopicBadge,
      justCompletedTopicBadge,
    });
  });

  // Read-only Teacher View endpoint (Teacher email only)
  app.get('/api/teacher/records', requireTeacher, async (_req: AuthedRequest, res: Response) => {
    const db = await loadDb();
    const sorted = [...db.records].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    const studentsSummary = Object.values(db.students).map((s) => ({
      id: s.id,
      name: s.name,
      currentLevel: s.currentLevel,
      stickerCount: s.stickers.length,
      dinoFriendsCount: s.dinoFriends.length,
    }));
    res.json({
      records: sorted,
      students: studentsSummary,
      readOnly: true,
    });
  });

  // Coach Dino Hint endpoint (Server-side Gemini API + Privacy Guard + Fallback)
  app.post('/api/dino-hint', requireAuth, async (req: AuthedRequest, res: Response) => {
    const draft = typeof req.body?.draft === 'string' ? req.body.draft.trim().slice(0, 1000) : '';
    const rawTopicId = typeof req.body?.topicId === 'string' ? req.body.topicId.trim().slice(0, 64) : '';
    const topicTitle = typeof req.body?.topicTitle === 'string' ? req.body.topicTitle.trim().slice(0, 80) : 'My Favorite Animal';
    const resolvedTopic = resolveTopicId(topicTitle, rawTopicId);
    const level = Number(req.body?.level || 1);
    const basketWords = Array.isArray(req.body?.basketWords)
      ? req.body.basketWords.slice(0, 15).map((w: unknown) => String(w).slice(0, 32))
      : [];
    const skipTargets = Array.isArray(req.body?.skipTargets)
      ? req.body.skipTargets.slice(0, 10).map((w: unknown) => String(w).slice(0, 120))
      : [];

    if (!draft) {
      res.status(400).json({ error: 'Please write a sentence first.' });
      return;
    }

    // Server-side PII check: never send personal info to Gemini
    const privacy = checkPrivacy(draft);
    if (privacy.hasPII) {
      res.status(400).json({
        piiDetected: true,
        reasons: privacy.reasons,
        error:
          "Oops! Please don't write your real name, school, phone number, or address. Write again without them.",
      });
      return;
    }

    // Server-side strange symbol check: never send strange marks to Gemini
    const symbols = checkStrangeSymbols(draft);
    if (symbols.hasStrangeSymbols) {
      res.status(400).json({
        strangeSymbolsDetected: true,
        marks: symbols.marks,
        firstMark: symbols.firstMark,
        error: 'Oops! I see a strange mark. Can you check it?',
      });
      return;
    }

    // Run app-level check first
    const precomputed = buildFallbackHint(draft, topicTitle, basketWords, skipTargets, resolvedTopic);

    // Deterministic topic/missing-sentence issues are always authoritative, so avoid unnecessary API calls
    if (
      precomputed.issueType === 'off_topic' ||
      precomputed.fixEn.startsWith('One sentence is missing:')
    ) {
      res.json({ hint: precomputed });
      return;
    }

    const hintCacheKey = JSON.stringify({
      topic: resolvedTopic,
      draft: draft.trim(),
      skip: skipTargets,
      level,
    });
    const cachedHint = getCachedValue(HINT_CACHE, hintCacheKey);
    if (cachedHint) {
      res.json({ hint: cachedHint });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.json({ hint: precomputed });
      return;
    }

    const topicRuleDesc =
      resolvedTopic === 'favorite-food'
        ? 'For "My Favorite Food", the 3 target sentences are: (1) "I like ___.", (2) "It is ___.", (3) "I eat it with ___." Any real food (like strawberries or pizza) is great and on-topic! Hint 3 examples: missing "is" -> "The milk is cold." (🥛, hint3Keyword="is"); missing "with" -> "I eat lunch with my friend." (🍱, hint3Keyword="with").'
        : resolvedTopic === 'favorite-toy'
          ? 'For "My Favorite Toy", the 3 target sentences are: (1) "I have a ___.", (2) "It is ___.", (3) "I play with it ___." Any toy is great and on-topic! Hint 3 examples: missing "a" -> "I have a hat." (🧢, hint3Keyword="a"); missing "with it" -> "I play with it at the park." (🌳, hint3Keyword="with it"); missing "is" -> "The sun is hot." (☀️, hint3Keyword="is").'
          : 'For "My Favorite Animal", the 3 target sentences are: (1) "I like my ___.", (2) "It is ___.", (3) "It can ___." Any animal is great and on-topic! Hint 3 examples: missing "is" -> "The sun is hot." (☀️, hint3Keyword="is"); missing "can" -> "A fish can swim." (🐟, hint3Keyword="can").';

    try {
      const systemInstruction = [
        'You are a friendly baby dinosaur English writing coach named Coach Dino for Grade 3 elementary school students (CEFR Pre-A1 to A1).',
        "Do not rewrite the student's text. Give one specific praise, one point to fix, and one question in very easy English with 7 words or fewer per sentence and at most one emoji.",
        "Do not use grammar terms (like verb, noun, adjective, tense, punctuation, pronoun, capitalization) or the words 'wrong,' 'bad,' or 'mistake.'",
        'Never show a corrected sentence. End the English feedback with the question.',
        'The Fix line MUST name the exact place: "Look at the first sentence.", "Look at the second sentence.", "Look at the third sentence.", or "Take a close look at this word." NEVER say "Look at this sentence."',
        topicRuleDesc,
        'Check ALL sentences in the student writing — both the 3 target sentences AND any extra sentences — for grammar, missing words, capitals, periods, and spelling.',
        'If a sentence is a broken attempt at one of the 3 target ideas (for example "t is big." instead of "It is big.", "I like cat." instead of "I like my cat.", or "It jump." instead of "It can jump."), fix the broken word or grammar inside that sentence rather than claiming the target sentence is missing.',
        'For spelling or letter-swap typos (like "ym" instead of "my", "piza", or "mo"), tell the learner to take a close look (for example fixEn: "Take a close look at this word.", questionEn: "Can you fix it yourself?") so they fix it themselves — NEVER reveal the corrected word in hint2En or hint2SuggestedWords!',
        'Only flag a missing target sentence if the student completely left out one of the 3 target ideas.',
        'Off-topic means "not about the chosen topic." Only flag issueType="off_topic" if the text is clearly not about the chosen topic.',
        'Scan ALL sentences starting from the FIRST sentence. Choose ONLY ONE point in this strict global priority order across the whole text: (0) genuinely missing target sentence or off-topic; (1) issueType="meaning": grammar problem, missing word (e.g. "I like cat." missing "my", "It jump." missing "can", "t is big." broken "It", "I likes", "It are", "It can runs"); (2) issueType="missing": incomplete stem or half word; (3) issueType="capital" or "period": missing capital letter at start or period at end; (4) issueType="spelling": spelling typo or non-word (such as "mo", "piza", or "dogg").',
        'Every word must be a complete, real English word and grammatically natural for Grade 3. If a word is a real English word not in the Word Basket (like "strawberry" or "sister") and used grammatically correctly, do NOT mark it as a mistake.',
        'If skipTargets are provided, skip those already-attempted spots and pick the next highest-priority problem.',
        'Return issueType="great" ONLY when ALL sentences (target and extra) are complete, grammatically natural, have right capital letters and periods, and have NO spelling typos or half words.',
        'Set targetSentence to the exact sentence from the draft, and set targetPart to the exact smallest substring to highlight (for example ONLY the single lowercase letter "i" for capital issues, "t" in "t is big.", or "cat" in "I like cat.").',
        'For capital letter issues: hint2En="Is this a big letter or a small letter?" and hint3PatternEn="Sam is my friend." with hint3Keyword="S". For period issues: hint2En="What goes at the end? A dot?" and hint3PatternEn="I like cats." with hint3Keyword=".". ',
        'Provide hint3Keyword as the exact key word or mark inside hint3PatternEn to show in color (e.g., "is", "can", "with", "a", "with it", "S", ".").',
        'Provide natural, warm Grade-3-friendly Korean translations in praiseKo, fixKo, questionKo, hint2Ko, and hint3PatternKo.',
      ].join(' ');

      const prompt = [
        `Topic: ${topicTitle} (${resolvedTopic})`,
        `Student Level: ${level} (1=Egg, 2=Baby Dino, 3=Big Dino)`,
        `Word Basket words: ${basketWords.join(', ') || 'none'}`,
        skipTargets.length ? `Already attempted (skip these): ${skipTargets.join(' | ')}` : '',
        `Student draft: """${draft}"""`,
        'Return JSON matching the schema.',
      ]
        .filter(Boolean)
        .join('\n');

      const aiRes = await generateWithModelFallback(ai, {
        contents: prompt,
        systemInstruction,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            targetSentence: {
              type: Type.STRING,
              description: 'Exact sentence from the student draft where Coach Dino points.',
            },
            targetPart: {
              type: Type.STRING,
              description: 'Exact smallest substring inside targetSentence to highlight (word or short phrase).',
            },
            issueType: {
              type: Type.STRING,
              description: 'One of: meaning, missing, capital, period, spelling, off_topic, great',
            },
            praiseEn: {
              type: Type.STRING,
              description: 'One specific praise, 7 words or fewer, Pre-A1 English.',
            },
            fixEn: {
              type: Type.STRING,
              description: 'Names exact place like "Look at the second sentence." or "Look at the glowing word." Never "this sentence."',
            },
            questionEn: {
              type: Type.STRING,
              description: 'One easy question ending with ?, 7 words or fewer.',
            },
            praiseKo: {
              type: Type.STRING,
              description: 'Easy Korean translation of praiseEn.',
            },
            fixKo: {
              type: Type.STRING,
              description: 'Easy Korean translation of fixEn.',
            },
            questionKo: {
              type: Type.STRING,
              description: 'Easy Korean translation of questionEn.',
            },
            hint2En: {
              type: Type.STRING,
              description: 'Hint 2: Names the clue with an easy question, no corrected sentence.',
            },
            hint2Ko: {
              type: Type.STRING,
              description: 'Easy Korean translation of hint2En.',
            },
            hint2SuggestedWords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '0 to 3 helpful words from the basket if a word is missing.',
            },
            hint3PatternEn: {
              type: Type.STRING,
              description: 'Hint 3: A different short example sentence showing the same pattern.',
            },
            hint3PatternKo: {
              type: Type.STRING,
              description: 'Easy Korean translation of hint3PatternEn.',
            },
            hint3Emoji: {
              type: Type.STRING,
              description: 'One matching emoji for hint3PatternEn.',
            },
            hint3Keyword: {
              type: Type.STRING,
              description: 'The exact key word inside hint3PatternEn to highlight in color.',
            },
          },
          required: [
            'targetSentence',
            'targetPart',
            'issueType',
            'praiseEn',
            'fixEn',
            'questionEn',
            'praiseKo',
            'fixKo',
            'questionKo',
            'hint2En',
            'hint2Ko',
            'hint2SuggestedWords',
            'hint3PatternEn',
            'hint3PatternKo',
            'hint3Emoji',
            'hint3Keyword',
          ],
        },
      });

      if (aiRes.quotaExhausted || !aiRes.text) {
        res.json({
          hint: precomputed,
          aiQuotaNotice: aiRes.quotaExhausted
            ? 'Free daily AI quota reached — Coach Dino is using classroom rule checks. You can add a billing-enabled API key in Settings > Secrets for higher AI limits.'
            : undefined,
        });
        return;
      }

      const parsed = JSON.parse(aiRes.text) as Partial<DinoHintResponse>;
      const sanitized = sanitizeAiHint(parsed, draft, topicTitle, basketWords, skipTargets, resolvedTopic);
      setCachedValue(HINT_CACHE, hintCacheKey, sanitized);
      res.json({ hint: sanitized });
    } catch {
      res.json({ hint: precomputed });
    }
  });

  // Step 5 ONLY: Review remaining problems + produce student's OWN sentences written correctly
  app.post('/api/step5-review', requireAuth, async (req: AuthedRequest, res: Response) => {
    const finalText = typeof req.body?.finalText === 'string' ? req.body.finalText.trim().slice(0, 1000) : '';
    const rawTopicId = typeof req.body?.topicId === 'string' ? req.body.topicId.trim().slice(0, 64) : '';
    const topicTitle = typeof req.body?.topicTitle === 'string' ? req.body.topicTitle.trim().slice(0, 80) : 'My Favorite Animal';
    const resolvedTopic = resolveTopicId(topicTitle, rawTopicId);
    const basketWords = Array.isArray(req.body?.basketWords)
      ? req.body.basketWords.slice(0, 15).map((w: unknown) => String(w).slice(0, 32))
      : [];

    if (!finalText) {
      res.status(400).json({ error: 'Missing final text.' });
      return;
    }

    if (checkPrivacy(finalText).hasPII || checkStrangeSymbols(finalText).hasStrangeSymbols) {
      res.status(400).json({ error: 'Please check your text first.' });
      return;
    }

    const leftoverProblems: LeftoverProblem[] = collectAllIssues(
      finalText,
      topicTitle,
      basketWords,
      resolvedTopic
    ).map((item) => ({
      targetSentence: item.hint.targetSentence,
      targetPart: item.hint.targetPart || item.hint.targetSentence,
      issueType: item.hint.issueType,
      fixEn: item.hint.fixEn,
    }));

    const fallbackSample = buildFallbackCorrectedSample(finalText, resolvedTopic);
    if (leftoverProblems.length === 0) {
      res.json({ leftoverProblems, correctedSample: fallbackSample });
      return;
    }

    const step5CacheKey = JSON.stringify({ topic: resolvedTopic, finalText });
    const cachedSample = getCachedValue(STEP5_CACHE, step5CacheKey);
    if (cachedSample) {
      res.json({ leftoverProblems, correctedSample: cachedSample });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.json({ leftoverProblems, correctedSample: fallbackSample });
      return;
    }

    const targetFramePrompt =
      resolvedTopic === 'favorite-food'
        ? 'For "My Favorite Food", rewrite ONLY the 3 target sentences ("I like ___.", "It is ___.", "I eat it with ___.") cleanly in Grade 3 English (fixing missing words like "It yummy." -> "It is yummy.", "I eat it my mom." -> "I eat it with my mom.", capitals, periods, and spelling).'
        : resolvedTopic === 'favorite-toy'
          ? 'For "My Favorite Toy", rewrite ONLY the 3 target sentences ("I have a ___.", "It is ___.", "I play with it ___.") cleanly in Grade 3 English (fixing missing words like "I have robot." -> "I have a robot.", "I play at home." -> "I play with it at home.", capitals, periods, and spelling).'
          : 'For "My Favorite Animal", rewrite ONLY the 3 target sentences ("I like my ___.", "It is ___.", "It can ___.") cleanly in Grade 3 English (fixing missing words like "It small." -> "It is small.", "fly" -> "It can fly.", capitals, periods, and spelling).';

    try {
      const aiRes = await generateWithModelFallback(ai, {
        contents: [
          `Topic: ${topicTitle}`,
          `Student's final sentences: """${finalText}"""`,
          `${targetFramePrompt} Also fix any grammar, capital letter, period, or spelling errors in any other sentences cleanly in simple Grade 3 English while keeping the student's own ideas. Return JSON { "correctedSample": "..." }.`,
        ].join('\n'),
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            correctedSample: {
              type: Type.STRING,
              description: 'The student’s own sentences written cleanly in simple Grade 3 English.',
            },
          },
          required: ['correctedSample'],
        },
      });
      if (aiRes.quotaExhausted || !aiRes.text) {
        res.json({ leftoverProblems, correctedSample: fallbackSample });
        return;
      }
      const parsed = JSON.parse(aiRes.text) as { correctedSample?: string };
      const correctedSample = (parsed.correctedSample || fallbackSample).trim();
      setCachedValue(STEP5_CACHE, step5CacheKey, correctedSample);
      res.json({ leftoverProblems, correctedSample });
    } catch {
      res.json({ leftoverProblems, correctedSample: fallbackSample });
    }
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'Not found.' });
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[api] unexpected error:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Something went wrong on the server. Please try again.' });
    }
  });

  return app;
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(createApp());

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Dino Write! server running on http://0.0.0.0:${PORT}`);
  });
}

// On Vercel the app is served by api/index.ts, so only listen when run directly.
if (!IS_VERCEL) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}
