import { fact } from './facts.js';
import { LETTER_TYPES, isForm } from './letters.js';
import { toAsciiDigits, normalize, spokenNumbersMapped, originalText } from './text.js';

const WORD = "[\\p{L}\\p{M}][\\p{L}\\p{M}.'’-]*";
const START = '(?<![\\p{L}\\p{M}])';
const END = '(?![\\p{L}\\p{M}])';

const rx = (source, flags = 'iu') => new RegExp(source.normalize('NFC'), `${flags}dg`);

const STOP_WORDS = new Set(
  [
    'from', 'and', 'i', 'im', 'am', 'my', 'our', 'of', 'in', 'at', 'the', 'a', 'is', 'to', 'this', 'resident',
    'speaking', 'calling', 'talking', 'writing', 'here',
    'village', 'mandal', 'district', 'hai', 'he', 'hoon', 'hu', 'maadi', 'madi', 'naaku', 'naku', 'nenu', 'garu',
    'నేను', 'మాది', 'నాకు', 'గారు', 'మా', 'నా', 'మేము', 'मैं', 'मेरा', 'मेरी', 'मेरे', 'हमारा', 'हमारे', 'हमारी', 'अपने', 'से', 'का', 'की', 'को', 'है', 'हूँ', 'हूं',
    'ನಾನು', 'ನನ್ನ', 'ನಮ್ಮ', 'ನನಗೆ', 'ನಮಗೆ', 'ಅವರು', 'ಅಂತ', 'ಎಂದು', 'ಇದೆ', 'ಆಗಿದೆ', 'ಮತ್ತು', 'ಹಾಗೂ', 'ನಿವಾಸಿ', 'ಇಂದ', 'ನಿಂದ', 'ಬಂದಿದ್ದೇನೆ',
  ].map((w) => w.normalize('NFC')),
);

const EN_MONTHS = 'january|february|march|april|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept|sep|oct|nov|dec';
const TE_MONTHS = 'జనవరి|ఫిబ్రవరి|మార్చి|ఏప్రిల్|జూన్|జూలై|జులై|ఆగస్టు|ఆగస్ట్|సెప్టెంబర్|సెప్టెంబరు|అక్టోబర్|అక్టోబరు|నవంబర్|నవంబరు|డిసెంబర్|డిసెంబరు';
const HI_MONTHS = 'जनवरी|फ़रवरी|फरवरी|मार्च|अप्रैल|मई|जून|जुलाई|अगस्त|सितंबर|सितम्बर|अक्टूबर|अक्तूबर|नवंबर|नवम्बर|दिसंबर|दिसम्बर';
const KN_MONTHS = 'ಜನವರಿ|ಫೆಬ್ರವರಿ|ಮಾರ್ಚ್|ಏಪ್ರಿಲ್|ಜೂನ್|ಜುಲೈ|ಆಗಸ್ಟ್|ಸೆಪ್ಟೆಂಬರ್|ಅಕ್ಟೋಬರ್|ನವೆಂಬರ್|ಡಿಸೆಂಬರ್';
const MONTH = `(?:(?:${EN_MONTHS})${END}|${TE_MONTHS}|${HI_MONTHS}|${KN_MONTHS})`;
const DAY = '\\d{1,2}(?:st|nd|rd|th)?';

const CURRENCY_AFTER = 'rs|rupees?|rupaye|rupay|రూపాయలు|రూపాయిలు|రూపాయి|రూ|रुपये|रुपए|रुपया|रु|ರೂಪಾಯಿಗಳು|ರೂಪಾಯಿ|ರೂ|₹';
const CURRENCY_BEFORE = 'rs\\.?|₹|inr|rupees?';
const YEAR_HINTS = /since|from|until|till|year|nundi|varaku|నుండి|నుంచి|వరకు|సంవత్సరం|से|तक|साल|वर्ष|ರಿಂದ|ಇಂದ|ವರೆಗೆ|ವರ್ಷ/iu;
const ID_HINTS = /\bid\b|number|\bno\b|card|connection|admission|నంబరు|నంబర్|నెంబరు|నెంబర్|ఐడి|संख्या|नंबर|आईडी|क्रमांक|ಸಂಖ್ಯೆ|ನಂಬರ್|ಐಡಿ/iu;

