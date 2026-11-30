import { fact } from './facts.js';
import { fieldsFor } from './letters.js';
import { toAsciiDigits, normalize } from './text.js';

const WORD = "[\\p{L}\\p{M}][\\p{L}\\p{M}.'’-]*";
const START = '(?<![\\p{L}\\p{M}])';
const END = '(?![\\p{L}\\p{M}])';

const rx = (source, flags = 'iu') => new RegExp(source.normalize('NFC'), `${flags}dg`);

const STOP_WORDS = new Set(
  [
    'from', 'and', 'i', 'im', 'am', 'my', 'our', 'of', 'in', 'at', 'the', 'a', 'is', 'to', 'this', 'resident',
    'village', 'mandal', 'district', 'hai', 'he', 'hoon', 'hu', 'maadi', 'madi', 'naaku', 'naku', 'nenu', 'garu',
    'నేను', 'మాది', 'నాకు', 'గారు', 'మా', 'మేము', 'मैं', 'मेरा', 'मेरी', 'हमारा', 'से', 'का', 'की', 'को', 'है', 'हूँ', 'हूं',
  ].map((w) => w.normalize('NFC')),
);

const EN_MONTHS = 'january|february|march|april|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept|sep|oct|nov|dec';
const TE_MONTHS = 'జనవరి|ఫిబ్రవరి|మార్చి|ఏప్రిల్|జూన్|జూలై|జులై|ఆగస్టు|ఆగస్ట్|సెప్టెంబర్|సెప్టెంబరు|అక్టోబర్|అక్టోబరు|నవంబర్|నవంబరు|డిసెంబర్|డిసెంబరు';
const HI_MONTHS = 'जनवरी|फ़रवरी|फरवरी|मार्च|अप्रैल|मई|जून|जुलाई|अगस्त|सितंबर|सितम्बर|अक्टूबर|अक्तूबर|नवंबर|नवम्बर|दिसंबर|दिसम्बर';
const MONTH = `(?:(?:${EN_MONTHS})${END}|${TE_MONTHS}|${HI_MONTHS})`;
const DAY = '\\d{1,2}(?:st|nd|rd|th)?';

const CURRENCY_AFTER = 'rs|rupees?|rupaye|rupay|రూపాయలు|రూపాయిలు|రూపాయి|రూ|रुपये|रुपए|रुपया|रु|₹';
const CURRENCY_BEFORE = 'rs\\.?|₹|inr|rupees?';
const YEAR_HINTS = /since|from|until|till|year|nundi|varaku|నుండి|నుంచి|వరకు|సంవత్సరం|से|तक|साल|वर्ष/iu;
const ID_HINTS = /\bid\b|number|\bno\b|card|connection|admission|నంబరు|నంబర్|నెంబరు|నెంబర్|ఐడి|संख्या|नंबर|आईडी|क्रमांक/iu;

