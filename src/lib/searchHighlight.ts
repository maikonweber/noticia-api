const MAX_TOKENS = 8;
const MIN_TOKEN_LENGTH = 2;
const STOPWORDS = new Set([
  "a",
  "o",
  "as",
  "os",
  "e",
  "ou",
  "de",
  "da",
  "do",
  "das",
  "dos",
  "em",
  "no",
  "na",
  "nos",
  "nas",
  "um",
  "uma",
  "uns",
  "umas",
  "ao",
  "aos",
  "para",
  "pra",
  "pro",
  "por",
  "com",
  "se",
  "que",
  "pelo",
  "pela",
  "pelos",
  "pelas",
  "the",
  "and",
  "of",
  "in",
  "on",
  "to",
  "for",
  "at",
  "from",
]);

export function normalizeSearchText(text: string): string {
  return String(text || "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function parseSearchTokens(q: string): string[] {
  const normalized = normalizeSearchText(q);
  if (!normalized) return [];
  const tokens: string[] = [];
  const seen = new Set<string>();
  for (const token of normalized.split(/[^a-z0-9]+/)) {
    if (!token || token.length < MIN_TOKEN_LENGTH || STOPWORDS.has(token) || seen.has(token)) {
      continue;
    }
    seen.add(token);
    tokens.push(token);
    if (tokens.length >= MAX_TOKENS) break;
  }
  return tokens;
}

function trigramSet(text: string): Set<string> {
  const padded = `  ${text} `;
  const grams = new Set<string>();
  for (let i = 0; i < padded.length - 2; i += 1) {
    grams.add(padded.slice(i, i + 3));
  }
  return grams;
}

function trigramSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const left = trigramSet(a);
  const right = trigramSet(b);
  let overlap = 0;
  for (const gram of left) {
    if (right.has(gram)) overlap += 1;
  }
  return overlap / (left.size + right.size - overlap);
}

export function tokenMatchesWord(token: string, word: string): boolean {
  const normalized = normalizeSearchText(word);
  if (!normalized) return false;
  if (normalized === token) return true;
  if (token.length >= 4 && normalized.length >= 4) {
    if (
      (normalized.startsWith(token) || token.startsWith(normalized)) &&
      Math.abs(token.length - normalized.length) <= 2
    ) {
      return true;
    }
  }
  if (token.length < 4 || normalized.length < 4) return false;
  if (token[0] !== normalized[0]) return false;
  if (Math.abs(token.length - normalized.length) > 2) return false;
  return trigramSimilarity(token, normalized) >= 0.55;
}

export type HighlightPart = { text: string; hit: boolean };

export function highlightParts(text: string, query?: string): HighlightPart[] {
  if (!text) return [];
  const tokens = query ? parseSearchTokens(query) : [];
  if (tokens.length === 0) return [{ text, hit: false }];

  const parts: HighlightPart[] = [];
  const splitter = /([^\p{L}\p{N}]+)/u;
  for (const piece of text.split(splitter)) {
    if (!piece) continue;
    const isWord = /[\p{L}\p{N}]/u.test(piece);
    const hit = isWord && tokens.some((token) => tokenMatchesWord(token, piece));
    const last = parts[parts.length - 1];
    if (last && last.hit === hit) {
      last.text += piece;
    } else {
      parts.push({ text: piece, hit });
    }
  }
  return parts;
}

/** Recorta o texto em torno da primeira ocorrência do termo (ou similar). */
export function previewAroundMatch(
  text: string,
  query: string | undefined,
  maxLength = 180,
): string {
  const clean = String(text || "").trim();
  if (!clean) return "";
  if (clean.length <= maxLength) return clean;
  const tokens = query ? parseSearchTokens(query) : [];
  if (tokens.length === 0) {
    return slicePreview(clean, maxLength);
  }

  const words = clean.split(/([^\p{L}\p{N}]+)/u);
  let index = 0;
  let matchAt = -1;
  for (const piece of words) {
    if (tokens.some((token) => tokenMatchesWord(token, piece))) {
      matchAt = index;
      break;
    }
    index += piece.length;
  }
  if (matchAt < 0) return slicePreview(clean, maxLength);

  const windowStart = Math.max(0, matchAt - Math.floor(maxLength * 0.3));
  const start = windowStart === 0 ? 0 : clean.lastIndexOf(" ", windowStart + 1) + 1 || windowStart;
  const end = Math.min(clean.length, start + maxLength);
  const prefix = start > 0 ? "…" : "";
  return `${prefix}${slicePreview(clean.slice(start), maxLength - prefix.length)}`;
}

function slicePreview(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  const slice = text.slice(0, maxLength);
  const lastSpace = slice.lastIndexOf(" ");
  const trimmed = lastSpace > maxLength * 0.6 ? slice.slice(0, lastSpace) : slice;
  return `${trimmed.trimEnd()}…`;
}
