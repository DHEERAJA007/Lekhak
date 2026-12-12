import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractFacts, tidyDetails } from '../shared/extract.js';

const values = (type, text) => Object.fromEntries(Object.entries(extractFacts(text, type)).map(([k, v]) => [k, v.value]));

test('"my name is wrong" is never taken as a name', () => {
  assert.equal(values('ration', 'My name is wrong on my ration card, it says Laxmi instead of Lakshmi').name, undefined);
  assert.equal(values('ration', 'నా రేషన్ కార్డులో నా పేరు తప్పుగా ఉంది, లక్ష్మి బదులు లక్ష్మ అని ఉంది').name, undefined);
  assert.equal(values('ration', 'मेरा नाम गलत लिखा है राशन कार्ड में').name, undefined);
  assert.equal(values('ration', 'My name is wrong on my ration card. My name is Lakshmi Devi.').name, 'Lakshmi Devi');
});

test('the problem in my own words drops the introduction and leftover particles', () => {
  assert.equal(values('electricity', 'mera naam Sunita hai, Rampur gaon se, bijli ka bill bahut zyada aaya hai 4500 rupaye').details, 'bijli ka bill bahut zyada aaya hai 4500 rupaye');
  const f = { name: { value: 'गीता', quote: 'मेरा नाम गीता', source: 'speech' }, details: { value: 'मेरा नाम गीता है, मेरा खाता दो हफ्ते से बंद है', quote: 'x', source: 'speech' } };
  assert.equal(tidyDetails('bank', f).details.value, 'मेरा खाता दो हफ्ते से बंद है');
});
