import { test } from 'node:test';
import assert from 'node:assert/strict';
import { valueForLetter, scriptOf, teluguToDevanagari, devanagariToTelugu, soundsSame, tidyForLetter } from '../shared/translit.js';

test('Telugu names and places are written in English letters', () => {
  assert.equal(valueForLetter('లక్ష్మి దేవి', 'en'), 'Lakshmi Devi');
  assert.equal(valueForLetter('కొండాపూర్', 'en'), 'Kondapur');
  assert.equal(valueForLetter('మెదక్', 'en'), 'Medak');
  assert.equal(valueForLetter('సంగారెడ్డి', 'en'), 'Sangareddy');
  assert.equal(valueForLetter('జయశంకర్ భూపాలపల్లి', 'en'), 'Jayashankar Bhupalpally');
});

test('Hindi names and places drop the silent a', () => {
  assert.equal(valueForLetter('सुनीता देवी', 'en'), 'Sunita Devi');
  assert.equal(valueForLetter('रामपुर', 'en'), 'Rampur');
  assert.equal(valueForLetter('आगरा', 'en'), 'Agra');
  assert.equal(valueForLetter('बिचपुरी', 'en'), 'Bichpuri');
});

test('office words and months use a fixed word list', () => {
  assert.equal(valueForLetter('ఎంపీడీవో ఆఫీసు', 'en'), 'MPDO office');
  assert.equal(valueForLetter('बीडीओ कार्यालय', 'en'), 'BDO office');
  assert.equal(valueForLetter('3 మార్చి', 'en'), '3 March');
  assert.equal(valueForLetter('मार्च 2025', 'en'), 'March 2025');
});

test('Telugu and Hindi digits become 0-9 in English letters', () => {
  assert.equal(valueForLetter('౪౪౭౧ ౨౨౯౦', 'en'), '4471 2290');
});

test('English office words become Telugu or Hindi; names wait for spelling', () => {
  assert.equal(valueForLetter('MPDO office', 'en'), 'MPDO office');
  assert.equal(valueForLetter('MPDO office', 'te'), 'ఎంపీడీఓ కార్యాలయం');
  assert.equal(valueForLetter('March 2025', 'hi'), 'मार्च 2025');
  assert.equal(valueForLetter('Ravi', 'hi'), 'Ravi');
  assert.equal(valueForLetter('MPDO office కి', 'en'), 'MPDO office');
});

test('Telugu and Hindi scripts convert into each other', () => {
  assert.equal(scriptOf(teluguToDevanagari('లక్ష్మి')), 'hi');
  assert.equal(valueForLetter('లక్ష్మి దేవి', 'hi'), 'लक्ष्मि देवि');
  assert.equal(valueForLetter('మెదక్', 'hi'), 'मेदक्');
  assert.equal(valueForLetter('కొండాపూర్', 'hi'), 'कोंडापूर्');
  assert.equal(scriptOf(devanagariToTelugu('सुनीता')), 'te');
  assert.equal(valueForLetter('सुनीता', 'te'), 'సునీతా');
});

test('AI spellings are accepted only when they sound the same', () => {
  assert.ok(soundsSame('నెల్లూరు', 'Nellore'));
  assert.ok(soundsSame('సంగారెడ్డి', 'Sangareddy'));
  assert.ok(soundsSame('లక్ష్మి దేవి', 'Lakshmi Devi'));
  assert.ok(soundsSame('కొండాపూర్', 'Kondapur'));
  assert.ok(soundsSame('सुनीता देवी', 'Sunita Devi'));
  assert.ok(!soundsSame('లక్ష్మి దేవి', 'Ramesh Kumar'));
  assert.ok(!soundsSame('నెల్లూరు', 'Guntur'));
  assert.ok(!soundsSame('కొండాపూర్', 'Hyderabad'));
});

test('office names lose "to" endings, amounts keep only the number', () => {
  assert.equal(tidyForLetter('office', 'తహసీల్దార్ కార్యాలయానికి'), 'తహసీల్దార్ కార్యాలయం');
  assert.equal(tidyForLetter('office', 'ఏఈ ఆఫీసుకి'), 'ఏఈ ఆఫీసు');
  assert.equal(tidyForLetter('office', 'MPDO office కి'), 'MPDO office');
  assert.equal(tidyForLetter('office', 'तहसीलदार कार्यालय को'), 'तहसीलदार कार्यालय');
  assert.equal(tidyForLetter('amount', '8500 రూపాయలు'), '8500');
  assert.equal(tidyForLetter('reference_number', 'నంబరు 1122 3344'), '1122 3344');
  assert.equal(tidyForLetter('name', 'రమేష్'), 'రమేష్');
});

test('Telugu office and school words use real Hindi words', () => {
  assert.equal(valueForLetter('ప్రభుత్వ ఉన్నత పాఠశాల', 'hi'), 'सरकारी उच्च विद्यालय');
  assert.equal(valueForLetter('ఏఈ ఆఫీసు', 'hi'), 'एई कार्यालय');
  assert.equal(valueForLetter('హర్ష', 'hi'), 'हर्षा');
  assert.equal(valueForLetter('सरकारी विद्यालय', 'te'), 'ప్రభుత్వ పాఠశాల');
});

test('a value already in the letter language is unchanged', () => {
  assert.equal(valueForLetter('లక్ష్మి దేవి', 'te'), 'లక్ష్మి దేవి');
  assert.equal(valueForLetter('सुनीता देवी', 'hi'), 'सुनीता देवी');
});
