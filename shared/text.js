const TELUGU_ZERO = 0x0c66;
const DEVANAGARI_ZERO = 0x0966;

export function toAsciiDigits(input) {
  return String(input ?? '').replace(/[౦-౯०-९]/g, (ch) => {
    const code = ch.charCodeAt(0);
    const zero = code >= TELUGU_ZERO && code <= TELUGU_ZERO + 9 ? TELUGU_ZERO : DEVANAGARI_ZERO;
    return String(code - zero);
  });
}

const DIGIT_WORDS = [
  ['0', 'zero', 'sunna', 'సున్నా', 'శూన్యం', 'शून्य', 'जीरो', 'ज़ीरो'],
  ['1', 'one', 'ek', 'okati', 'okka', 'ఒకటి', 'ఒక్కటి', 'ఒకట', 'एक'],
  ['2', 'two', 'rendu', 'రెండు', 'दो'],
  ['3', 'three', 'teen', 'moodu', 'mudu', 'మూడు', 'तीन'],
  ['4', 'four', 'char', 'chaar', 'nalugu', 'నాలుగు', 'चार'],
  ['5', 'five', 'panch', 'paanch', 'aidu', 'aydu', 'ఐదు', 'అయిదు', 'పాంచ్', 'पांच', 'पाँच'],
  ['6', 'six', 'chhe', 'chhah', 'aaru', 'ఆరు', 'छह', 'छः', 'छे'],
  ['7', 'seven', 'saat', 'yedu', 'ఏడు', 'सात'],
  ['8', 'eight', 'aath', 'enimidi', 'ఎనిమిది', 'आठ'],
  ['9', 'nine', 'nau', 'tommidi', 'తొమ్మిది', 'नौ'],
];
const WORD_TO_DIGIT = new Map(DIGIT_WORDS.flatMap(([d, ...words]) => words.map((w) => [w.normalize('NFC'), d])));

export function spokenDigits(input) {
  return String(input ?? '')
    .split(/(\s+)/u)
    .map((part) => {
      const key = part.normalize('NFC').toLowerCase().replace(/[.,!?।]+$/u, '');
      return WORD_TO_DIGIT.has(key) ? part.replace(part.trim().replace(/[.,!?।]+$/u, ''), WORD_TO_DIGIT.get(key)) : part;
    })
    .join('');
}

export function normalize(input) {
  return toAsciiDigits(spokenDigits(input))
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
    const stem = token.length > 3 && token.endsWith('ం') ? token.slice(0, -1) : token;
    return quoteWords.some((word) => word === token || word.startsWith(token) || word.startsWith(stem));
  });
}
