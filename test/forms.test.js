import test from 'node:test';
import assert from 'node:assert/strict';
import { FORMS, formProblems } from '../shared/forms/index.js';
import { t, field, ADDRESS_FIELDS } from '../shared/forms/common.js';

const sample = () => ({
  id: 'sample',
  icon: 'description',
  title: t('Sample', 'నమూనా', 'नमूना', 'ಮಾದರಿ'),
  fields: [...ADDRESS_FIELDS, field('office', true, { question: t('Office?', 'కార్యాలయం?', 'कार्यालय?', 'ಕಚೇರಿ?') })],
  checklist: [t('Aadhaar', 'ఆధార్', 'आधार', 'ಆಧಾರ್')],
  letter: Object.fromEntries(['en', 'te', 'hi', 'kn'].map((l) => [l, { subject: 'S', body: ['{name} {village}'] }])),
});

test('every form is complete in all languages', () => {
  for (const form of FORMS) assert.deepEqual(formProblems(form), [], form.id);
});

test('form ids are unique', () => {
  assert.equal(new Set(FORMS.map((f) => f.id)).size, FORMS.length);
});

test('a well-formed new form passes the check', () => {
  assert.deepEqual(formProblems(sample()), []);
});

test('the check catches a placeholder with no field', () => {
  const form = sample();
  form.letter.te.body.push('{bank_name}');
  assert.match(formProblems(form).join('\n'), /letter\.te uses \{bank_name\}/);
});

test('the check catches missing translations and letters', () => {
  const form = sample();
  form.title = { en: 'Only English' };
  delete form.letter.hi;
  const problems = formProblems(form).join('\n');
  assert.match(problems, /no te text/);
  assert.match(problems, /letter\.hi needs a subject and body/);
});
