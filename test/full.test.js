import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FORMS, LANGUAGES } from '../shared/forms/index.js';
import { buildLetter, letterText } from '../shared/filler.js';
import { validateLetter } from '../shared/validator.js';
import { fact } from '../shared/facts.js';

const SAMPLE = {
  name: 'Lakshmi Devi', student_name: 'Divya', village: 'Kondapur', mandal: 'Medak', district: 'Sangareddy',
  office: 'MPDO office', reference_number: '4471 2290', date: 'March 2025', amount: '2016', age: '62',
  details: 'my pension has not come for three months',
};

for (const form of FORMS) {
  for (const lang of LANGUAGES) {
    test(`${form.id} letter in ${lang} is complete and clean`, () => {
      const said = form.fields.map((f) => `${f.key} ${SAMPLE[f.key]}`).join('. ');
      const facts = Object.fromEntries(form.fields.map((f) => [f.key, fact(SAMPLE[f.key], `${f.key} ${SAMPLE[f.key]}`, 'speech')]));
      facts.letter_date = { value: '08/12/2026', source: 'system' };
      const built = buildLetter(form.id, lang, facts);
      const { letter, issues } = validateLetter(built, facts, said);
      const text = letterText(letter);

      assert.deepEqual(issues, [], 'nothing blanked');
      assert.deepEqual(letter.missing, [], 'no blanks');
      assert.doesNotMatch(text, /\{|\}|undefined|null/);
      assert.doesNotMatch(text, /(?<![\p{L}\p{M}])(\S+) \1(?=[ ।.,]|$)/u, 'no doubled word');
      assert.doesNotMatch(text, /[.।,]{2,}|\s[.,।]/u, 'no doubled or loose punctuation');
      for (const f of form.fields) assert.ok(text.includes(SAMPLE[f.key]), `${f.key} appears`);
      assert.ok(letter.lines.some((l) => l.kind === 'subject' && l.text.length > 10), 'has a subject');
    });
  }
}
