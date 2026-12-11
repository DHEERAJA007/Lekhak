import { fact, hasValue } from './facts.js';
import { fieldsFor } from './letters.js';
import { extractFacts } from './extract.js';
import { toAsciiDigits, spokenDigits, spokenNumbers } from './text.js';

const FIELD_WORDS = {
  student_name: ['student name', 'student', 'son name', 'daughter name', 'విద్యార్థి పేరు', 'విద్యార్థి', 'विद्यार्थी का नाम', 'विद्यार्थी', 'ವಿದ್ಯಾರ್ಥಿಯ ಹೆಸರು', 'ವಿದ್ಯಾರ್ಥಿ'],
  reference_number: [
    'pension id number', 'pension id', 'ration card number', 'card number', 'service connection number', 'connection number',
    'admission number', 'id number', 'number', 'id', 'నంబరు', 'నంబర్', 'నెంబరు', 'నెంబర్', 'ఐడి', 'नंबर', 'संख्या', 'आईडी', 'ಸಂಖ್ಯೆ', 'ನಂಬರ್', 'ಐಡಿ',
  ],
  amount: ['pension amount', 'bill amount', 'amount', 'rupees', 'మొత్తం', 'రూపాయలు', 'राशि', 'रकम', 'रुपये', 'ಮೊತ್ತ', 'ರೂಪಾಯಿ'],
  date: ['date', 'month', 'year', 'tedi', 'tareekh', 'tarikh', 'తేదీ', 'తేది', 'నెల', 'సంవత్సరం', 'तारीख़', 'तारीख', 'दिनांक', 'महीना', 'साल', 'ದಿನಾಂಕ', 'ತಿಂಗಳು', 'ವರ್ಷ'],
  name: ['my name', 'name', 'peru', 'పేరు', 'naam', 'नाम', 'ಹೆಸರು', 'hesaru'],
  village: ['village', 'gramam', 'ooru', 'గ్రామం', 'ఊరు', 'gaon', 'गाँव', 'गांव', 'ग्राम', 'ಗ್ರಾಮ', 'ಊರು'],
  mandal: ['mandal', 'block', 'tehsil', 'మండలం', 'मंडल', 'ब्लॉक', 'तहसील', 'ತಾಲ್ಲೂಕು', 'ತಾಲೂಕು', 'taluk'],
  district: ['district', 'jilla', 'జిల్లా', 'ज़िला', 'जिला', 'ಜಿಲ್ಲೆ'],
  age: ['age', 'vayasu', 'umar', 'వయసు', 'వయస్సు', 'उम्र', 'आयु', 'ವಯಸ್ಸು'],
  office: ['office', 'school name', 'school', 'hospital', 'bank', 'branch', 'ఆసుపత్రి', 'బ్యాంకు', 'अस्पताल', 'बैंक', 'शाखा', 'కార్యాలయం', 'ఆఫీసు', 'పాఠశాల', 'कार्यालय', 'ऑफिस', 'विद्यालय', 'स्कूल', 'ಕಚೇರಿ', 'ಶಾಲೆ', 'ಆಸ್ಪತ್ರೆ', 'ಬ್ಯಾಂಕ್', 'ಶಾಖೆ'],
  details: ['problem', 'details', 'mistake', 'certificate', 'సమస్య', 'తప్పు', 'సర్టిఫికేట్', 'समस्या', 'गलती', 'प्रमाणपत्र', 'ಸಮಸ್ಯೆ', 'ತಪ್ಪು', 'ಪ್ರಮಾಣಪತ್ರ'],
};

const LEADING = /^(?:please|kindly|dayachesi|దయచేసి|कृपया|the|my|naa|na|నా|मेरा|मेरी|ದಯವಿಟ್ಟು|ನನ್ನ)\s+/iu;
const TRAILING_VERBS =
  /\s+(?:marchandi|marchu|maarchandi|pettandi|raayandi|మార్చండి|మార్చు|మార్చుము|పెట్టండి|రాయండి|kar do|kar dijiye|karo|kijiye|badal do|badlo|कर दो|कर दीजिए|कर दें|करो|कीजिए|बदल दो|बदलो|बदलें|ಎಂದು ಬದಲಿಸಿ|ಎಂದು ಬದಲಾಯಿಸಿ|ಅಂತ ಬದಲಿಸಿ|ಅಂತ ಬದಲಾಯಿಸಿ|ಎಂದು ಮಾಡಿ|ಎಂದು ಬರೆಯಿರಿ|ಬದಲಿಸಿ|ಬದಲಾಯಿಸಿ|ಬರೆಯಿರಿ)\s*$/iu;
const CONNECTORS = /\s+(?:ga|gaa|ki|ku|గా|కి|కు|को)\s*$/iu;
const CASE_SUFFIX = /^(?:ni|nu|ని|ను|को|का|की)\s+/iu;
const EN_CHANGE = /(?:change|set|make|update|correct|replace|put)\s+(?:the\s+|my\s+)?(.+?)\s+(?:to|as|into|with)\s+(.+)/iu;
const EN_IS = /^(?:the\s+|my\s+)?(.{2,40}?)\s+(?:is|should be|was)\s+(.+)$/iu;

