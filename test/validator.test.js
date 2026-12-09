import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkFact, groundFacts, validateLetter } from '../shared/validator.js';
import { buildLetter, letterText } from '../shared/filler.js';
import { BLANK, fact } from '../shared/facts.js';
import { TRANSCRIPT, pensionFacts } from './fixtures.js';

test('facts taken from the speech pass', () => {
  const { facts, rejected } = groundFacts(pensionFacts(), TRANSCRIPT);
  assert.deepEqual(rejected, []);
  assert.equal(facts.name.value, 'Lakshmi Devi');
});

test('a value the person never said is rejected', () => {
  const invented = fact('Ramesh Kumar', 'naa peru Lakshmi Devi');
  assert.equal(checkFact('name', invented, TRANSCRIPT).reason, 'value-not-in-quote');
});

test('a quote that is not in the speech is rejected', () => {
  const fake = fact('5000', 'my pension is 5000');
  assert.equal(checkFact('amount', fake, TRANSCRIPT).reason, 'quote-not-in-speech');
});

test('a changed number is rejected even if most digits match', () => {
  const wrong = fact('4471 2299', 'My pension ID is 4471 2290');
  assert.equal(checkFact('reference_number', wrong, TRANSCRIPT).reason, 'value-not-in-quote');
});

test('only the letter date may come from the system', () => {
  assert.ok(checkFact('letter_date', fact('29/11/2026', null, 'system'), '').ok);
  assert.equal(checkFact('name', fact('Officer', null, 'system'), '').reason, 'system-not-allowed');
});

test('Telugu and Devanagari digits match plain digits', () => {
  assert.ok(checkFact('amount', fact('2016', '౨౦౧౬ రూపాయలు'), '౨౦౧౬ రూపాయలు').ok);
  assert.ok(checkFact('amount', fact('2016', '२०१६ रुपये'), 'मुझे २०१६ रुपये मिलते थे').ok);
});

test('rejected facts become blanks in the letter', () => {
  const raw = { ...pensionFacts(), name: fact('Ramesh Kumar', 'naa peru Lakshmi Devi') };
  const { facts, rejected } = groundFacts(raw, TRANSCRIPT);
  const text = letterText(buildLetter('pension', 'en', facts));

  assert.equal(rejected[0].key, 'name');
  assert.ok(!text.includes('Ramesh'));
  assert.ok(text.includes(`From: ${BLANK},`));
});

test('validator blanks a fact that was changed after the letter was built', () => {
  const facts = pensionFacts();
  const letter = buildLetter('pension', 'en', facts);
  const tampered = { ...facts, amount: fact('9999', 'Monthly 9999 rupees') };
  const { letter: checked, issues } = validateLetter(letter, tampered, TRANSCRIPT);

  assert.ok(!letterText(checked).includes('2016'));
  assert.ok(!letterText(checked).includes('9999'));
  assert.ok(issues.some((i) => i.key === 'amount'));
});

test('validator blanks any number that is not backed by a fact', () => {
  const facts = pensionFacts();
  const letter = buildLetter('pension', 'en', facts);
  letter.lines[6].segments.push({ type: 'text', text: ' I am 72 years old.' });
  const { letter: checked, issues } = validateLetter(letter, facts, TRANSCRIPT);

  assert.ok(!letterText(checked).includes('72'));
  assert.ok(letterText(checked).includes(`I am ${BLANK} years old.`));
  assert.equal(issues[0].reason, 'number-not-in-facts');
});

test('a clean letter passes the validator unchanged', () => {
  const facts = pensionFacts();
  const letter = buildLetter('pension', 'hi', facts);
  const { letter: checked, issues } = validateLetter(letter, facts, TRANSCRIPT);

  assert.deepEqual(issues, []);
  assert.equal(letterText(checked), letterText(letter));
});

test('attack: cut, reordered or partial values are refused', async () => {
  const { checkFact } = await import('../shared/validator.js');
  const { fact } = await import('../shared/facts.js');
  const said = 'My name is Ravi Kumar. Pension 2016 rupees. ID 4471 2290. Since March 2025. నా ఆఫీసు ఎంపీడీఓ కార్యాలయానికి';
  const ok = (key, value, quote) => checkFact(key, fact(value, quote, 'speech'), said).ok;
  assert.equal(ok('amount', '16', 'Pension 2016 rupees'), false);
  assert.equal(ok('amount', '201', 'Pension 2016 rupees'), false);
  assert.equal(ok('reference_number', '4471', 'ID 4471 2290'), false);
  assert.equal(ok('reference_number', '2290 4471', 'ID 4471 2290'), false);
  assert.equal(ok('date', 'March 202', 'Since March 2025'), false);
  assert.equal(ok('name', 'Ra', 'My name is Ravi Kumar'), false);
  assert.equal(ok('name', 'Kumar Ravi', 'My name is Ravi Kumar'), false);
});

test('attack: honest values in other spellings still pass', async () => {
  const { checkFact } = await import('../shared/validator.js');
  const { fact } = await import('../shared/facts.js');
  const said = 'My name is Ravi Kumar. Pension 2016 rupees. ID 4471 2290. Since March 2025. ఎంపీడీఓ కార్యాలయానికి లేఖ. 15/01/2026';
  const ok = (key, value, quote) => checkFact(key, fact(value, quote, 'speech'), said).ok;
  assert.equal(ok('amount', '2016', 'Pension 2016 rupees'), true);
  assert.equal(ok('reference_number', '4471 2290', 'ID 4471 2290'), true);
  assert.equal(ok('reference_number', '44712290', 'ID 4471 2290'), true);
  assert.equal(ok('date', 'March 2025', 'Since March 2025'), true);
  assert.equal(ok('date', '15/01/2026', '15/01/2026'), true);
  assert.equal(ok('name', 'Ravi Kumar', 'My name is Ravi Kumar'), true);
  assert.equal(ok('office', 'ఎంపీడీఓ కార్యాలయం', 'ఎంపీడీఓ కార్యాలయానికి'), true);
});