const NAME_TRIGGERS = ['my name is', 'myself', 'naa peru', 'na peru', 'naa peeru', 'నా పేరు', 'mera naam', 'मेरा नाम'];
const STUDENT_TRIGGERS = [
  'student name is', "student's name is", 'my son', 'my daughter', 'my child', 'naa koduku', 'naa kuthuru',
  'నా కొడుకు', 'నా కూతురు', 'మా అబ్బాయి', 'మా అమ్మాయి', 'విద్యార్థి పేరు', 'मेरा बेटा', 'मेरी बेटी', 'विद्यार्थी का नाम',
];
const STUDENT_FILLERS = /^(?:'s|’s)?\s*(?:name\s+is|name|peru|పేరు|का\s+नाम|नाम|is)?\s*/iu;

const PLACES = {
  village: {
    after: 'village|gramam|graamam|ooru|gaon|gaanv|గ్రామం|గ్రామ|ఊరు|गाँव|गांव|गाव',
    before: 'village|ooru|ఊరు|ग्राम|गाँव|गांव',
  },
  mandal: {
    after: 'mandal|mandalam|block|tehsil|tahsil|taluk|taluka|మండలం|మండల|मंडल|ब्लॉक|तहसील',
    before: 'mandal|block|tehsil|మండలం|मंडल|ब्लॉक|तहसील',
  },
  district: {
    after: 'district|dist|jilla|zilla|జిల్లా|ज़िला|जिला|जनपद',
    before: 'district|జిల్లా|ज़िला|जिला|जनपद',
  },
};

const OFFICE_NAMES =
  'MPDO|MRO|MDO|BDO|RDO|Tahsildar|Tehsildar|Collector|Collectorate|Gram Panchayat|Panchayat|Mandal Parishad|' +
  'Civil Supplies|Electricity|Revenue|Sub ?station|ఎంపీడీఓ|ఎమ్మార్వో|తహసీల్దార్|కలెక్టర్|పంచాయతీ|విద్యుత్|' +
  'बीडीओ|तहसीलदार|तहसील|कलेक्टर|पंचायत|बिजली';
const OFFICE_WORDS = 'office|officer|karyalayam|karyalay|కార్యాలయం|ఆఫీసు|ఆఫీస్|कार्यालय|दफ़्तर|दफ्तर|ऑफिस';

const DETAIL_HINTS = {
  ration: /wrong|mistake|incorrect|spelling|galat|tappu|తప్పు|తప్పుగా|गलत|गलती/iu,
  electricity: /bill|high|extra|too much|ఎక్కువ|బిల్లు|बिल|ज़्यादा|ज्यादा/iu,
  school: /certificate|\btc\b|transfer|bonafide|study|సర్టిఫికేట్|సర్టిఫికెట్|ధ్రువ|प्रमाणपत्र|सर्टिफिकेट/iu,
  pension: /problem|issue|stopped|not received|not coming|raavatledu|ravatledu|aagipoyindi|ఆగిపోయింది|రావడం లేదు|बंद|नहीं मिल/iu,
};

function firstMatch(text, source, flags) {
  const ascii = toAsciiDigits(text);
  const m = rx(source, flags).exec(ascii);
  if (!m) return null;
  const [s, e] = m.indices[1] || m.indices[0];
  return {
    value: text.slice(s, e).trim(),
    quote: text.slice(m.indices[0][0], m.indices[0][1]).trim(),
    start: m.indices[0][0],
  };
}

function cleanWord(w) {
  return w.replace(/[^\p{L}\p{M}.'’-]/gu, '').replace(/[.]+$/u, '');
}

function takeWords(rest, max = 3) {
  const out = [];
  for (const raw of rest.trim().split(/\s+/u)) {
    const w = cleanWord(raw);
    if (!w || STOP_WORDS.has(w.toLowerCase()) || out.length === max) break;
    out.push(w);
    if (/[,.!?।]$/u.test(raw)) break;
  }
  return out.join(' ');
}

function afterTrigger(text, triggers, fillers) {
  const lower = text.toLowerCase();
  let best = null;
  for (const t of triggers) {
    const trigger = t.normalize('NFC');
    const i = lower.indexOf(trigger);
    if (i < 0 || (best && best.i <= i)) continue;
    if (i > 0 && /[\p{L}\p{M}]/u.test(lower[i - 1])) continue;
    best = { i, end: i + trigger.length };
  }
  if (!best) return null;
  let rest = text.slice(best.end);
  if (fillers) rest = rest.replace(fillers, '');
  const value = takeWords(rest);
  if (!value) return null;
  let end = text.length - rest.length;
  for (const word of value.split(' ')) end = text.indexOf(word, end) + word.length;
  return { value, quote: text.slice(best.i, end).trim() };
}

function findPlace(text, { after, before }) {
  const hit = firstMatch(text, `${START}(${WORD})\\s+(?:${after})`);
  if (hit && !STOP_WORDS.has(hit.value.toLowerCase())) return hit;
  const next = firstMatch(text, `${START}(?:${before})(?:\\s+(?:is|name is|peru|పేరు|का नाम))?\\s+(${WORD})`);
  if (next && !STOP_WORDS.has(next.value.toLowerCase())) return next;
  return null;
}

function findOffice(text, type) {
  if (type === 'school') {
    return (
      firstMatch(text, '((?:[\\p{Lu}][\\p{L}.]*\\s+){1,4}(?:School|Vidyalaya|Vidyalayam))', 'u') ||
      firstMatch(text, `${START}(${WORD}\\s+(?:పాఠశాల|స్కూల్|स्कूल|विद्यालय))`)
    );
  }
  const named = firstMatch(text, `${START}((?:${OFFICE_NAMES})(?:\\s+(?:${OFFICE_WORDS}))?)${END}`);
  if (named) return named;
  const te = firstMatch(text, `${START}(${WORD})\\s+(?:కార్యాలయ|ఆఫీసు|ఆఫీస్)`);
  if (te && !STOP_WORDS.has(te.value.toLowerCase())) return te;
  return firstMatch(text, `${START}(${WORD}\\s+(?:कार्यालय|दफ़्तर|दफ्तर|ऑफिस))`);
}

function findAmount(text) {
  return (
    firstMatch(text, `${START}(?:${CURRENCY_BEFORE})\\s*(\\d[\\d,]*)`) ||
    firstMatch(text, `(\\d[\\d,]*)\\s*(?:${CURRENCY_AFTER})${END}`)
  );
}

function findDate(text, type) {
  const named =
    firstMatch(text, `${START}((?:${DAY}\\s+)?${MONTH}(?:\\s+${DAY}(?!\\d))?(?:,?\\s+\\d{4})?)`) ||
    firstMatch(text, `${START}((?:may|మే)\\s+\\d{4})`) ||
    firstMatch(text, '(\\d{1,2}[/.-]\\d{1,2}[/.-]\\d{2,4})');
  if (named || type !== 'school') return named;
  return (
    firstMatch(text, '(?:until|till|upto|up to|varaku|tak)\\s+(\\d{4})') ||
    firstMatch(text, '(\\d{4})\\s*(?:varaku|వరకు|तक)') ||
    firstMatch(text, '(?:in|year)\\s+(\\d{4})')
  );
}

function wordsBefore(text, index, count) {
  let i = index;
  for (let n = 0; n < count && i > 0; n++) {
    i = text.lastIndexOf(' ', i - 2) + 1;
    if (i <= 0) return 0;
  }
  return i;
}

function findReference(text) {
  const ascii = toAsciiDigits(text);
  const candidates = [];
  for (const m of ascii.matchAll(/\d[\d -]*\d/g)) {
    const raw = m[0].replace(/[ -]+$/, '');
    const digits = raw.replace(/\D/g, '');
    if (digits.length < 4) continue;
    const s = m.index;
    const e = s + raw.length;
    const after = ascii.slice(e, e + 15);
    const before = ascii.slice(Math.max(0, s - 6), s);
    if (rx(`^\\s*(?:${CURRENCY_AFTER})${END}`).test(after)) continue;
    if (/(?:rs\.?|₹|rupees?)\s*$/iu.test(before)) continue;
    const window = ascii.slice(Math.max(0, s - 30), Math.min(ascii.length, e + 10));
    const isYear = /^(19|20)\d\d$/.test(digits);
    if (isYear && (rx(MONTH).test(window) || YEAR_HINTS.test(window))) continue;
    const near = ascii.slice(Math.max(0, s - 40), s);
    const score = (ID_HINTS.test(near) ? 2 : 0) + (digits.length >= 6 ? 1 : 0) - (isYear ? 2 : 0);
    candidates.push({ s, e, score });
  }
  if (!candidates.length) return null;
  const best = candidates.sort((a, b) => b.score - a.score || a.s - b.s)[0];
  return { value: text.slice(best.s, best.e), quote: text.slice(wordsBefore(text, best.s, 3), best.e).trim() };
}

function clauses(text) {
  return text
    .split(/(?<!(?:^|[\s(])(?:rs|no|dr|mr|mrs|smt|sri|shri))[.](?=\s|$)|[!?।\n;]+/iu)
    .map((s) => s.trim())
    .filter(Boolean);
}

function findDetails(text, type) {
  const hint = DETAIL_HINTS[type];
  const clause = clauses(text).find((c) => hint.test(c));
  if (!clause) return null;
  let value = clause.replace(/[,]+$/u, '').trim();
  if (value.length > 90) {
    const words = value.split(/\s+/u);
    const m = hint.exec(value);
    const at = value.slice(0, m.index).split(/\s+/u).length - 1;
    const end = value.slice(0, m.index + m[0].length).split(/\s+/u).length - 1;
    value = words.slice(Math.max(0, at - 6), end + 1).join(' ');
  }
  return { value, quote: value };
}

export function extractFacts(text, type) {
  const keys = new Set(fieldsFor(type).map((f) => f.key));
  const source = String(text || '').normalize('NFC');
  const out = {};
  const put = (key, hit) => {
    if (keys.has(key) && hit && hit.value && !out[key]) out[key] = fact(hit.value, hit.quote, 'speech');
  };
  if (!source.trim()) return out;

  put('student_name', afterTrigger(source, STUDENT_TRIGGERS, STUDENT_FILLERS));
  put('name', afterTrigger(source, NAME_TRIGGERS));
  for (const [key, words] of Object.entries(PLACES)) put(key, findPlace(source, words));
  put('office', findOffice(source, type));
  put('date', findDate(source, type));
  put('amount', findAmount(source));
  put('reference_number', findReference(source));
  put('details', findDetails(source, type));
  return out;
}

export function looksUnclear(text) {
  return normalize(text).split(' ').filter(Boolean).length < 3;
}
