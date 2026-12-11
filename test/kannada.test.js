import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractFacts } from '../shared/extract.js';
import { buildLetter, letterText } from '../shared/filler.js';
import { valueForLetter, tidyForLetter, scriptOf } from '../shared/translit.js';
import { parseFix, isDontKnow, valueFromAnswer } from '../shared/commands.js';
import { spokenNumbers, toAsciiDigits, supportedBy } from '../shared/text.js';
import { FORMS } from '../shared/forms/index.js';

const facts = (type, text) => Object.fromEntries(Object.entries(extractFacts(text, type)).map(([k, v]) => [k, v.value]));

test('a Kannada pension story gives every detail', () => {
  const f = facts(
    'pension',
    'ನಮಸ್ಕಾರ. ನನ್ನ ಹೆಸರು ಲಕ್ಷ್ಮಿ ದೇವಿ. ನಾನು ಕೊಂಡಾಪುರ ಗ್ರಾಮ, ಮದ್ದೂರು ತಾಲ್ಲೂಕು, ಮಂಡ್ಯ ಜಿಲ್ಲೆ. ಮಾರ್ಚ್ 2025 ರಿಂದ ನನಗೆ ಪಿಂಚಣಿ ಬಂದಿಲ್ಲ. ' +
      'ತಿಂಗಳಿಗೆ ಎರಡು ಸಾವಿರದ ಹದಿನಾರು ರೂಪಾಯಿ ಬರುತ್ತಿತ್ತು. ನನ್ನ ಪಿಂಚಣಿ ಐಡಿ ಸಂಖ್ಯೆ 4471 2290. ಈ ಪತ್ರ ತಹಶೀಲ್ದಾರ್ ಕಚೇರಿಗೆ ಬರೆಯಬೇಕು.',
  );
  assert.equal(f.name, 'ಲಕ್ಷ್ಮಿ ದೇವಿ');
  assert.equal(f.village, 'ಕೊಂಡಾಪುರ');
  assert.equal(f.mandal, 'ಮದ್ದೂರು');
  assert.equal(f.district, 'ಮಂಡ್ಯ');
  assert.equal(f.office, 'ತಹಶೀಲ್ದಾರ್ ಕಚೇರಿ');
  assert.equal(f.date, 'ಮಾರ್ಚ್ 2025');
  assert.equal(f.amount, '2016');
  assert.equal(f.reference_number, '4471 2290');
});

test('Kannada age is not taken as a duration, and inflected places are found', () => {
  const f = facts('hospital', 'ನನ್ನ ಹೆಸರು ರಮೇಶ್ ಕುಮಾರ್. ನನಗೆ 62 ವರ್ಷ ವಯಸ್ಸು. ಹೊನ್ನಳ್ಳಿ ಗ್ರಾಮದ ನಿವಾಸಿ. ಮೂರು ದಿನಗಳಿಂದ ಜ್ವರ ಮತ್ತು ಕೆಮ್ಮು ಇದೆ.');
  assert.equal(f.name, 'ರಮೇಶ್ ಕುಮಾರ್');
  assert.equal(f.age, '62');
  assert.equal(f.village, 'ಹೊನ್ನಳ್ಳಿ');
  assert.equal(f.date, '3 ದಿನಗಳಿಂದ');
});

test('Kannada numbers, digits and endings', () => {
  assert.equal(toAsciiDigits('೪೪೭೧'), '4471');
  assert.equal(spokenNumbers('ಎರಡು ಸಾವಿರದ ಹದಿನಾರು ರೂಪಾಯಿ'), '2016 ರೂಪಾಯಿ');
  assert.ok(supportedBy('ಕೊಂಡಾಪುರ', 'ಕೊಂಡಾಪುರದ ನಿವಾಸಿ'));
  assert.ok(supportedBy('ಬೆಂಗಳೂರು', 'ಬೆಂಗಳೂರಿನ ಹತ್ತಿರ'));
});

test('Kannada values are written in English, Telugu and Hindi letters', () => {
  assert.equal(scriptOf('ಮಂಡ್ಯ'), 'kn');
  assert.equal(valueForLetter('ರಮೇಶ್ ಕುಮಾರ್', 'en'), 'Ramesh Kumar');
  assert.equal(valueForLetter('ಮಂಡ್ಯ', 'en'), 'Mandya');
  assert.equal(valueForLetter('ತಹಶೀಲ್ದಾರ್ ಕಚೇರಿ', 'en'), 'Tahsildar office');
  assert.equal(valueForLetter('ತಹಶೀಲ್ದಾರ್ ಕಚೇರಿ', 'te'), 'తహసీల్దార్ కార్యాలయం');
  assert.equal(valueForLetter('ತಹಶೀಲ್ದಾರ್ ಕಚೇರಿ', 'hi'), 'तहसीलदार कार्यालय');
  assert.equal(valueForLetter('లక్ష్మి దేవి', 'kn'), 'ಲಕ್ಷ್ಮಿ ದೇವಿ');
  assert.equal(valueForLetter('MPDO office', 'kn'), 'MPDO ಕಚೇರಿ');
  assert.equal(valueForLetter(tidyForLetter('date', '3 ದಿನಗಳಿಂದ'), 'en'), '3 days');
  assert.equal(tidyForLetter('office', 'ತಹಶೀಲ್ದಾರ್ ಕಚೇರಿಗೆ'), 'ತಹಶೀಲ್ದಾರ್ ಕಚೇರಿ');
});

test('durations read well in every letter language', () => {
  assert.equal(valueForLetter(tidyForLetter('date', '3 రోజులుగా'), 'en'), '3 days');
  assert.equal(valueForLetter(tidyForLetter('date', '3 दिनों से'), 'en'), '3 days');
  const f = (v) => ({ value: v, quote: v, source: 'speech' });
  const line = (lang, d) => letterText(buildLetter('pension', lang, { date: f(d) })).split('\n').find((l) => l.includes(d));
  assert.equal(line('kn', '3 ತಿಂಗಳಿಂದ'), 'ನನಗೆ 3 ತಿಂಗಳಿಂದ ಪಿಂಚಣಿ ಬಂದಿಲ್ಲ.');
  assert.equal(line('kn', 'ಮಾರ್ಚ್ 2025'), 'ನನಗೆ ಮಾರ್ಚ್ 2025 ರಿಂದ ಪಿಂಚಣಿ ಬಂದಿಲ್ಲ.');
  assert.equal(line('te', '3 నెలలుగా'), '3 నెలలుగా నాకు పింఛను అందలేదు.');
});

test('Kannada voice fixes and answers', () => {
  const fix = parseFix('ಗ್ರಾಮವನ್ನು ಕೊಂಡಾಪುರ ಎಂದು ಬದಲಿಸಿ', { type: 'pension' });
  assert.equal(fix.key, 'village');
  assert.equal(fix.fact.value, 'ಕೊಂಡಾಪುರ');
  assert.ok(isDontKnow('ನನಗೆ ಗೊತ್ತಿಲ್ಲ'));
  assert.equal(valueFromAnswer('reference_number', 'ನಾಲ್ಕು ನಾಲ್ಕು ಏಳು ಒಂದು ಎರಡು ಎರಡು ಒಂಬತ್ತು ಸೊನ್ನೆ', 'pension').value, '4471 2290');
});

test('every form has a Kannada letter with no leftover words from other languages', () => {
  for (const form of FORMS) {
    const text = letterText(buildLetter(form.id, 'kn', {}));
    assert.ok(!/[ఀ-౿ऀ-ॿ]/u.test(text), form.id);
    assert.ok(!/\b(?:mandal|village|district)\b/i.test(text), form.id);
  }
});
