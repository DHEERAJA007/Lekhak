import { templateLines } from './templates/index.js';
import { BLANK, hasValue } from './facts.js';

const PLACEHOLDER = /\{(\w+)\}/g;

const unique = (items) => [...new Set(items)];

export function placeholders(text) {
  return [...text.matchAll(PLACEHOLDER)].map((m) => m[1]);
}

export function segmentText(segment) {
  if (segment.type === 'fact') return segment.value;
  if (segment.type === 'blank') return BLANK;
  return segment.text;
}

export function finishLine(base, segments, facts) {
  const keys = unique(segments.filter((s) => s.key).map((s) => s.key));
  return {
    ...base,
    segments,
    keys,
    text: segments.map(segmentText).join(''),
    missing: unique(segments.filter((s) => s.type === 'blank').map((s) => s.key)),
    sources: keys
      .filter((k) => facts[k] && facts[k].quote)
      .map((k) => ({ key: k, quote: facts[k].quote, source: facts[k].source })),
  };
}

export function fillLine(line, facts) {
  const segments = [];
  let last = 0;
  for (const m of line.text.matchAll(PLACEHOLDER)) {
    if (m.index > last) segments.push({ type: 'text', text: line.text.slice(last, m.index) });
    const key = m[1];
    const f = facts[key];
    segments.push(hasValue(f) ? { type: 'fact', key, value: f.value } : { type: 'blank', key });
    last = m.index + m[0].length;
  }
  if (last < line.text.length) segments.push({ type: 'text', text: line.text.slice(last) });

  const base = { id: line.id, kind: line.kind, optional: line.optional, template: line.text };
  return finishLine(base, segments, facts);
}

const UNITS = [
  { said: /block|ब्लॉक|బ్లాక్|ಬ್ಲಾಕ್/iu, en: 'block', te: 'బ్లాక్', hi: 'ब्लॉक', kn: 'ತಾಲ್ಲೂಕು' },
  { said: /tehsil|tahsil|तहसील|తహసీల్/iu, en: 'tehsil', te: 'తహసీల్', hi: 'तहसील', kn: 'ತಾಲ್ಲೂಕು' },
  { said: /taluka?|taluku|तालुका|తాలూకా|ತಾಲ್ಲೂಕು|ತಾಲೂಕು|ತಾಲ್ಲೂಕಿನ|ತಾಲೂಕಿನ/iu, en: 'taluk', te: 'తాలూకా', hi: 'तालुका', kn: 'ತಾಲ್ಲೂಕು' },
];
const MANDAL_WORD = { en: /(?<!\{)\bmandal\b(?!\})/g, te: /మండలం/gu, hi: /मंडल/gu, kn: /ತಾಲ್ಲೂಕು/gu };

export function unitFor(facts) {
  const quote = facts.mandal && facts.mandal.quote;
  return (quote && UNITS.find((u) => u.said.test(quote))) || null;
}

const DURATION = /^(?:\d+|a|an|one)\s+(?:days?|weeks?|months?|years?)$/i;
const SINCE_WORD = { te: [/(?:గా|నుండి|నుంచి)$/u, '{date} నుండి'], kn: [/(?:ಇಂದ|ಿಂದ)$/u, '{date} ರಿಂದ'] };

export function buildLetter(type, lang, facts) {
  const unit = unitFor(facts);
  const forDuration = lang === 'en' && hasValue(facts.date) && DURATION.test(String(facts.date.value).trim());
  const sinceSaid = SINCE_WORD[lang] && hasValue(facts.date) && SINCE_WORD[lang][0].test(String(facts.date.value).trim());
  const lines = templateLines(type, lang, { reminder: hasValue(facts.first_letter_date) })
    .filter((tl) => !tl.optional || placeholders(tl.text).every((k) => hasValue(facts[k])))
    .map((tl) => (unit ? { ...tl, text: tl.text.replace(MANDAL_WORD[lang], unit[lang]) } : tl))
    .map((tl) => (forDuration ? { ...tl, text: tl.text.replace('since {date}', 'for the last {date}') } : tl))
    .map((tl) => (sinceSaid ? { ...tl, text: tl.text.replace(SINCE_WORD[lang][1], '{date}') } : tl))
    .map((tl) => fillLine(tl, facts));

  return { type, lang, lines, missing: unique(lines.flatMap((l) => l.missing)) };
}

export function rebuildForFact(letter, facts, key) {
  const fresh = buildLetter(letter.type, letter.lang, facts);
  const oldById = new Map(letter.lines.map((l) => [l.id, l]));
  const changed = [];

  const lines = fresh.lines.map((line) => {
    const old = oldById.get(line.id);
    if (old && old.text === line.text && !line.keys.includes(key)) return old;
    changed.push(line.id);
    return line;
  });

  return { letter: { ...fresh, lines }, changed };
}

export function letterText(letter) {
  return letter.lines.map((l) => l.text).join('\n');
}
