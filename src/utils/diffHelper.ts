import type { DinoHintResponse, TopicId } from '../types/dino';
import { checkTopicWords, evaluateTopicTargetSentences } from './targetSentences';

export function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

export interface DiffToken {
  text: string;
  changed: boolean;
}

export function computeAfterDiffTokens(before: string, after: string): DiffToken[] {
  const beforeTokens = before.trim().split(/\s+/).filter(Boolean);
  const afterTokens = after.trim().split(/\s+/).filter(Boolean);

  if (beforeTokens.length === 0) {
    return afterTokens.map((t) => ({ text: t, changed: true }));
  }

  // Longest Common Subsequence (LCS) to highlight genuine edits accurately
  const m = beforeTokens.length;
  const n = afterTokens.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (beforeTokens[i - 1] === afterTokens[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  const keptAfter = new Set<number>();
  let i = m;
  let j = n;
  while (i > 0 && j > 0) {
    if (beforeTokens[i - 1] === afterTokens[j - 1]) {
      keptAfter.add(j - 1);
      i--;
      j--;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      i--;
    } else {
      j--;
    }
  }

  return afterTokens.map((token, idx) => ({
    text: token,
    changed: !keptAfter.has(idx),
  }));
}

export function checkIfPointFixed(
  firstDraft: string,
  rewritten: string,
  hint: DinoHintResponse | null,
  topicId?: TopicId
): boolean {
  const a = firstDraft.trim();
  const b = rewritten.trim();
  if (!b) return false;
  if (!hint) return a !== b;

  // "great" did not require a fix from the student
  if (hint.issueType === 'great') return false;

  // Must actually change something
  if (a === b) return false;

  const sentences = b
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const targetSentence = (hint.targetSentence || '').trim();
  const targetPart = (hint.targetPart || '').trim();
  const target = targetSentence || targetPart;

  if (hint.issueType === 'capital') {
    if (targetSentence && /^[a-z]/.test(targetSentence)) {
      const cap = targetSentence.charAt(0).toUpperCase() + targetSentence.slice(1);
      if (b.includes(cap)) return true;
      const targetWords = targetSentence.split(/\s+/);
      const firstWordCap = targetWords[0].charAt(0).toUpperCase() + targetWords[0].slice(1);
      if (sentences.some((s) => s.startsWith(firstWordCap))) return true;
      return false;
    }
    return sentences.every((s) => /^[A-Z]/.test(s));
  }

  if (hint.issueType === 'period') {
    if (targetSentence && !/[.!?]$/.test(targetSentence)) {
      if (
        b.includes(`${targetSentence}.`) ||
        b.includes(`${targetSentence}!`) ||
        b.includes(`${targetSentence}?`)
      ) {
        return true;
      }
      const cleanStem = targetSentence.replace(/[.!?]+$/, '').trim().toLowerCase();
      const matched = sentences.find((s) =>
        s.replace(/[.!?]+$/, '').trim().toLowerCase().startsWith(cleanStem)
      );
      if (matched) return /[.!?]$/.test(matched);
    }
    return sentences.every((s) => /[.!?]$/.test(s));
  }

  if (hint.issueType === 'missing') {
    if (topicId) {
      const evalBefore = evaluateTopicTargetSentences(a, topicId);
      const evalAfter = evaluateTopicTargetSentences(b, topicId);
      const fixLower = hint.fixEn.toLowerCase();
      if (fixLower.startsWith('one sentence is missing:')) {
        if (evalAfter.correctCount > evalBefore.correctCount) return true;
        // Also allow if the previously missing sentence is now found with real words beyond stem
        const newlyFound = evalAfter.statuses.some(
          (st, idx) => st.found && !evalBefore.statuses[idx]?.found && countWords(st.matchedSentence) >= 3
        );
        return newlyFound;
      }
      if (evalAfter.correctCount > evalBefore.correctCount) return true;
    }

    const fixText = `${hint.fixEn} ${hint.questionEn} ${hint.hint2En}`.toLowerCase();
    if (fixText.includes('it can') && /\bit\s+can\s+[a-z]{2,}/i.test(b) && !/\bit\s+can\s+[a-z]{2,}/i.test(a)) {
      return true;
    }
    if (fixText.includes('it is') && /\bit\s+is\s+[a-z]{2,}/i.test(b) && !/\bit\s+is\s+[a-z]{2,}/i.test(a)) {
      return true;
    }
    if (fixText.includes('i like my') && /\bi\s+like\s+my\s+[a-z]{2,}/i.test(b) && !/\bi\s+like\s+my\s+[a-z]{2,}/i.test(a)) {
      return true;
    }
    if (fixText.includes('i like') && /\bi\s+like\s+[a-z]{2,}/i.test(b) && !/\bi\s+like\s+[a-z]{2,}/i.test(a)) {
      return true;
    }
    if (fixText.includes('i eat it with') && /\bi\s+eat\s+it\s+with\s+[a-z]{2,}/i.test(b) && !/\bi\s+eat\s+it\s+with\s+[a-z]{2,}/i.test(a)) {
      return true;
    }
    if (fixText.includes('i have a') && /\bi\s+have\s+(?:a|an)\s+[a-z]{2,}/i.test(b) && !/\bi\s+have\s+(?:a|an)\s+[a-z]{2,}/i.test(a)) {
      return true;
    }
    if (fixText.includes('i play with it') && /\bi\s+play\s+with\s+it\s+[a-z]{2,}/i.test(b) && !/\bi\s+play\s+with\s+it\s+[a-z]{2,}/i.test(a)) {
      return true;
    }

    const stem = target.replace(/[.!?]+$/, '').trim();
    if (stem) {
      const stillBare = sentences.some(
        (s) => s.replace(/[.!?]+$/, '').trim().toLowerCase() === stem.toLowerCase()
      );
      if (!stillBare && countWords(b) > countWords(a)) return true;
    }
    return false;
  }

  if (hint.issueType === 'spelling') {
    if (targetPart) {
      const escaped = targetPart.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const stillHasMisspelledWord = new RegExp(`(?:^|[^a-zA-Z])${escaped}(?:[^a-zA-Z]|$)`, 'i').test(b);
      if (stillHasMisspelledWord) return false;
      if (topicId) {
        const afterWords = checkTopicWords(b, topicId);
        const beforeWords = checkTopicWords(a, topicId);
        return afterWords.unknownWords.length < beforeWords.unknownWords.length;
      }
      return countWords(b) >= countWords(a);
    }
  }

  // For meaning / off_topic: verify the targeted sentence/part itself actually changed
  if (targetSentence) {
    const stillExactSameSentence = sentences.some(
      (s) => s.toLowerCase() === targetSentence.toLowerCase()
    );
    if (stillExactSameSentence) return false;
    return true;
  }
  if (targetPart) {
    return !b.toLowerCase().includes(targetPart.toLowerCase());
  }
  return a !== b && countWords(b) >= 3;
}

