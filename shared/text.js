const TELUGU_ZERO = 0x0c66;
const DEVANAGARI_ZERO = 0x0966;
const KANNADA_ZERO = 0x0ce6;

export function toAsciiDigits(input) {
  return String(input ?? '').replace(/[౦-౯०-९೦-೯]/g, (ch) => {
    const code = ch.charCodeAt(0);
    const zero = [TELUGU_ZERO, KANNADA_ZERO].find((z) => code >= z && code <= z + 9) ?? DEVANAGARI_ZERO;
    return String(code - zero);
  });
}

const DIGIT_WORDS = [
  ['0', 'zero', 'sunna', 'సున్నా', 'శూన్యం', 'शून्य', 'जीरो', 'ज़ीरो', 'ಸೊನ್ನೆ', 'ಶೂನ್ಯ'],
  ['1', 'one', 'ek', 'okati', 'okka', 'ఒకటి', 'ఒక్కటి', 'ఒకట', 'एक', 'ondu', 'ಒಂದು'],
  ['2', 'two', 'rendu', 'రెండు', 'दो', 'eradu', 'ಎರಡು'],
  ['3', 'three', 'teen', 'moodu', 'mudu', 'మూడు', 'तीन', 'mooru', 'ಮೂರು'],
  ['4', 'four', 'char', 'chaar', 'nalugu', 'నాలుగు', 'चार', 'naalku', 'nalku', 'ನಾಲ್ಕು'],
  ['5', 'five', 'panch', 'paanch', 'aidu', 'aydu', 'ఐదు', 'అయిదు', 'పాంచ్', 'पांच', 'पाँच', 'ಐದು'],
  ['6', 'six', 'chhe', 'chhah', 'aaru', 'ఆరు', 'छह', 'छः', 'छे', 'ಆರು'],
  ['7', 'seven', 'saat', 'yedu', 'ఏడు', 'सात', 'elu', 'ಏಳು'],
  ['8', 'eight', 'aath', 'enimidi', 'ఎనిమిది', 'आठ', 'entu', 'ಎಂಟು'],
  ['9', 'nine', 'nau', 'tommidi', 'తొమ్మిది', 'नौ', 'ombattu', 'ಒಂಬತ್ತು'],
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

const VALUE_WORDS = [
  [10, 'ten', 'పది', 'दस'], [11, 'eleven', 'పదకొండు', 'ग्यारह'], [12, 'twelve', 'పన్నెండు', 'बारह'],
  [13, 'thirteen', 'పదమూడు', 'तेरह'], [14, 'fourteen', 'పద్నాలుగు', 'चौदह'], [15, 'fifteen', 'పదిహేను', 'पंद्रह'],
  [16, 'sixteen', 'పదహారు', 'సోలహ', 'सोलह'], [17, 'seventeen', 'పదిహేడు', 'सत्रह'], [18, 'eighteen', 'పద్దెనిమిది', 'अठारह'],
  [19, 'nineteen', 'పందొమ్మిది', 'उन्नीस'], [20, 'twenty', 'ఇరవై', 'बीस'], [25, 'पच्चीस'], [30, 'thirty', 'ముప్పై', 'तीस'],
  [40, 'forty', 'నలభై', 'चालीस'], [50, 'fifty', 'యాభై', 'पचास'], [60, 'sixty', 'అరవై', 'साठ'],
  [70, 'seventy', 'డెబ్బై', 'सत्तर'], [80, 'eighty', 'ఎనభై', 'अस्सी'], [90, 'ninety', 'తొంభై', 'नब्बे'],
  [10, 'ಹತ್ತು'], [11, 'ಹನ್ನೊಂದು'], [12, 'ಹನ್ನೆರಡು'], [13, 'ಹದಿಮೂರು'], [14, 'ಹದಿನಾಲ್ಕು'], [15, 'ಹದಿನೈದು'],
  [16, 'ಹದಿನಾರು'], [17, 'ಹದಿನೇಳು'], [18, 'ಹದಿನೆಂಟು'], [19, 'ಹತ್ತೊಂಬತ್ತು'], [20, 'ಇಪ್ಪತ್ತು'], [25, 'ಇಪ್ಪತ್ತೈದು'],
  [30, 'ಮೂವತ್ತು'], [40, 'ನಲವತ್ತು'], [50, 'ಐವತ್ತು'], [60, 'ಅರವತ್ತು'], [70, 'ಎಪ್ಪತ್ತು'], [80, 'ಎಂಬತ್ತು'], [90, 'ತೊಂಬತ್ತು'],
];
const SCALE_WORDS = [
  [100, 'hundred', 'వంద', 'వందల', 'వందలు', 'నూరు', 'सौ', 'ನೂರು', 'ನೂರ'],
  [1000, 'thousand', 'వెయ్యి', 'వేల', 'వేలు', 'हज़ार', 'हजार', 'ಸಾವಿರ', 'ಸಾವಿರದ'],
  [100000, 'lakh', 'lakhs', 'lac', 'లక్ష', 'లక్షల', 'लाख', 'ಲಕ್ಷ'],
  [10000000, 'crore', 'crores', 'కోటి', 'కోట్ల', 'करोड़', 'ಕೋಟಿ'],
];
const VALUE_OF = new Map([
  ...DIGIT_WORDS.flatMap(([d, ...words]) => words.map((w) => [w.normalize('NFC'), Number(d)])),
  ['ఒక', 1],
  ...VALUE_WORDS.flatMap(([n, ...words]) => words.map((w) => [w.normalize('NFC'), n])),
]);
const SCALE_OF = new Map(SCALE_WORDS.flatMap(([n, ...words]) => words.map((w) => [w.normalize('NFC'), n])));
const TRAIL = /[.,!?।]+$/u;
export const DURATION_WORDS = new Set(
  [
    'day', 'days', 'week', 'weeks', 'month', 'months', 'year', 'years',
    'rojula', 'rojuluga', 'rojulu', 'varaluga', 'nelaluga', 'nelala', 'samvatsaraluga', 'din', 'hafte', 'mahine', 'saal',
    'రోజు', 'రోజులు', 'రోజులుగా', 'రోజుల', 'రోజుల్నుంచి', 'వారం', 'వారాలు', 'వారాలుగా', 'వారాల', 'నెల', 'నెలలు', 'నెలలుగా', 'నెలల', 'సంవత్సరం', 'సంవత్సరాలు', 'సంవత్సరాలుగా', 'ఏళ్లుగా',
    'दिन', 'दिनों', 'हफ़्ते', 'हफ्ते', 'हफ़्तों', 'हफ्तों', 'सप्ताह', 'महीने', 'महीनों', 'महीना', 'साल', 'सालों', 'वर्ष',
    'ದಿನ', 'ದಿನಗಳು', 'ದಿನಗಳಿಂದ', 'ದಿನದಿಂದ', 'ವಾರ', 'ವಾರಗಳು', 'ವಾರಗಳಿಂದ', 'ವಾರದಿಂದ', 'ತಿಂಗಳು', 'ತಿಂಗಳಿಂದ', 'ತಿಂಗಳುಗಳಿಂದ', 'ತಿಂಗಳ', 'ವರ್ಷ', 'ವರ್ಷಗಳು', 'ವರ್ಷಗಳಿಂದ', 'ವರ್ಷದಿಂದ',
  ].map((w) => w.normalize('NFC')),
);
export const MONTH_WORDS = new Set(
  [
    'january', 'february', 'march', 'april', 'june', 'july', 'august', 'september', 'october', 'november', 'december',
    'జనవరి', 'ఫిబ్రవరి', 'మార్చి', 'ఏప్రిల్', 'మే', 'జూన్', 'జూలై', 'జులై', 'ఆగస్టు', 'ఆగస్ట్', 'సెప్టెంబర్', 'సెప్టెంబరు', 'అక్టోబర్', 'అక్టోబరు', 'నవంబర్', 'నవంబరు', 'డిసెంబర్', 'డిసెంబరు',
    'जनवरी', 'फ़रवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'सितम्बर', 'अक्टूबर', 'अक्तूबर', 'नवंबर', 'नवम्बर', 'दिसंबर', 'दिसम्बर',
    'ಜನವರಿ', 'ಫೆಬ್ರವರಿ', 'ಮಾರ್ಚ್', 'ಏಪ್ರಿಲ್', 'ಮೇ', 'ಜೂನ್', 'ಜುಲೈ', 'ಆಗಸ್ಟ್', 'ಸೆಪ್ಟೆಂಬರ್', 'ಅಕ್ಟೋಬರ್', 'ನವೆಂಬರ್', 'ಡಿಸೆಂಬರ್',
  ].map((w) => w.normalize('NFC')),
);
const bare = (w) => w.normalize('NFC').toLowerCase().replace(TRAIL, '');

function runValue(words) {
  let total = 0;
  let current = 0;
  for (const w of words) {
    const scale = SCALE_OF.get(w);
    if (scale === 100) current = (current || 1) * 100;
    else if (scale) {
      total += (current || 1) * scale;
      current = 0;
    } else current += /^[0-9]+$/.test(w) ? Number(w) : VALUE_OF.get(w);
  }
  return total + current;
}

export function spokenNumbers(input) {
  return spokenNumbersMapped(input).text;
}

export function originalText(mapped, original, piece) {
  const at = mapped.text.indexOf(piece);
  if (at < 0) return piece;
  const end = at + piece.length;
  const inside = mapped.pieces.filter((p) => p.o1 > at && p.o0 < end);
  if (!inside.length) return piece;
  const first = inside[0];
  const last = inside[inside.length - 1];
  const from = first.exact ? first.s0 + Math.max(0, Math.min(at - first.o0, first.s1 - first.s0)) : first.s0;
  const to = last.exact ? last.s1 - Math.max(0, Math.min(last.o1 - end, last.s1 - last.s0)) : last.s1;
  return original.slice(from, to).trim() || piece;
}

const groupDigits = (digits) => (digits.length >= 8 ? digits.match(/.{1,4}/g).join(' ') : digits);

export function spokenNumbersMapped(input) {
  const parts = String(input ?? '').split(/(\s+)/u);
  const starts = [];
  let pos = 0;
  for (const p of parts) {
    starts.push(pos);
    pos += p.length;
  }
  const out = [];
  const pieces = [];
  let outLen = 0;
  const emit = (str, first, last, exact) => {
    pieces.push({ o0: outLen, o1: outLen + str.length, s0: starts[first], s1: starts[last] + parts[last].length, exact });
    out.push(str);
    outLen += str.length;
  };
  let i = 0;
  while (i < parts.length) {
    const run = [];
    let j = i;
    while (j < parts.length) {
      const w = bare(parts[j]);
      const known = VALUE_OF.has(w) || SCALE_OF.has(w) || (/^[0-9]{1,3}$/.test(w) && SCALE_OF.has(bare(parts[j + 2] || '')));
      if (!known) break;
      run.push(j);
      if (TRAIL.test(parts[j])) break;
      j += 2;
    }
    const words = run.map((k) => bare(parts[k]));
    const hasScale = words.some((w) => SCALE_OF.has(w));
    const digitsOnly = words.every((w) => DIGIT_WORDS.some(([d, ...ws]) => ws.includes(w)));
    const nextWord = bare(parts[(run[0] ?? i) + 2] || '');
    const single = run.length === 1 && VALUE_OF.get(words[0]) >= 1;
    const dayOfMonth = single && MONTH_WORDS.has(nextWord) && VALUE_OF.get(words[0]) <= 31;
    const duration = single && DURATION_WORDS.has(nextWord);
    if (dayOfMonth || duration) {
      emit(String(VALUE_OF.get(words[0])) + (parts[run[0]].match(TRAIL) || [''])[0], run[0], run[0], false);
      i = run[0] + 1;
      continue;
    }
    const replace = run.length && (hasScale || (digitsOnly && run.length >= 4) || (!digitsOnly && run.length >= 2));
    if (!replace) {
      emit(parts[i], i, i, true);
      i += 1;
      continue;
    }
    const last = parts[run[run.length - 1]];
    const value = digitsOnly && !hasScale ? groupDigits(words.map((w) => VALUE_OF.get(w)).join('')) : String(runValue(words));
    emit(value + (last.match(TRAIL) || [''])[0], run[0], run[run.length - 1], false);
    i = run[run.length - 1] + 1;
  }
  return { text: out.join(''), pieces };
}

export function normalize(input) {
  return toAsciiDigits(spokenDigits(spokenNumbers(input)))
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim();
}

export const NUMBER_PATTERN = /[0-9౦-౯०-९೦-೯]+/g;

export function numbersIn(input) {
  return toAsciiDigits(input).match(/[0-9]+/g) || [];
}

export function contains(haystack, needle) {
  const n = normalize(needle);
  return n.length > 0 && ` ${normalize(haystack)} `.includes(` ${n} `);
}

export function supportedBy(value, quote, { wholeId = false } = {}) {
  const v = normalize(value);
  const q = normalize(quote);
  if (!v || !q) return false;

  const tokens = v.split(' ');
  const quoteWords = q.split(' ');
  const digits = tokens.filter((t) => /^[0-9]+$/.test(t)).join('');
  if (wholeId && digits && !numberRuns(quoteWords).includes(digits)) return false;
  if (contains(q, v)) return true;

  const quoteNumbers = quoteWords.filter((w) => /^[0-9]+$/.test(w));
  if (digits && !wholeNumbersInOrder(digits, quoteNumbers)) return false;

  let at = 0;
  for (const token of tokens) {
    if (/^[0-9]+$/.test(token)) continue;
    const i = quoteWords.findIndex((word, n) => n >= at && sameWord(token, word));
    if (i < 0) return false;
    at = i + 1;
  }
  return true;
}

const ENDINGS = new Set(
  ['లో', 'లోని', 'కి', 'కు', 'కీ', 'ని', 'ను', 'తో', 'గా', 'ది', 'వారికి', 'నుండి', 'నుంచి', 'లు', 's', "'s",
    'ದ', 'ದಲ್ಲಿ', 'ದಿಂದ', 'ಕ್ಕೆ', 'ಗೆ', 'ಯ', 'ಯಲ್ಲಿ', 'ಯಿಂದ', 'ನ', 'ನಲ್ಲಿ', 'ನಿಂದ', 'ರ', 'ರಲ್ಲಿ', 'ರಿಂದ', 'ಇಂದ', 'ಅವರ', 'ಅವರು',
  ].map((e) => e.normalize('NFC')),
);
const STEM_ENDINGS = new Set(['ానికి', 'ానికీ', 'ాన్ని', 'ంలో', 'ంకి', 'ంకు', 'ంతో', 'ంలోని'].map((e) => e.normalize('NFC')));
const KN_STEM_ENDINGS = new Set(['ಿನ', 'ಿನಲ್ಲಿ', 'ಿಗೆ', 'ಿಂದ', 'ಿನಿಂದ'].map((e) => e.normalize('NFC')));

function sameWord(token, word) {
  if (word === token) return true;
  if (word.startsWith(token) && ENDINGS.has(word.slice(token.length))) return true;
  if (token.length > 3 && token.endsWith('ం')) {
    const stem = token.slice(0, -1);
    return word.startsWith(stem) && STEM_ENDINGS.has(word.slice(stem.length));
  }
  if (token.length > 3 && token.endsWith('ು')) {
    const stem = token.slice(0, -1);
    return word.startsWith(stem) && KN_STEM_ENDINGS.has(word.slice(stem.length));
  }
  return false;
}

function numberRuns(words) {
  const runs = [];
  let run = '';
  for (const w of [...words, '']) {
    if (/^[0-9]+$/.test(w)) run += w;
    else if (run) {
      runs.push(run);
      run = '';
    }
  }
  return runs;
}

function wholeNumbersInOrder(digits, quoteNumbers) {
  for (let start = 0; start < quoteNumbers.length; start++) {
    let joined = '';
    for (let end = start; end < quoteNumbers.length && joined.length < digits.length; end++) {
      joined += quoteNumbers[end];
      if (joined === digits) return true;
    }
  }
  return false;
}
