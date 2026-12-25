export type TtsMarkKind = 'stress' | 'weaken';

export interface WordSelectionInfo {
  word: string;
  relStart: number;
  relEnd: number;
  fragment: string;
}

const WORD_CHAR_RE = /[\p{L}\u0301’']/u;
const MARKED_TOKEN_RE = /^(?:[\p{L}\u0301’']+|\[[^\]]+\]|\{[^}]+\})+$/u;

/**
 * Expands a character offset range [selStart, selEnd] inside displayText to the
 * single Ukrainian word containing the selection. Returns null if empty, has no
 * letters, or spans across multiple words.
 */
export function extractWordSelection(
  displayText: string,
  rawStart: number,
  rawEnd: number
): WordSelectionInfo | null {
  if (!displayText) return null;
  let start = Math.max(0, Math.min(displayText.length, Math.min(rawStart, rawEnd)));
  let end = Math.max(0, Math.min(displayText.length, Math.max(rawStart, rawEnd)));

  // Trim accidental leading/trailing non-word chars (spaces, punctuation)
  while (start < end && !WORD_CHAR_RE.test(displayText[start])) start++;
  while (end > start && !WORD_CHAR_RE.test(displayText[end - 1])) end--;
  if (start >= end) return null;

  const selected = displayText.slice(start, end);
  // Require selection to stay within a single word and contain at least one letter
  for (const ch of selected) {
    if (!WORD_CHAR_RE.test(ch)) return null;
  }
  if (!/\p{L}/u.test(selected)) return null;

  let wordStart = start;
  let wordEnd = end;
  while (wordStart > 0 && WORD_CHAR_RE.test(displayText[wordStart - 1])) wordStart--;
  while (wordEnd < displayText.length && WORD_CHAR_RE.test(displayText[wordEnd])) wordEnd++;

  return {
    word: displayText.slice(wordStart, wordEnd),
    relStart: start - wordStart,
    relEnd: end - wordStart,
    fragment: selected,
  };
}

function parseMarkedWord(token: string): { plain: string; marks: (TtsMarkKind | null)[] } {
  let plain = '';
  const marks: (TtsMarkKind | null)[] = [];
  let active: TtsMarkKind | null = null;
  for (const ch of token) {
    if (ch === '[') {
      active = 'stress';
    } else if (ch === '{') {
      active = 'weaken';
    } else if (ch === ']' || ch === '}') {
      active = null;
    } else {
      plain += ch;
      marks.push(active);
    }
  }
  return { plain, marks };
}

function serializeMarkedWord(plain: string, marks: (TtsMarkKind | null)[]): string {
  let out = '';
  let prev: TtsMarkKind | null = null;
  for (let i = 0; i < plain.length; i++) {
    const cur = marks[i] ?? null;
    if (cur !== prev) {
      if (prev === 'stress') out += ']';
      if (prev === 'weaken') out += '}';
      if (cur === 'stress') out += '[';
      if (cur === 'weaken') out += '{';
      prev = cur;
    }
    out += plain[i];
  }
  if (prev === 'stress') out += ']';
  if (prev === 'weaken') out += '}';
  return out;
}

/**
 * Inserts or merges a [stressed] / {weakened} syllable mark into the review
 * comment string while keeping existing marks on the same word, other marked
 * words, and any free-text notes intact.
 */
export function applyWordMarkToComment(
  comment: string,
  selection: WordSelectionInfo,
  kind: TtsMarkKind
): string {
  const { word, relStart, relEnd } = selection;
  const trimmed = comment.trim();

  // Split existing comment into marked-word tokens and free-text remainder
  const markedTokens: string[] = [];
  const freeParts: string[] = [];

  if (trimmed) {
    for (const chunk of trimmed.split(/\s*·\s*/)) {
      const part = chunk.trim();
      if (!part) continue;
      // Check if chunk consists purely of marked tokens separated by spaces
      const subTokens = part.split(/\s+/);
      const allMarked = subTokens.every(
        (t) => (t.includes('[') || t.includes('{')) && MARKED_TOKEN_RE.test(t)
      );
      if (allMarked) {
        markedTokens.push(...subTokens);
      } else {
        freeParts.push(part);
      }
    }
  }

  let merged = false;
  const nextMarkedTokens = markedTokens.map((tok) => {
    const parsed = parseMarkedWord(tok);
    if (!merged && parsed.plain === word) {
      merged = true;
      const nextMarks = [...parsed.marks];
      for (let i = relStart; i < relEnd && i < nextMarks.length; i++) {
        nextMarks[i] = kind;
      }
      return serializeMarkedWord(parsed.plain, nextMarks);
    }
    return tok;
  });

  if (!merged) {
    const marks: (TtsMarkKind | null)[] = Array(word.length).fill(null);
    for (let i = relStart; i < relEnd && i < marks.length; i++) {
      marks[i] = kind;
    }
    nextMarkedTokens.push(serializeMarkedWord(word, marks));
  }

  const head = nextMarkedTokens.join(' ');
  const tail = freeParts.join(' · ');
  if (head && tail) return `${head} · ${tail}`;
  return head || tail;
}
