import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { STORIES as TUNING } from './stories.js';
import { HOLDOUT } from './holdout.js';
import { HARD } from './hard.js';
import { FRESH } from './fresh.js';
import { loadConfig } from '../server/config.js';
import { findFacts } from '../server/pipeline.js';
import { fieldsFor } from '../shared/letters.js';
import { buildLetter } from '../shared/filler.js';
import { validateLetter } from '../shared/validator.js';
import { tidyForLetter } from '../shared/translit.js';
import { normalize, toAsciiDigits } from '../shared/text.js';

const useAI = process.argv.includes('--ai');
const verbose = process.argv.includes('--verbose');
const set = process.argv.includes('--fresh') ? 'fresh' : process.argv.includes('--hard') ? 'hard' : process.argv.includes('--holdout') ? 'holdout' : 'tuning';
const STORIES = { tuning: TUNING, holdout: HOLDOUT, hard: HARD, fresh: FRESH }[set];
const SET_NAMES = { tuning: 'tuning set', holdout: 'new stories, never tuned on', hard: 'hard cases (used to find the 9 Dec fixes)', fresh: 'fresh natural speech, written before the 9 Dec fixes' };
const llm = loadConfig().llm;
if (useAI && !llm.enabled) {
  console.error('No AI key found. Run with: node --env-file=.env bench/run.js --ai');
  process.exit(1);
}
const settings = useAI ? llm : { ...llm, enabled: false };

const digits = (v) => toAsciiDigits(v).replace(/\D/g, '');
const same = (key, a, b) => normalize(tidyForLetter(key, a)) === normalize(tidyForLetter(key, b));

function judge(field, found, expected) {
  const said = expected !== undefined && expected !== null && expected !== false;
  if (!said) return found ? 'extra' : 'empty';
  if (!found) return 'missed';
  if (field.key === 'details') return 'correct';
  if (field.kind === 'number' || field.kind === 'amount') return digits(found) === digits(expected) ? 'correct' : 'wrong';
  const options = Array.isArray(expected) ? expected : [expected];
  return options.some((o) => same(field.key, found, o)) ? 'correct' : 'wrong';
}

const blank = () => ({ correct: 0, missed: 0, wrong: 0, extra: 0, empty: 0 });
const add = (a, b) => Object.keys(a).forEach((k) => (a[k] += b[k]));
const total = blank();
const byForm = {};
const byLang = {};
const byField = {};
const problems = [];
let blockedByValidator = 0;
let inventedInLetters = 0;
let aiFallbacks = 0;

for (const story of STORIES) {
  if (useAI) await new Promise((r) => setTimeout(r, 4000));
  const { facts, blocked, mode } = await findFacts(settings, story.text, story.form);
  if (useAI && mode !== 'llm') aiFallbacks++;
  blockedByValidator += blocked.length;

  const withDate = { ...facts, letter_date: { value: '06/12/2026', source: 'system' } };
  const letter = buildLetter(story.form, story.lang, withDate);
  inventedInLetters += validateLetter(letter, withDate, story.text).issues.length;

  const score = blank();
  for (const field of fieldsFor(story.form)) {
    const found = facts[field.key] ? facts[field.key].value : null;
    const result = judge(field, found, story.expect[field.key]);
    score[result]++;
    byField[field.key] ??= blank();
    byField[field.key][result]++;
    if (result !== 'correct' && result !== 'empty') {
      problems.push(`${story.id.padEnd(14)} ${field.key.padEnd(17)} ${result.padEnd(7)} found: ${found ?? '-'}   expected: ${[].concat(story.expect[field.key] ?? '-')[0]}`);
    }
  }
  add(total, score);
  add((byForm[story.form] ??= blank()), score);
  add((byLang[story.lang] ??= blank()), score);
}

const pct = (s) => {
  const expected = s.correct + s.missed + s.wrong;
  return expected ? Math.round((s.correct / expected) * 1000) / 10 : 0;
};
const row = (name, s) => `${name.padEnd(18)} ${String(pct(s)).padStart(5)}%   found ${String(s.correct).padStart(3)} / ${s.correct + s.missed + s.wrong}   missed ${String(s.missed).padStart(3)}   wrong ${String(s.wrong).padStart(2)}   extra ${s.extra}`;

console.log(`\nLekhak benchmark (${SET_NAMES[set]}): ${STORIES.length} stories, mode: ${useAI ? `AI (${llm.provider} ${llm.model}) + rules` : 'rules only (no AI)'}\n`);
console.log(row('ALL', total));
console.log('\nBy language');
for (const [k, s] of Object.entries(byLang)) console.log(row(k, s));
console.log('\nBy form');
for (const [k, s] of Object.entries(byForm)) console.log(row(k, s));
console.log('\nBy field');
for (const [k, s] of Object.entries(byField)) console.log(row(k, s));
console.log(`\nFacts in letters that were not said:  ${inventedInLetters}`);
if (useAI) {
  console.log(`AI facts blocked by the validator:   ${blockedByValidator}`);
  console.log(`Stories where AI did not answer:     ${aiFallbacks}`);
}
if (verbose) console.log(`\nNot correct:\n${problems.join('\n')}`);

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), `results-${set}-${useAI ? 'ai' : 'rules'}.json`);
fs.writeFileSync(
  out,
  JSON.stringify(
    { date: new Date().toISOString(), stories: STORIES.length, mode: useAI ? `${llm.provider}/${llm.model}` : 'rules', total: { ...total, percent: pct(total) }, byLang, byForm, byField, inventedInLetters, blockedByValidator, aiFallbacks, problems },
    null,
    2,
  ),
);

const dir = path.dirname(out);
const summary = {};
for (const file of fs.readdirSync(dir).filter((f) => /^results-(tuning|holdout|hard|fresh)-(ai|rules)\.json$/.test(f))) {
  const [, s, m] = /^results-(\w+)-(\w+)\.json$/.exec(file);
  const r = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
  summary[`${s}-${m}`] = { stories: r.stories, percent: r.total.percent, invented: r.inventedInLetters, blocked: r.blockedByValidator, date: r.date };
}
fs.writeFileSync(path.join(dir, '..', 'public', 'benchmark.json'), JSON.stringify(summary, null, 2));
