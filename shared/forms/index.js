import { LETTER_PARTS, SYSTEM_FACTS } from './common.js';
import pension from './pension.js';
import ration from './ration.js';
import electricity from './electricity.js';
import school from './school.js';
import hospital from './hospital.js';
import rti from './rti.js';
import mgnrega from './mgnrega.js';
import bank from './bank.js';
import { addKannada } from './kannada.js';

export const FORMS = [pension, ration, electricity, school, hospital, rti, mgnrega, bank];

FORMS.forEach(addKannada);

export const LANGUAGES = ['te', 'hi', 'kn', 'en'];

const PLACEHOLDER = /\{(\w+)\}/g;
const lineText = (entry) => (typeof entry === 'string' ? entry : entry.text);

export function formProblems(form) {
  const problems = [];
  const say = (msg) => problems.push(`${form.id || '?'}: ${msg}`);
  if (!/^[a-z][a-z0-9_]*$/.test(form.id || '')) say('id must be lowercase letters, numbers or _');
  if (!form.icon) say('icon is missing');
  const keys = new Set((form.fields || []).map((f) => f.key));
  if (!keys.size) say('fields are missing');
  if (!form.checklist?.length) say('checklist is missing');

  const texts = [form.title, ...(form.fields || []).flatMap((f) => [f.label, f.question]), ...(form.checklist || [])];
  for (const lang of LANGUAGES) {
    if (texts.some((x) => !x || typeof x[lang] !== 'string' || !x[lang].trim())) say(`a title, label, question or checklist item has no ${lang} text`);
    const letter = form.letter?.[lang];
    if (!letter?.subject || !letter.body?.length) {
      say(`letter.${lang} needs a subject and body`);
      continue;
    }
    const all = [...Object.values(LETTER_PARTS[lang]), letter.to || '', letter.subject, ...letter.body.map(lineText)].join('\n');
    for (const [, key] of all.matchAll(PLACEHOLDER)) {
      if (!keys.has(key) && !SYSTEM_FACTS.includes(key)) say(`letter.${lang} uses {${key}} but there is no such field`);
    }
  }
  return [...new Set(problems)];
}

const seen = new Set();
for (const form of FORMS) {
  if (seen.has(form.id)) throw new Error(`Two forms use the id "${form.id}"`);
  seen.add(form.id);
  const problems = formProblems(form);
  if (problems.length) throw new Error(`Form problems:\n${problems.join('\n')}`);
}