const NAME_TRIGGERS = ['my name is', 'myself', 'naa peru', 'na peru', 'naa peeru', 'నా పేరు', 'mera naam', 'मेरा नाम', 'ನನ್ನ ಹೆಸರು', 'ನನ್ ಹೆಸರು', 'nanna hesaru', 'nan hesru'];
const WEAK_NAME_TRIGGERS = ['i am', "i'm", 'this is'];
const STUDENT_TRIGGERS = [
  'student name is', "student's name is", 'my son', 'my daughter', 'my child', 'naa koduku', 'naa kuthuru',
  'maa abbayi', 'maa ammayi', 'naa abbayi', 'naa ammayi',
  'నా కొడుకు', 'నా కూతురు', 'మా అబ్బాయి', 'మా అమ్మాయి', 'విద్యార్థి పేరు', 'मेरा बेटा', 'मेरी बेटी', 'मेरे बेटे', 'विद्यार्थी का नाम',
  'ನನ್ನ ಮಗನ ಹೆಸರು', 'ನನ್ನ ಮಗಳ ಹೆಸರು', 'ವಿದ್ಯಾರ್ಥಿಯ ಹೆಸರು', 'ನನ್ನ ಮಗ', 'ನನ್ನ ಮಗಳು',
];
const STUDENT_FILLERS = /^(?:'s|’s)?\s*(?:name\s+is|name|peru|పేరు|का\s+नाम|नाम|ಹೆಸರು|hesaru|is)?\s*/iu;

const PLACES = {
  village: {
    after: 'village|gramam|graamam|ooru|gaon|gaanv|గ్రామం|గ్రామ|ఊరు|गाँव|गांव|गाव|ಗ್ರಾಮದಲ್ಲಿ|ಗ್ರಾಮದ|ಗ್ರಾಮ|ಹಳ್ಳಿಯ|ಹಳ್ಳಿ|ಊರಿನ|ಊರು',
    before: 'village|ooru|ఊరు|గ్రామం|ग्राम|गाँव|गांव|ಗ್ರಾಮ',
  },
  mandal: {
    after: 'mandal|mandalam|block|tehsil|tahsil|taluk|taluka|మండలం|మండల|मंडल|ब्लॉक|तहसील|ತಾಲ್ಲೂಕಿನ|ತಾಲೂಕಿನ|ತಾಲ್ಲೂಕು|ತಾಲೂಕು|ಹೋಬಳಿ|taluku',
    before: 'mandal|block|tehsil|మండలం|मंडल|ब्लॉक|तहसील|ತಾಲ್ಲೂಕು|ತಾಲೂಕು',
  },
  district: {
    after: 'district|dist|jilla|zilla|జిల్లా|ज़िला|जिला|जनपद|ಜಿಲ್ಲೆಯಲ್ಲಿ|ಜಿಲ್ಲೆಯ|ಜಿಲ್ಲೆ',
    before: 'district|జిల్లా|ज़िला|जिला|जनपद|ಜಿಲ್ಲೆ',
  },
};

const OFFICE_NAMES =
  'MPDO|MRO|MDO|BDO|RDO|Tahsildar|Tehsildar|Collector|Collectorate|Gram Panchayat|Panchayat|Mandal Parishad|' +
  'Civil Supplies|Electricity|Revenue|Sub ?station|ఎంపీడీఓ|ఎమ్మార్వో|తహసీల్దార్|కలెక్టర్|పంచాయతీ|విద్యుత్|' +
  'बीडीओ|तहसीलदार|तहसील|कलेक्टर|पंचायत|बिजली|ತಹಶೀಲ್ದಾರ್|ಪಂಚಾಯಿತಿ|ಪಂಚಾಯತ್|ಜಿಲ್ಲಾಧಿಕಾರಿ|ವಿದ್ಯುತ್|ಬೆಸ್ಕಾಂ|ಪಿಡಿಒ';
const OFFICE_WORDS = 'office|officer|karyalayam|karyalay|కార్యాలయం|ఆఫీసు|ఆఫీస్|कार्यालय|दफ़्तर|दफ्तर|ऑफिस|ಕಚೇರಿ|ಆಫೀಸ್';
const OFFICE_WORDS_TE = 'కార్యాలయానికి|కార్యాలయంలో|కార్యాలయంకి|ఆఫీసుకి|ఆఫీసుకు|ఆఫీస్‌కి|ಕಚೇರಿಗೆ|ಕಚೇರಿಯಲ್ಲಿ|ಆಫೀಸಿಗೆ';
const OFFICE_RANKS = 'AE|AEE|ADE|DE|SE';

const QUALIFIERS = new Set(
  [
    'ప్రభుత్వ', 'జిల్లా', 'పరిషత్', 'మండల', 'ప్రాథమిక', 'ఉన్నత', 'గ్రామ', 'ఏరియా', 'సామాజిక', 'ఎస్‌బీఐ', 'ఎస్బీఐ',
    'सरकारी', 'ज़िला', 'जिला', 'प्राथमिक', 'उच्च', 'सामुदायिक', 'समाज', 'ग्राम', 'पंजाब', 'नेशनल', 'एसबीआई', 'भारतीय', 'स्टेट',
    'ಸರ್ಕಾರಿ', 'ಗ್ರಾಮ', 'ತಾಲ್ಲೂಕು', 'ಜಿಲ್ಲಾ', 'ಪ್ರಾಥಮಿಕ', 'ಹಿರಿಯ', 'ಸಮುದಾಯ', 'ಎಸ್‌ಬಿಐ', 'ಕೆನರಾ',
  ].map((w) => w.normalize('NFC')),
);
const PLACE_WORDS = new Set(
  Object.values(PLACES).flatMap(({ after, before }) => `${after}|${before}`.split('|')).map((w) => w.normalize('NFC').toLowerCase()),
);

function allMatches(text, source, flags) {
  const ascii = toAsciiDigits(text);
  return [...ascii.matchAll(rx(source, flags))].map((m) => {
    const [s, e] = m.indices[1] || m.indices[0];
    return {
      value: text.slice(s, e).trim(),
      quote: text.slice(m.indices[0][0], m.indices[0][1]).trim(),
      start: m.indices[0][0],
      from: s,
      to: e,
      end: m.indices[0][1],
    };
  });
}

function firstMatch(text, source, flags) {
  return allMatches(text, source, flags)[0] || null;
}

const DENIED = /^[\s,]*(?:kaadu|kadu|kaadhu|కాదు|नहीं|nahi|nahin|not|ಅಲ್ಲ)(?![\p{L}\p{M}])/iu;
const CORRECTION = /sorry|no wait|i mean|not that|wrong|kaadu|kadu|కాదు|సారీ|అంటే|नहीं|माफ़|मतलब|galat|ಕ್ಷಮಿಸಿ|ಸಾರಿ|ಅಲ್ಲ|ಅಂದರೆ|ತಪ್ಪಾಯಿತು/iu;

function widenLeft(text, hit, accept) {
  let { from } = hit;
  for (let n = 0; n < 3; n++) {
    const before = text.slice(0, from);
    const m = /(\S+)\s+$/u.exec(before);
    if (!m || /[,.!?।:;]$/u.test(m[1]) || !accept(m[1])) break;
    from = m.index;
  }
  if (from === hit.from) return hit;
  const start = Math.min(from, hit.start);
  return { ...hit, value: text.slice(from, hit.to).trim(), quote: text.slice(start, Math.max(hit.end, hit.to)).trim(), from, start };
}

function widenRight(text, hit) {
  const m = /^\s+([\p{L}\p{M}]+)(?=[,.!?।]|$)/u.exec(text.slice(hit.to));
  if (!m || STOP_WORDS.has(m[1].toLowerCase()) || PLACE_WORDS.has(m[1].toLowerCase())) return hit;
  const to = hit.to + m[0].length;
  return { ...hit, value: text.slice(hit.from, to).trim(), quote: text.slice(hit.start, to).trim(), to, end: to };
}

const capitalWord = (w) => /^\p{Lu}[\p{Ll}]+$/u.test(w) && !STOP_WORDS.has(w.toLowerCase()) && !PLACE_WORDS.has(w.toLowerCase());

function cleanWord(w) {
  return w.replace(/[^\p{L}\p{M}.'’-]/gu, '').replace(/[.]+$/u, '');
}

const FILLERS = new Set(
  [
    'అంటే', 'అండి', 'అదీ', 'అదే', 'మరి', 'ఏంటంటే', 'జీ', 'जी', 'मतलब', 'देखिए', 'देखो', 'यानी', 'अरे', 'हाँ', 'हां',
    'ಅಂದರೆ', 'ಅಂದ್ರೆ', 'ನೋಡಿ', 'ಸಾರ್', 'ರೀ', 'ಹೌದು', 'ಅದು',
    'um', 'umm', 'uh', 'like', 'actually', 'basically', 'sir', 'madam', 'andi', 'ante', 'matlab', 'dekhiye', 'ji',
  ].map((w) => w.normalize('NFC')),
);

export function stripFillers(value) {
  const words = String(value || '').trim().split(/\s+/u);
  const filler = (w) => FILLERS.has(cleanWord(w).toLowerCase());
  while (words.length > 1 && filler(words[0])) words.shift();
  while (words.length > 1 && filler(words[words.length - 1])) words.pop();
  return words.join(' ');
}

function takeWords(rest, max = 3) {
  const out = [];
  const raws = rest.trim().split(/\s+/u);
  for (let i = 0; i < raws.length; i++) {
    const raw = raws[i];
    const w = cleanWord(raw);
    const lower = w.toLowerCase();
    if (FILLERS.has(lower)) {
      if (out.length) break;
      continue;
    }
    if (!w || STOP_WORDS.has(lower) || PLACE_WORDS.has(lower) || out.length === max) break;
    const next = cleanWord(raws[i + 1] || '').toLowerCase();
    if (out.length && !/[,.!?।]$/u.test(raw) && PLACE_WORDS.has(next) && !/[ऀ-ॿ]/u.test(next)) break;
    out.push(w);
    if (/[,.!?।]$/u.test(raw)) break;
  }
  return out.join(' ');
}

const NOT_A_NAME = /^(?:wrong|incorrect|misspelt|misspelled|spelt|spelled|written|printed|missing|not|same|different|galat|tappu|tappuga|తప్పు|తప్పుగా|సరిగ్గా|గలత్|गलत|ग़लत|सही|ತಪ್ಪು|ತಪ್ಪಾಗಿ|ತಪ್ಪಾಗಿದೆ|ಸರಿಯಾಗಿ)$/iu;

function afterTrigger(text, triggers, fillers) {
  const lower = text.toLowerCase();
  const hits = [];
  for (const t of triggers) {
    const trigger = t.normalize('NFC');
    for (let i = lower.indexOf(trigger); i >= 0; i = lower.indexOf(trigger, i + 1)) {
      if (i > 0 && /[\p{L}\p{M}]/u.test(lower[i - 1])) continue;
      hits.push({ i, end: i + trigger.length });
    }
  }
  hits.sort((a, b) => a.i - b.i);
  for (const hit of hits) {
    let rest = text.slice(hit.end);
    if (fillers) rest = rest.replace(fillers, '');
    const value = takeWords(rest);
    if (!value || NOT_A_NAME.test(value.split(' ')[0])) continue;
    let end = text.length - rest.length;
    const from = text.indexOf(value.split(' ')[0], end);
    for (const word of value.split(' ')) end = text.indexOf(word, end) + word.length;
    return { value, quote: text.slice(hit.i, end).trim(), from, to: end };
  }
  return null;
}

const overlaps = (h, used) => used.some(([a, b]) => h.from < b && a < h.to);

const PROXY_PATTERNS = [
  [`(?:[Ff]or|[Oo]n behalf of)\\s+my\\s+(?:mother|father|mom|dad|wife|husband|son|daughter|grandmother|grandfather)(?:\\s+(?:named|called))?,?\\s+([\\p{Lu}][\\p{Ll}]+(?:\\s+[\\p{Lu}][\\p{Ll}]+){0,2})`, 'u'],
  [`(?:अपनी|अपने|मेरी|मेरे)\\s+(?:माँ|मां|माता|माताजी|पिता|पिताजी|पत्नी|पति|बेटी|बेटे|दादी|दादा|नानी|नाना)\\s+(${WORD}(?:\\s+${WORD})?)\\s+(?:के\\s+लिए|की\\s+तरफ़?\\s+से)`],
  [`మా\\s+(?:అమ్మ|నాన్న|అమ్మమ్మ|నానమ్మ|తాత|భార్య|భర్త)\\s+(${WORD}(?:\\s+${WORD})?)\\s+(?:కోసం|తరఫున)`],
  [`(?:ನಮ್ಮ|ನನ್ನ)\\s+(?:ಅಮ್ಮ|ಅಪ್ಪ|ತಾಯಿ|ತಂದೆ|ಅಜ್ಜಿ|ಅಜ್ಜ|ಹೆಂಡತಿ|ಗಂಡ)\\s+(${WORD}(?:\\s+${WORD})?)\\s+(?:ಅವರ\\s+ಪರವಾಗಿ|ಪರವಾಗಿ|ಅವರಿಗಾಗಿ)`],
];

function findProxyName(text) {
  for (const [source, flags] of PROXY_PATTERNS) {
    const hit = firstMatch(text, source, flags);
    if (hit && usable(hit.value)) return hit;
  }
  return null;
}

const PLACE_WORD = "[\\p{L}\\p{M}](?:[\\p{L}\\p{M}.'’-]*[\\p{L}\\p{M}])?";
const usable = (v) => v && !/[.,!?।:;]$/u.test(v) && !STOP_WORDS.has(v.toLowerCase());

function findPlace(text, { after, before }, used = []) {
  const ok = (h) => usable(h.value) && !DENIED.test(text.slice(h.end)) && !overlaps(h, used);
  const hit = allMatches(text, `${START}(${PLACE_WORD})\\s+(?:${after})(?:లో|లోని|కి|కు|ం)?${END}`).find(ok);
  if (hit) return /^\p{Lu}/u.test(hit.value) ? widenLeft(text, hit, capitalWord) : hit;
  const next = allMatches(text, `${START}(?:${before})(?:\\s+(?:is|name is|peru|పేరు|का नाम|ಹೆಸರು))?\\s+(${PLACE_WORD})`).find(ok);
  if (next) return widenRight(text, next);
  return null;
}

function findOffice(text, hints) {
  const qualified = (hit) => hit && widenLeft(text, hit, (w) => QUALIFIERS.has(w.normalize('NFC')));
  const own = hints.office;
  if (own) {
    const hit =
      firstMatch(text, `((?:[\\p{Lu}][\\p{L}.]*\\s+){1,4}(?:${own.latin}))`, 'u') ||
      qualified(firstMatch(text, `${START}(${WORD}\\s+(?:${own.native}))`)) ||
      (own.names && qualified(firstMatch(text, `${START}((?:[\\p{Lu}][\\p{L}]*\\s+)?(?:${own.names})(?:\\s+[\\p{Lu}][\\p{L}]*)?)${END}`, 'u')));
    if (hit || !own.names) return hit;
  }
  const pick = (source) => addressed(text, allMatches(text, source));
  const name = `(?:${OFFICE_NAMES})(?:\\s+(?:${OFFICE_RANKS}))?`;
  const withWord = pick(`${START}(${name}\\s+(?:${OFFICE_WORDS}))${END}`);
  if (withWord) return qualified(withWord);
  const teWord = pick(`${START}(${name})\\s+(${OFFICE_WORDS_TE})${END}`);
  if (teWord) {
    const base = teWord.quote.includes('ಕಚೇರಿ') ? 'ಕಚೇರಿ' : teWord.quote.includes('ಆಫೀಸ') ? 'ಆಫೀಸ್' : teWord.quote.includes('కార్యాలయ') ? 'కార్యాలయం' : 'ఆఫీసు';
    return qualified({ ...teWord, value: `${teWord.value} ${base}` });
  }
  const named = pick(`${START}(${name})${END}`);
  if (named) return qualified(named);
  const te = firstMatch(text, `${START}(${WORD})\\s+(?:కార్యాలయ|ఆఫీసు|ఆఫీస్)`);
  if (te && !STOP_WORDS.has(te.value.toLowerCase())) return te;
  return qualified(pick(`${START}(${WORD}\\s+(?:कार्यालय|दफ़्तर|दफ्तर|ऑफिस|ಕಚೇರಿ))`));
}

const ADDRESSED_BEFORE = /(?:write|letter|addressed|send it|రాయాలి|లేఖ|लिखना|पत्र|सेवा में|ಬರೆಯಬೇಕು|ಪತ್ರ)[^.!?।]{0,30}$/iu;
const ADDRESSED_AFTER = /^\s*(?:ki|ku|కి|కు|కార్యాలయానికి|को|के\s+लिए|ke\s+liye|ಗೆ|ಕ್ಕೆ)(?![\p{L}\p{M}])/iu;

function addressed(text, hits) {
  if (hits.length < 2) return hits[0] || null;
  const score = (h) => (ADDRESSED_BEFORE.test(text.slice(Math.max(0, h.start - 40), h.start)) ? 1 : 0) + (ADDRESSED_AFTER.test(text.slice(h.end)) ? 1 : 0);
  return hits.reduce((best, h) => (score(h) > score(best) ? h : best));
}

function findAge(text) {
  return (
    firstMatch(text, `${START}(?:age|vayasu|vayassu|umar|umr|వయసు|వయస్సు|उम्र|आयु|ವಯಸ್ಸು)\\s*(?:is|:|-)?\\s*(\\d{1,3})${END}`) ||
    firstMatch(text, `(\\d{1,3})\\s*(?:years old|yrs old|ఏళ్ల వయసు|साल का|साल की|वर्ष का|वर्ष की|ವರ್ಷ ವಯಸ್ಸು|ವರ್ಷದ)`)
  );
}

function findAmount(text) {
  return (
    firstMatch(text, `${START}(?:${CURRENCY_BEFORE})\\s*(\\d[\\d,]*)`) ||
    firstMatch(text, `(\\d[\\d,]*)\\s*(?:${CURRENCY_AFTER})${END}`)
  );
}

function findDate(text, hints) {
  const named =
    firstMatch(text, `${START}((?:${DAY}\\s+)?${MONTH}(?:\\s+${DAY}(?!\\d))?(?:,?\\s+\\d{4})?)`) ||
    firstMatch(text, `${START}((?:may|మే|ಮೇ)\\s+\\d{4})`) ||
    firstMatch(text, '(\\d{1,2}[/.-]\\d{1,2}[/.-]\\d{2,4})');
  if (named) return named;
  if (hints.durations) {
    const notAge = (h) => !AGE_BEFORE.test(text.slice(Math.max(0, h.start - 20), h.start)) && !AGE_AFTER.test(text.slice(h.end));
    const span = allMatches(text, `${START}((?:\\d+|a|an|one)\\s+(?:${DURATIONS}))${END}`).find(notAge);
    if (span) return span;
  }
  if (!hints.yearDates) return null;
  return (
    firstMatch(text, '(\\d{4}\\s*(?:to|-|నుండి|nundi|से|se|ರಿಂದ|ಇಂದ)\\s*\\d{4})') ||
    firstMatch(text, `(\\d{4})\\s*(?:lo|లో|में|mein|ರಲ್ಲಿ)${END}`) ||
    firstMatch(text, '(?:until|till|upto|up to|varaku|tak)\\s+(\\d{4})') ||
    firstMatch(text, '(\\d{4})\\s*(?:varaku|వరకు|तक|ರವರೆಗೆ|ವರೆಗೆ)') ||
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
  if (!candidates.length) {
    return firstMatch(text, `${START}(?:number|no\\.?|నంబరు|నంబర్|संख्या|नंबर|ಸಂಖ್ಯೆ|ನಂಬರ್)\\s*(?:is|:)?\\s*(\\d{2,3})(?!\\d)`);
  }
  for (let i = 1; i < candidates.length; i++) {
    if (CORRECTION.test(ascii.slice(candidates[i - 1].e, candidates[i].s))) {
      candidates[i].score += 3;
      candidates[i - 1].score -= 3;
    }
  }
  const best = candidates.sort((a, b) => b.score - a.score || a.s - b.s)[0];
  return { value: text.slice(best.s, best.e), quote: text.slice(wordsBefore(text, best.s, 3), best.e).trim() };
}

function clauses(text) {
  return text
    .split(/(?<!(?:^|[\s(])(?:rs|no|dr|mr|mrs|smt|sri|shri))[.](?=\s|$)|[!?।\n;]+/iu)
    .map((s) => s.trim())
    .filter(Boolean);
}

function findDetails(text, hints) {
  const hint = hints.details;
  if (!hint) return null;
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
  if (!isForm(type)) throw new Error(`Unknown letter type: ${type}`);
  const form = LETTER_TYPES[type];
  const hints = form.hints || {};
  const keys = new Set(form.fields.map((f) => f.key));
  const original = String(text || '').normalize('NFC');
  const mapped = spokenNumbersMapped(original);
  const source = mapped.text;
  const out = {};
  const put = (key, hit) => {
    if (keys.has(key) && hit && hit.value && !out[key]) out[key] = fact(hit.value, hit.quote, 'speech');
  };
  if (!source.trim()) return out;

  const used = [];
  const take = (key, hit) => {
    if (hit && hit.value && keys.has(key) && !out[key] && hit.from !== undefined) used.push([hit.from, hit.to]);
    put(key, hit);
  };
  take('student_name', afterTrigger(source, STUDENT_TRIGGERS, STUDENT_FILLERS));
  const proxy = keys.has('student_name') ? null : findProxyName(source);
  const weak = afterTrigger(source, WEAK_NAME_TRIGGERS);
  take('name', proxy || afterTrigger(source, NAME_TRIGGERS) || (weak && /^\p{Lu}/u.test(weak.value) ? weak : null));
  if (proxy && out.name) out.name = { ...out.name, proxy: true };
  for (const [key, words] of Object.entries(PLACES)) take(key, findPlace(source, words, used));
  put('office', findOffice(source, hints));
  for (const person of [out.student_name, out.name]) {
    if (out.office && person && out.office.value.startsWith(`${person.value} `)) {
      out.office = { ...out.office, value: out.office.value.slice(person.value.length + 1) };
    }
  }
  put('date', findDate(source, hints));
  put('amount', findAmount(source));
  put('age', findAge(source));
  put('reference_number', findReference(source));
  put('details', findDetails(source, hints));
  if (out.details) out.details = trimDetails(out, hints);
  if (source !== original) {
    for (const [key, f] of Object.entries(out)) {
      if (!f || !f.quote) continue;
      const quote = originalText(mapped, original, f.quote);
      out[key] = { ...f, quote, ...(key === 'details' ? { value: originalText(mapped, original, f.value) } : {}) };
    }
  }
  return out;
}

const DURATIONS =
  'days?|weeks?|months?|years?|rojula\\s+nundi|rojuluga|rojulu|varaluga|nelaluga|nelala\\s+nundi|samvatsaraluga|din\\s+se|hafte\\s+se|mahine\\s+se|saal\\s+se|రోజులుగా|రోజుల\\s+నుండి|రోజుల\\s+నుంచి|రోజులు|వారాలుగా|వారాల\\s+నుండి|నెలలుగా|నెలల\\s+నుండి|సంవత్సరాలుగా|ఏళ్లుగా|' +
  'दिन\\s+से|दिनों\\s+से|हफ़्ते\\s+से|हफ्ते\\s+से|हफ़्तों\\s+से|महीने\\s+से|महीनों\\s+से|साल\\s+से|दिन|हफ़्ते|हफ्ते|महीने|साल|' +
  'ದಿನಗಳಿಂದ|ದಿನದಿಂದ|ವಾರಗಳಿಂದ|ವಾರದಿಂದ|ತಿಂಗಳುಗಳಿಂದ|ತಿಂಗಳಿಂದ|ವರ್ಷಗಳಿಂದ|ವರ್ಷದಿಂದ|ದಿನಗಳು|ತಿಂಗಳು|ದಿನ|ವಾರ';

const AGE_BEFORE = /(?:age|aged|umar|umr|vayasu|उम्र|आयु|వయసు|వయస్సు|ವಯಸ್ಸು)\s*(?:is|:|-)?\s*$/iu;
const AGE_AFTER = /^\s*(?:old|का|की|के|ವಯಸ್ಸು|ವಯಸ್ಸಿನ)(?![\p{L}\p{M}])/iu;

const MAX_DETAIL_WORDS = 25;
const LEAD_PARTICLES = /^(?:(?:se|ka|ki|ke|hai|hoon|and|from|nundi|ni|నుండి|నుంచి|ని|से|का|की|के|है|हूँ|हूं|ಇಂದ|ನಿಂದ|ಆಗಿದೆ)(?:[\s,.;:।-]+))+/iu;

export function tidyDetails(type, facts) {
  if (!isForm(type) || !facts.details || !facts.details.value) return facts;
  const hints = LETTER_TYPES[type].hints || {};
  if (!hints.details) return facts;
  return { ...facts, details: trimDetails(facts, hints) };
}

function trimDetails(out, hints) {
  let value = out.details.value;
  let cut = 0;
  const problemAt = value.search(hints.details);
  for (const key of ['name', 'student_name', 'age', 'village', 'mandal', 'district', 'office']) {
    const quote = out[key] && out[key].quote;
    const at = quote ? value.indexOf(quote) : -1;
    if (at >= 0 && (problemAt < 0 || at + quote.length <= problemAt)) cut = Math.max(cut, at + quote.length);
  }
  const rest = value.slice(cut).replace(/^[\s,.;:।-]+/u, '').replace(LEAD_PARTICLES, '');
  if (cut && rest && hints.details.test(rest)) value = rest;
  const words = value.split(/\s+/u);
  if (words.length > MAX_DETAIL_WORDS) {
    const hit = words.findIndex((w) => hints.details.test(w));
    const start = Math.max(0, Math.min(hit < 0 ? 0 : hit - 8, words.length - MAX_DETAIL_WORDS));
    value = words.slice(start, start + MAX_DETAIL_WORDS).join(' ');
  }
  return value === out.details.value ? out.details : fact(value, value, 'speech');
}

export function looksUnclear(text) {
  return normalize(text).split(' ').filter(Boolean).length < 3;
}

const TOPIC_ALIASES = {
  pension: /pension|pinchan|old age|widow|ಪಿಂಚಣಿ|పింఛన్|पेंशन/,
  ration: /ration|rice card|food card|రేషన్|राशन|ಪಡಿತರ|ರೇಷನ್/,
  electricity: /electric|power\s*bill|light\s*bill|current|karent|కరెంటు|కరెంట్|బిల్లు|बिजली|ಕರೆಂಟ್|ವಿದ್ಯುತ್/,
  school: /\btc\b|transfer certificate|bonafide|study certificate|school|ಶಾಲೆ|పాఠశాల|स्कूल/,
  hospital: /doctor|clinic|medicine|treatment|sick|fever|pain|దవాఖాన|डॉक्टर|ಆಸ್ಪತ್ರೆ|ವೈದ್ಯ/,
  rti: /\brti\b|right to information|information act|suchna|soochna|samachara|ఆర్టిఐ|ఆర్\s*టి\s*ఐ|ఆర్\s*టీ\s*ఐ|आर\s*टी\s*आई|ಆರ್\s*ಟಿ\s*ಐ|ಆರ್ಟಿಐ|ಮಾಹಿತಿ\s*ಹಕ್ಕು/,
  mgnrega: /nrega|job\s*card|upadhi|wages|kooli|मजदूरी|ಕೂಲಿ|ನರೇಗಾ/,
  bank: /bank|account|\batm\b|\bkyc\b|passbook|ಬ್ಯಾಂಕ್|ಖಾತೆ/,
};

function topicText(text) {
  return String(text || '')
    .normalize('NFC')
    .replace(/[‌‍]/gu, '')
    .replace(/(?<=\p{L})\.(?=\p{L})/gu, '')
    .replace(/\./gu, ' ')
    .replace(/\b([a-z])\s+(?=[a-z]\b)/giu, '$1');
}

function topicHits(form, said) {
  const count = (source) => (source ? (said.match(new RegExp(source, 'giu')) || []).length : 0);
  return count(form.hints && form.hints.topic && form.hints.topic.source) + count(TOPIC_ALIASES[form.id] && TOPIC_ALIASES[form.id].source);
}

export function guessForm(text) {
  const said = topicText(text);
  if (!said.trim()) return null;
  const scored = Object.values(LETTER_TYPES)
    .map((form) => ({ id: form.id, n: topicHits(form, said) }))
    .filter((f) => f.n > 0)
    .sort((a, b) => b.n - a.n);
  if (!scored.length || (scored[1] && scored[1].n === scored[0].n)) return null;
  return scored[0].id;
}

const stem = (w) => w.toLowerCase().normalize('NFC').slice(0, 4);

const COMMON_WORDS = new Set(['problem', 'request', 'complaint', 'correction', 'received', 'letter', 'about', 'please', 'from', 'with', 'have', 'this', 'that', 'want', 'need', 'the', 'for', 'and', 'not', 'our', 'you', 'your', 'office', 'name'].map(stem));

function formKeys(form) {
  const sources = [form.hints && form.hints.topic && form.hints.topic.source, TOPIC_ALIASES[form.id] && TOPIC_ALIASES[form.id].source].filter(Boolean);
  return [
    ...Object.values(form.title).flatMap((title) => title.split(/[\s:,.()]+/u)),
    ...sources.flatMap((source) => source.split('|')),
  ]
    .map((k) => k.replace(/\\[sb]\*?/gu, ' ').trim())
    .flatMap((k) => k.split(/\s+/u))
    .filter((k) => k.length >= 3 && !COMMON_WORDS.has(stem(k)));
}

function scoreForms(text) {
  const said = topicText(text);
  const words = said.split(/[\s,!?।]+/u).filter((w) => w.length >= 3 && !COMMON_WORDS.has(stem(w)));
  return Object.values(LETTER_TYPES)
    .map((form) => {
      const keys = formKeys(form);
      const prefixOk = (w) => w.length >= 4 || (w.length >= 3 && /[^\x00-\x7F]/u.test(w));
      const near = words.filter((w) => keys.some((k) => stem(k) === stem(w) || (prefixOk(w) && k.toLowerCase().startsWith(w.toLowerCase())))).length;
      return { id: form.id, n: topicHits(form, said) * 3 + near };
    })
    .filter((f) => f.n > 0)
    .sort((a, b) => b.n - a.n);
}

export function likelyForms(text, max = 3) {
  return scoreForms(text).slice(0, max).map((f) => f.id);
}

export function pickForm(text) {
  const exact = guessForm(text);
  if (exact) return { id: exact, choices: [] };
  const scored = scoreForms(text);
  if (scored.length && (!scored[1] || scored[0].n > scored[1].n)) return { id: scored[0].id, choices: [] };
  return { id: null, choices: scored.slice(0, 3).map((f) => f.id) };
}

export function suggestForm(text, current) {
  const said = String(text || '').normalize('NFC');
  const hits = (form) => (form && form.hints && form.hints.topic ? (said.match(new RegExp(form.hints.topic.source, 'giu')) || []).length : 0);
  if (!said.trim() || !isForm(current) || hits(LETTER_TYPES[current]) > 0) return null;
  let best = null;
  for (const form of Object.values(LETTER_TYPES)) {
    const n = hits(form);
    if (form.id !== current && n > 0 && (!best || n > best.n)) best = { id: form.id, n };
  }
  return best ? best.id : null;
}