function tidy(value) {
  return String(value || '')
    .replace(/^[\s"'“”‘’]+|[\s"'“”‘’.,!?।]+$/gu, '')
    .replace(/\s+(?:please|plz)$/iu, '')
    .trim();
}

function fieldFor(phrase, type, loose = true) {
  const allowed = new Set(fieldsFor(type).map((f) => f.key));
  const p = tidy(phrase).toLowerCase().replace(LEADING, '').normalize('NFC');
  if (!p) return null;
  const labels = fieldsFor(type).map((f) => [f.key, Object.values(f.label).map((w) => w.toLowerCase())]);
  const pairs = [...Object.entries(FIELD_WORDS), ...labels]
    .flatMap(([key, words]) => words.map((w) => [key, w.normalize('NFC')]))
    .filter(([key]) => allowed.has(key))
    .sort((a, b) => b[1].length - a[1].length);
  for (const [key, word] of pairs) {
    if (p === word) return key;
    if (loose && (p.startsWith(`${word} `) || (/[^\x00-\x7F]/.test(word) && p.startsWith(word)))) return key;
  }
  return null;
}

function indicCommand(text, type) {
  let rest = text.replace(TRAILING_VERBS, '');
  if (rest === text) return null;
  rest = rest.replace(CONNECTORS, '').replace(LEADING, '');
  const tokens = rest.split(/\s+/u);
  const tries = [];
  for (let n = Math.min(3, tokens.length - 1); n >= 1; n--) tries.push([n, false]);
  tries.push([1, true]);
  for (const [n, loose] of tries) {
    const key = fieldFor(tokens.slice(0, n).join(' '), type, loose);
    if (!key) continue;
    const value = tidy(tokens.slice(n).join(' ').replace(CASE_SUFFIX, ''));
    if (value) return { key, value };
  }
  return null;
}

function plainValue(key, said, type) {
  const extracted = extractFacts(said, type)[key];
  if (hasValue(extracted)) return extracted.value;
  const kind = (fieldsFor(type).find((f) => f.key === key) || {}).kind;
  if (kind === 'number' || kind === 'amount') return numberFrom(said);
  if (kind === 'date') return /\d/.test(toAsciiDigits(spokenDigits(spokenNumbers(said)))) ? said : null;
  return said;
}

function numberFrom(said) {
  const plain = toAsciiDigits(said);
  const direct = /\d[\d ,-]*\d|\d/.exec(plain);
  if (direct && direct[0].replace(/\D/g, '').length >= 2) return said.slice(direct.index, direct.index + direct[0].length).replace(/[ ,-]+$/, '');
  const m = /\d[\d ,-]*\d|\d/.exec(toAsciiDigits(spokenDigits(spokenNumbers(said))));
  return m ? m[0].replace(/[ ,-]+$/, '') : null;
}

export function parseFix(text, { type, targetKey = null } = {}) {
  const said = tidy(text).normalize('NFC');
  if (!said) return null;

  let found = null;
  const change = EN_CHANGE.exec(said);
  if (change) {
    const key = fieldFor(change[1], type);
    if (key) found = { key, value: tidy(change[2]) };
  }
  if (!found) found = indicCommand(said, type);
  if (!found) {
    const is = EN_IS.exec(said);
    const key = is && fieldFor(is[1], type);
    if (key) found = { key, value: tidy(is[2]) };
  }
  if (!found && targetKey) found = { key: targetKey, value: plainValue(targetKey, said, type) };
  if (found && found.value) {
    const kind = (fieldsFor(type).find((f) => f.key === found.key) || {}).kind;
    if (kind === 'number' || kind === 'amount') found.value = numberFrom(found.value);
  }
  if (!found || !found.value) return null;

  return { key: found.key, fact: fact(found.value, said, 'voice-fix') };
}

const DONT_KNOW =
  /(?:i\s+)?(?:do\s*n[o']?t|dont)\s+know|no\s+idea|not\s+sure|don'?t\s+remember|teliyadu|teledu|teleedu|gurthu\s+ledu|pata\s+nahi|nahi\s+pata|తెలియదు|తెలీదు|తెలియడం\s*లేదు|గుర్తు\s*లేదు|పతా\s*లేదు|पता\s*नहीं|नहीं\s*पता|मालूम\s*नहीं|याद\s*नहीं|ಗೊತ್ತಿಲ್ಲ|ಗೊತ್ತಿಲ|ನೆನಪಿಲ್ಲ|gottilla/iu;

export function isDontKnow(text) {
  const said = tidy(text);
  return Boolean(said) && said.length < 60 && DONT_KNOW.test(said);
}

export function valueFromAnswer(key, text, type) {
  const said = tidy(text);
  if (!said || isDontKnow(said)) return null;
  const parsed = parseFix(said, { type, targetKey: key });
  if (parsed && parsed.key === key) return fact(parsed.fact.value, said, 'answer');
  const value = plainValue(key, said, type);
  return value ? fact(value, said, 'answer') : null;
}
