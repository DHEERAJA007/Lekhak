import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildLetter, rebuildForFact, letterText, placeholders } from '../shared/filler.js';
import { BLANK, fact } from '../shared/facts.js';
import { LANGUAGES, templateLines } from '../shared/templates/index.js';
import { TYPE_KEYS, fieldKeys } from '../shared/letters.js';
import { numbersIn } from '../shared/text.js';
import { pensionFacts } from './fixtures.js';

test('full facts give a letter with every value and no blanks in required lines', () => {
  const facts = pensionFacts();
  const letter = buildLetter('pension', 'en', facts);
  const text = letterText(letter);

  for (const key of ['name', 'village', 'mandal', 'district', 'office', 'reference_number', 'date', 'amount']) {
    assert.ok(text.includes(facts[key].value), `missing ${key}`);
  }
  assert.ok(!text.includes(BLANK));
  assert.deepEqual(letter.missing, []);
});

test('a missing required fact becomes a marked blank, never a guess', () => {
  const facts = { ...pensionFacts(), reference_number: null };
  const letter = buildLetter('pension', 'en', facts);
  const line = letter.lines.find((l) => l.id === 'body2');

  assert.equal(line.text, `My pension ID number is ${BLANK}.`);
  assert.deepEqual(letter.missing, ['reference_number']);
});

test('an optional line is left out when its fact is missing', () => {
  const withAmount = buildLetter('pension', 'en', pensionFacts());
  const without = buildLetter('pension', 'en', { ...pensionFacts(), amount: null });

  assert.ok(letterText(withAmount).includes('Rs. 2016'));
  assert.ok(!letterText(without).includes('Rs.'));
  assert.equal(without.lines.length, withAmount.lines.length - 1);
});

test('every filled sentence points back to the words it came from', () => {
  const facts = pensionFacts();
  const letter = buildLetter('pension', 'te', facts);
  const line = letter.lines.find((l) => l.id === 'body2');

  assert.deepEqual(line.sources, [
    { key: 'reference_number', quote: 'My pension ID is 4471 2290', source: 'speech' },
  ]);
});

test('every number in any letter comes from a fact', () => {
  const facts = pensionFacts();
  const allowed = Object.values(facts).filter(Boolean).flatMap((f) => numbersIn(f.value));
  for (const lang of LANGUAGES) {
    for (const n of numbersIn(letterText(buildLetter('pension', lang, facts)))) {
      assert.ok(allowed.includes(n), `${lang}: ${n} was invented`);
    }
  }
});

test('empty facts give a letter made only of template text and blanks', () => {
  for (const type of TYPE_KEYS) {
    for (const lang of LANGUAGES) {
      const letter = buildLetter(type, lang, {});
      for (const line of letter.lines) {
        for (const seg of line.segments) assert.notEqual(seg.type, 'fact');
      }
      assert.deepEqual(numbersIn(letterText(letter)), []);
    }
  }
});

test('changing one fact rebuilds only the sentences that use it', () => {
  const facts = pensionFacts();
  const letter = buildLetter('pension', 'en', facts);
  const updated = { ...facts, date: fact('3rd March', 'change the date to 3rd March', 'voice-fix') };
  const { letter: next, changed } = rebuildForFact(letter, updated, 'date');

  assert.deepEqual(changed, ['body3']);
  assert.ok(next.lines.find((l) => l.id === 'body3').text.includes('3rd March'));
  for (const line of next.lines.filter((l) => l.id !== 'body3')) {
    assert.equal(line, letter.lines.find((l) => l.id === line.id));
  }
});

test('filling a missing optional fact adds its sentence', () => {
  const facts = { ...pensionFacts(), amount: null };
  const letter = buildLetter('pension', 'en', facts);
  const { letter: next, changed } = rebuildForFact(letter, { ...facts, amount: fact('2016', '2016') }, 'amount');

  assert.deepEqual(changed, ['body4']);
  assert.equal(next.lines.length, letter.lines.length + 1);
});

test('all languages share the same sentence ids for each letter type', () => {
  for (const type of TYPE_KEYS) {
    const ids = (lang) => templateLines(type, lang).map((l) => `${l.id}:${l.optional}`);
    assert.deepEqual(ids('te'), ids('en'), `${type} te`);
    assert.deepEqual(ids('hi'), ids('en'), `${type} hi`);
  }
});

test('templates only use known facts and contain no numbers of their own', () => {
  for (const type of TYPE_KEYS) {
    const known = [...fieldKeys(type), 'letter_date'];
    for (const lang of LANGUAGES) {
      for (const line of templateLines(type, lang)) {
        for (const key of placeholders(line.text)) {
          assert.ok(known.includes(key), `${type}/${lang}/${line.id} uses unknown {${key}}`);
        }
        assert.deepEqual(numbersIn(line.text.replace(/\{\w+\}/g, '')), [], `${type}/${lang}/${line.id}`);
      }
    }
  }
});

test('the letter uses block, tehsil or taluk when the person said it', async () => {
  const { buildLetter, letterText } = await import('../shared/filler.js');
  const { fact } = await import('../shared/facts.js');
  const facts = { name: fact('Meena', 'naam Meena'), village: fact('Ramgarh', 'gaon Ramgarh'), mandal: fact('Ramgarh', 'ब्लॉक Ramgarh'), district: fact('Alwar', 'zila Alwar') };
  assert.match(letterText(buildLetter('pension', 'en', facts)), /Ramgarh block/);
  assert.match(letterText(buildLetter('pension', 'hi', facts)), /ब्लॉक Ramgarh/);
  assert.doesNotMatch(letterText(buildLetter('pension', 'hi', facts)), /मंडल/);
  facts.mandal = fact('Medak', 'Medak mandal');
  assert.match(letterText(buildLetter('pension', 'en', facts)), /Medak mandal/);
});

test('a reminder letter cites the first letter date only when the person gave it', async () => {
  const { validateLetter } = await import('../shared/validator.js');
  const said = 'first letter on 13/11/2026';
  for (const lang of LANGUAGES) {
    const plain = buildLetter('pension', lang, pensionFacts());
    assert.ok(!plain.lines.some((l) => l.id === 'reminder'), lang);
    const facts = { ...pensionFacts(), first_letter_date: fact('13/11/2026', said, 'answer') };
    const letter = buildLetter('pension', lang, facts);
    const line = letter.lines.find((l) => l.id === 'reminder');
    assert.ok(line && line.text.includes('13/11/2026'), lang);
    const checked = validateLetter(letter, facts, said).letter.lines.find((l) => l.id === 'reminder');
    assert.ok(checked.text.includes('13/11/2026'), lang);
  }
});