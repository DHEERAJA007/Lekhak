import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseFix, valueFromAnswer, isDontKnow } from '../shared/commands.js';
import { checkFact } from '../shared/validator.js';

const fix = (text, targetKey) => {
  const r = parseFix(text, { type: 'pension', targetKey });
  return r && [r.key, r.fact.value];
};

test('English commands change the named detail', () => {
  assert.deepEqual(fix('change the date to 3rd March'), ['date', '3rd March']);
  assert.deepEqual(fix('Change my name to Lakshmi Devamma'), ['name', 'Lakshmi Devamma']);
  assert.deepEqual(fix('set the pension ID to 4471 2290'), ['reference_number', '4471 2290']);
  assert.deepEqual(fix('the village is Kondapur'), ['village', 'Kondapur']);
});

test('Telugu, Telugu-English and Hindi commands work', () => {
  assert.deepEqual(fix('తేదీ 3 మార్చి గా మార్చండి'), ['date', '3 మార్చి']);
  assert.deepEqual(fix('తేదీని మార్చి 3 కి మార్చు'), ['date', 'మార్చి 3']);
  assert.deepEqual(fix('date ni 3rd March ga marchandi'), ['date', '3rd March']);
  assert.deepEqual(fix('तारीख को 3 मार्च कर दो'), ['date', '3 मार्च']);
  assert.deepEqual(fix('नाम सुनीता कुमारी कर दीजिए'), ['name', 'सुनीता कुमारी']);
});

test('after tapping a detail, the plain words become its value', () => {
  assert.deepEqual(fix('3rd March', 'date'), ['date', '3rd March']);
});

test('a number or date detail only accepts numbers or dates', () => {
  assert.equal(fix('hello there', 'reference_number'), null);
  assert.equal(fix('I do not know', 'date'), null);
  assert.deepEqual(fix('it is 4471 2290', 'reference_number'), ['reference_number', '4471 2290']);
  assert.equal(valueFromAnswer('reference_number', "I don't know", 'pension'), null);
});

test('"I don\'t know" in any language is a skip, never a value', () => {
  for (const said of ['నాకు తెలియదు', 'తెలీదు', 'గుర్తు లేదు', 'मुझे नहीं पता', 'पता नहीं', "I don't know", 'naaku teliyadu']) {
    assert.ok(isDontKnow(said), said);
    assert.equal(valueFromAnswer('details', said, 'ration'), null, said);
  }
  assert.ok(!isDontKnow('my name is wrong in the card'));
});

test('numbers spoken as words become digits, in Hindi, Telugu and English', () => {
  const said = 'मेरा पेंशन आईडी नंबर एक दो तीन';
  const f = valueFromAnswer('reference_number', said, 'pension');
  assert.equal(f.value, '1 2 3');
  assert.ok(checkFact('reference_number', f, said).ok);
  assert.equal(valueFromAnswer('reference_number', 'ఒకటి రెండు మూడు నాలుగు', 'pension').value, '1234');
  assert.ok(checkFact('reference_number', valueFromAnswer('reference_number', 'ఒకటి రెండు మూడు నాలుగు', 'pension'), 'ఒకటి రెండు మూడు నాలుగు').ok);
  assert.equal(valueFromAnswer('amount', 'రెండు వేల పదహారు రూపాయలు', 'pension').value, '2016');
  assert.equal(valueFromAnswer('amount', 'पंद्रह सौ रुपये', 'pension').value, '1500');
  assert.equal(valueFromAnswer('reference_number', 'one two three', 'pension').value, '1 2 3');
  assert.equal(valueFromAnswer('reference_number', 'मेरा पेंशन आईडी नंबर 1 2 3', 'pension').value, '1 2 3');
  assert.equal(valueFromAnswer('reference_number', '4471 2290', 'pension').value, '4471 2290');
  assert.deepEqual(fix('change the pension ID to four five six', undefined), ['reference_number', '4 5 6']);
});

test('unclear or unknown commands change nothing', () => {
  assert.equal(fix('hello there'), null);
  assert.equal(fix('change the colour to blue'), null);
  assert.equal(fix(''), null);
});

test('the fixed value is backed by the spoken words', () => {
  const said = 'change the date to 3rd March';
  const r = parseFix(said, { type: 'pension' });
  assert.ok(checkFact('date', r.fact, said).ok);
});

test('answers keep only the detail, not the whole sentence', () => {
  assert.equal(valueFromAnswer('reference_number', 'My pension ID is 4471 2290', 'pension').value, '4471 2290');
  assert.equal(valueFromAnswer('name', 'my name is Lakshmi Devi', 'pension').value, 'Lakshmi Devi');
  assert.equal(valueFromAnswer('village', 'Kondapur', 'pension').value, 'Kondapur');
  assert.equal(valueFromAnswer('reference_number', '', 'pension'), null);
});
