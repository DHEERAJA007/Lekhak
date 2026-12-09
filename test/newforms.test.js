import test from 'node:test';
import assert from 'node:assert/strict';
import { extractFacts } from '../shared/extract.js';
import { groundFacts } from '../shared/validator.js';
import { buildLetter } from '../shared/filler.js';
import { parseFix } from '../shared/commands.js';

const ADDRESS = 'Kondapur village, Medak mandal, Sangareddy district.';

function facts(type, text) {
  const found = groundFacts(extractFacts(text, type), text).facts;
  return Object.fromEntries(Object.entries(found).map(([k, f]) => [k, f && f.value]));
}

function complete(type, text) {
  const found = groundFacts(extractFacts(text, type), text).facts;
  return buildLetter(type, 'en', { ...found, letter_date: { value: '06/12/2026', source: 'system' } }).missing;
}

test('hospital note: age, PHC, problem and since when', () => {
  const said = `My name is Ramulu. Age 62. ${ADDRESS} I am going to Medak PHC. Chest pain and breathing problem since March 2026.`;
  const f = facts('hospital', said);
  assert.equal(f.age, '62');
  assert.equal(f.office, 'Medak PHC');
  assert.equal(f.date, 'March 2026');
  assert.match(f.details, /Chest pain/);
  assert.deepEqual(complete('hospital', said), []);
});

test('hospital note in Telugu finds the hospital and age', () => {
  const f = facts('hospital', 'నా పేరు రాములు. నా వయసు 62. మెదక్ ప్రభుత్వ ఆసుపత్రికి వెళ్తున్నాను. రెండు వారాలుగా జ్వరం ఉంది.');
  assert.equal(f.age, '62');
  assert.equal(f.office, 'ప్రభుత్వ ఆసుపత్రి');
  assert.match(f.details, /జ్వరం/);
});

test('RTI: information wanted and a year range', () => {
  const said = `My name is Lakshmi Devi. ${ADDRESS} I want the list of people who got houses from 2023 to 2025. Letter to MPDO office.`;
  const f = facts('rti', said);
  assert.equal(f.office, 'MPDO office');
  assert.equal(f.date, '2023 to 2025');
  assert.match(f.details, /list of people/);
  assert.deepEqual(complete('rti', said), []);
});

test('MGNREGA: job card, month, wages', () => {
  const said = `Naa peru Venkatesh. ${ADDRESS} Job card number 1234 5678. I worked in August 2025 but wages not paid. 4500 rupees pending. Letter to MPDO office.`;
  const f = facts('mgnrega', said);
  assert.equal(f.reference_number, '1234 5678');
  assert.equal(f.date, 'August 2025');
  assert.equal(f.amount, '4500');
  assert.deepEqual(complete('mgnrega', said), []);
});

test('bank: branch, account number, problem', () => {
  const said = `My name is Lakshmi Devi. ${ADDRESS} My account in SBI Medak branch is blocked since October 2025. Account number 3021 4455 6677.`;
  const f = facts('bank', said);
  assert.equal(f.office, 'SBI Medak branch');
  assert.equal(f.reference_number, '3021 4455 6677');
  assert.match(f.details, /blocked/);
  assert.deepEqual(complete('bank', said), []);
});

test('a fix can name a field by its label in that form', () => {
  assert.equal(parseFix('change the account number to 1122 3344', { type: 'bank' }).key, 'reference_number');
  assert.equal(parseFix('age is 58', { type: 'hospital' }).key, 'age');
  assert.equal(parseFix('ఖాతా నంబరు 5566 మార్చండి', { type: 'bank' }).key, 'reference_number');
});

test('suggests the right form when the story is about something else', async () => {
  const { suggestForm } = await import('../shared/extract.js');
  assert.equal(suggestForm('राशन कार्ड में मेरे पति का नाम गलत लिखा है।', 'pension'), 'ration');
  assert.equal(suggestForm('నా ఖాతా బ్లాక్ అయింది, బ్యాంకు వాళ్ళు కేవైసీ అంటున్నారు', 'pension'), 'bank');
  assert.equal(suggestForm('Pension money is not credited to my bank account', 'pension'), null);
  assert.equal(suggestForm('My name is Ravi. Kondapur village.', 'pension'), null);
});
