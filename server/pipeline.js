import { extractWithLLM } from './llm.js';
import { extractFacts, stripFillers, tidyDetails } from '../shared/extract.js';
import { groundFacts } from '../shared/validator.js';
import { toAsciiDigits, spokenDigits, spokenNumbers, normalize, DURATION_WORDS, MONTH_WORDS } from '../shared/text.js';
import { fieldsFor } from '../shared/letters.js';
import { tidyForLetter } from '../shared/translit.js';

function tidyNumbers(facts, type) {
  for (const f of fieldsFor(type)) {
    const found = facts[f.key];
    if ((f.kind !== 'number' && f.kind !== 'amount') || !found) continue;
    if (!/[0-9౦-౯०-९]/u.test(found.value)) {
      const asDigits = toAsciiDigits(spokenDigits(spokenNumbers(found.value))).match(/\d[\d ]*\d|\d/);
      facts[f.key] = asDigits ? { ...found, value: asDigits[0] } : null;
      continue;
    }
    const digits = toAsciiDigits(found.value).replace(/\D/g, '');
    const quote = toAsciiDigits(found.quote);
    const spoken = (quote.match(/\d[\d ,-]*\d|\d/g) || []).find((m) => m.replace(/\D/g, '') === digits);
    if (spoken) {
      const at = quote.indexOf(spoken);
      facts[f.key] = { ...found, value: found.quote.slice(at, at + spoken.length).trim() };
    }
  }
  return facts;
}

function keepDateUnit(f) {
  const value = String(f.value).trim();
  if (!/^\d{1,2}$/.test(toAsciiDigits(value))) return f;
  const words = spokenNumbers(f.quote).split(/\s+/u);
  const at = words.findIndex((w) => toAsciiDigits(w) === toAsciiDigits(value));
  const next = at >= 0 && words[at + 1] ? words[at + 1].normalize('NFC').replace(/[.,!?।]+$/u, '') : '';
  const known = DURATION_WORDS.has(next) || DURATION_WORDS.has(next.toLowerCase()) || MONTH_WORDS.has(next.toLowerCase());
  return known ? { ...f, value: `${value} ${next}` } : f;
}

const by = (f, who) => (f ? { ...f, by: who } : f);

export async function findFacts(llm, text, type) {
  const rules = Object.fromEntries(Object.entries(groundFacts(extractFacts(text, type), text).facts).map(([k, f]) => [k, by(f, 'rules')]));
  let facts = { ...rules };
  let mode = 'rules';
  let notice = null;
  let blocked = [];

  const rulesFoundAll = fieldsFor(type).every((f) => rules[f.key] && rules[f.key].value);
  if (llm.enabled && !rulesFoundAll) {
    try {
      const checked = groundFacts(await extractWithLLM(llm, text, type), text);
      blocked = checked.rejected;
      for (const [key, f] of Object.entries(checked.facts)) {
        if (!f) continue;
        const mine = rules[key];
        const fuller = mine && normalize(mine.value).length > normalize(f.value).length && normalize(mine.value).includes(normalize(f.value));
        const same = mine && normalize(mine.value) === normalize(f.value);
        if (same) facts[key] = by(mine, 'both');
        else if (!fuller && !(mine && mine.proxy)) facts[key] = by(f, 'ai');
      }
      mode = 'llm';
    } catch (err) {
      console.error(`AI extraction failed: ${err.message}`);
      notice = 'The AI service did not answer. Simple mode was used instead.';
      facts = { ...rules };
    }
  }

  if (facts.date) facts.date = keepDateUnit({ ...facts.date, value: spokenNumbers(facts.date.value) });
  facts = tidyDetails(type, facts);
  for (const key of ['office', 'date']) {
    if (facts[key]) facts[key] = { ...facts[key], value: tidyForLetter(key, facts[key].value) };
  }
  for (const key of ['name', 'student_name']) {
    const value = facts[key] && stripFillers(facts[key].value);
    if (value) facts[key] = { ...facts[key], value };
  }
  return { mode, notice, facts: tidyNumbers(facts, type), blocked };
}
