export interface PrivacyCheckResult {
  hasPII: boolean;
  reasons: ('name' | 'school' | 'phone' | 'address' | 'email')[];
}

const SAFE_ADJECTIVES_AND_NOUNS = new Set([
  'happy', 'sad', 'big', 'small', 'tall', 'short', 'fast', 'slow', 'good',
  'fine', 'great', 'okay', 'ok', 'hungry', 'sleepy', 'tired', 'excited',
  'ready', 'nine', 'ten', 'eight', 'seven', 'third', 'grade', 'student',
  'boy', 'girl', 'kid', 'friend', 'here', 'home', 'sorry', 'cute', 'nice',
  'a', 'an', 'the', 'very', 'so', 'too', 'really', 'not',
]);

export function checkPrivacy(text: string): PrivacyCheckResult {
  const reasons = new Set<'name' | 'school' | 'phone' | 'address' | 'email'>();
  const normalized = text.trim();
  if (!normalized) {
    return { hasPII: false, reasons: [] };
  }

  // 1. Phone numbers (Korean 010-xxxx-xxxx, US/global phone, or 7+ contiguous digits)
  if (
    /\b01[016789][-.\s]?\d{3,4}[-.\s]?\d{4}\b/.test(normalized) ||
    /\b\d{2,4}[-.\s]\d{3,4}[-.\s]\d{4}\b/.test(normalized) ||
    /\b\d{7,}\b/.test(normalized.replace(/[-\s]/g, ''))
  ) {
    reasons.add('phone');
  }

  // 2. Email address
  if (/[^\s@]+@[^\s@]+\.[^\s@]{2,}/i.test(normalized)) {
    reasons.add('email');
  }

  // 3. School names (English and Korean) - allow harmless phrases like "after school" / "at school"
  if (
    /\b(elementary\s+school|middle\s+school|high\s+school|primary\s+school)\b/i.test(normalized) ||
    /\bmy\s+school\s+is\s+[A-Za-z0-9]/i.test(normalized) ||
    /\b(?!(?:After|Before|At|To|From|In|The|My|Our|A)\b)[A-Z][a-z]{1,20}\s+[Ss]chool\b/.test(normalized) ||
    /(초등학교|중학교|고등학교|학교)/.test(normalized)
  ) {
    reasons.add('school');
  }

  // 4. Address / home street details
  if (
    /\b(address|street|avenue|boulevard|apt\.?|apartment|zip\s*code|postal)\b/i.test(normalized) ||
    /\b\d{1,5}\s+[A-Za-z]+\s+(st|street|rd|road|ave|avenue|ln|lane|dr|drive)\b/i.test(normalized) ||
    /\b(live\s+at|live\s+in)\s+[A-Z0-9]/i.test(normalized) ||
    /(주소|번지|아파트|몇동|몇호)/.test(normalized)
  ) {
    reasons.add('address');
  }

  // 5. Real names
  if (
    /\b(my\s+name\s+is|call\s+me|name\s*:)\s+[A-Za-z가-힣]+/i.test(normalized) ||
    /(내\s*이름은|제\s*이름은|이름은)/.test(normalized)
  ) {
    reasons.add('name');
  }

  // Check "I am <CapitalizedName>" or "I'm <CapitalizedName>" when not an adjective/article
  const iamMatch = normalized.match(/\b(?:I\s+am|I'm)\s+([A-Z][a-z]{1,20})(?:\s+([A-Z][a-z]{1,20}))?/);
  if (iamMatch) {
    const firstWord = iamMatch[1].toLowerCase();
    if (!SAFE_ADJECTIVES_AND_NOUNS.has(firstWord)) {
      reasons.add('name');
    }
  }

  return {
    hasPII: reasons.size > 0,
    reasons: Array.from(reasons),
  };
}

export interface StrangeSymbolResult {
  hasStrangeSymbols: boolean;
  marks: string[];
  firstMark: string | null;
}

export const STRANGE_SYMBOL_RE = /[\\/#@$%^*~<>{}[\]|=+_`]/g;

export function checkStrangeSymbols(text: string): StrangeSymbolResult {
  const matches = text.match(STRANGE_SYMBOL_RE);
  if (!matches || matches.length === 0) {
    return { hasStrangeSymbols: false, marks: [], firstMark: null };
  }
  const unique = Array.from(new Set(matches));
  return {
    hasStrangeSymbols: true,
    marks: unique,
    firstMark: matches[0],
  };
}

