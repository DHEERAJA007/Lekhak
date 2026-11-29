const TELUGU_ZERO = 0x0c66;
const DEVANAGARI_ZERO = 0x0966;

export function toAsciiDigits(input) {
  return String(input ?? '').replace(/[౦-౯०-९]/g, (ch) => {
    const code = ch.charCodeAt(0);
    const zero = code >= TELUGU_ZERO && code <= TELUGU_ZERO + 9 ? TELUGU_ZERO : DEVANAGARI_ZERO;
    return String(code - zero);
  });
}

export function normalize(input) {
  return toAsciiDigits(input)
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim();
}

export const NUMBER_PATTERN = /[0-9౦-౯०-९]+/g;

export function numbersIn(input) {
  return toAsciiDigits(input).match(/[0-9]+/g) || [];
}

export function contains(haystack, needle) {
  const n = normalize(needle);
  return n.length > 0 && ` ${normalize(haystack)} `.includes(` ${n} `);
}

export function supportedBy(value, quote) {
  const v = normalize(value);
  const q = normalize(quote);
  if (!v || !q) return false;
  if (contains(q, v)) return true;

  const quoteDigits = q.replace(/[^0-9]/g, '');
  const quoteWords = q.split(' ');
  return v.split(' ').every((token) => {
    if (/^[0-9]+$/.test(token)) return quoteDigits.includes(token);
    return quoteWords.some((word) => word === token || word.startsWith(token));
  });
}
