import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractFacts, looksUnclear } from '../shared/extract.js';
import { groundFacts } from '../shared/validator.js';
import { missingRequired } from '../shared/letters.js';
import { DEMO_STORIES } from '../shared/demo.js';

const values = (facts) => Object.fromEntries(Object.entries(facts).map(([k, f]) => [k, f.value]));

test('demo stories give every pension detail except the pension ID', () => {
  for (const [lang, story] of Object.entries(DEMO_STORIES)) {
    const { facts, rejected } = groundFacts(extractFacts(story, 'pension'), story);
    assert.deepEqual(rejected, [], lang);
    assert.deepEqual(missingRequired('pension', facts), ['reference_number'], lang);
  }
});

test('English and Telugu-English demo finds the right values', () => {
  assert.deepEqual(values(extractFacts(DEMO_STORIES.en, 'pension')), {
    name: 'Lakshmi Devi',
    village: 'Kondapur',
    mandal: 'Medak',
    district: 'Sangareddy',
    office: 'MPDO office',
    date: 'March 2025',
    amount: '2016',
    details: 'March 2025 nundi naaku pension raavatledu',
  });
});

test('Telugu and Hindi script stories are read in their own script', () => {
  const te = values(extractFacts(DEMO_STORIES.te, 'pension'));
  assert.equal(te.name, 'లక్ష్మి దేవి');
  assert.equal(te.village, 'కొండాపూర్');
  const hi = values(extractFacts(DEMO_STORIES.hi, 'pension'));
  assert.equal(hi.name, 'सुनीता देवी');
  assert.equal(hi.office, 'बीडीओ कार्यालय');
});

test('every fact keeps the exact words it came from', () => {
  const story = DEMO_STORIES.en;
  for (const f of Object.values(extractFacts(story, 'pension'))) {
    assert.ok(story.includes(f.quote), f.quote);
    assert.ok(f.quote.includes(f.value), f.value);
  }
});

test('years and rupee amounts are not taken as ID numbers', () => {
  const facts = extractFacts('Since March 2025 I get 2016 rupees.', 'pension');
  assert.equal(facts.reference_number, undefined);
  assert.equal(facts.amount.value, '2016');
});

test('an ID number is found, including Telugu digits', () => {
  assert.equal(extractFacts('my pension id is 4471 2290', 'pension').reference_number.value, '4471 2290');
  assert.equal(extractFacts('నా ఐడి ౪౪౭౧ ౨౨౯౦', 'pension').reference_number.value, '౪౪౭౧ ౨౨౯౦');
});

test('speech without punctuation still splits name from village', () => {
  const f = values(extractFacts('my name is ravi kumar from peddapur village medak mandal', 'ration'));
  assert.equal(f.name, 'ravi kumar');
  assert.equal(f.village, 'peddapur');
  assert.equal(f.mandal, 'medak');
});

test('a village named before ఊరు is the village, not the next word', () => {
  const f = values(extractFacts('మాది కొండాపూర్ ఊరు మెదక్ మండలం', 'pension'));
  assert.equal(f.village, 'కొండాపూర్');
  assert.equal(f.mandal, 'మెదక్');
});

test('the problem is the words around it, not the whole unpunctuated speech', () => {
  const said =
    'నా పేరు లక్ష్మి దేవి మాది కొండాపూర్ ఊరు మెదక్ మండలం సంగారెడ్డి జిల్లా March 2025 నుండి పింఛను రావడం లేదు MPDO office కి';
  const problem = extractFacts(said, 'pension').details.value;
  assert.ok(problem.includes('రావడం లేదు'));
  assert.ok(!problem.includes('లక్ష్మి'));
  assert.ok(said.includes(problem));
});

test('school letters find the student and the school', () => {
  const f = values(
    extractFacts('My name is Anil. My son name is Kiran, he studied in Government High School until 2022. I need his transfer certificate.', 'school'),
  );
  assert.equal(f.name, 'Anil');
  assert.equal(f.student_name, 'Kiran');
  assert.equal(f.office, 'Government High School');
  assert.equal(f.date, '2022');
  assert.equal(f.details, 'I need his transfer certificate');
});

test('nothing is found in empty or unrelated speech', () => {
  assert.deepEqual(extractFacts('', 'pension'), {});
  assert.deepEqual(extractFacts('hello hello', 'pension'), {});
  assert.ok(looksUnclear('hello'));
  assert.ok(!looksUnclear('my name is Lakshmi Devi'));
});

test('the problem sentence drops the name and places and stays short', () => {
  const said = 'naa peru ravi maadi kondapur village medak mandal pension raavatledu march nundi';
  assert.equal(extractFacts(said, 'pension').details.value, 'pension raavatledu march nundi');
  const long = 'pension not coming ' + 'and we have no money for food and medicines and my son works in the city and we cannot go to the office every day because it is far';
  assert.ok(extractFacts(long, 'pension').details.value.split(' ').length <= 25);
});

test('a corrected ID and a denied place are not used', () => {
  assert.equal(extractFacts('My pension ID is 4471 2290, sorry no, it is 4471 2299.', 'pension').reference_number.value, '4471 2299');
  assert.equal(extractFacts('నా పింఛను ఐడి 1122 3344, కాదు, 1122 3355.', 'pension').reference_number.value, '1122 3355');
  assert.equal(extractFacts('Naa peru Ravi. Medak mandal kaadu, Siddipet mandal.', 'pension').mandal.value, 'Siddipet');
  assert.equal(extractFacts('मेरा नाम रवि है। ब्लॉक सादाबाद नहीं, ब्लॉक हाथरस।', 'pension').mandal.value, 'हाथरस');
});

test('natural speech: fillers, run-on names, two offices, speaking for someone, day in words', () => {
  const f = (t, k, type = 'pension') => extractFacts(t, type)[k]?.value;
  assert.equal(f('నా పేరు అంటే సావిత్రి అండి. మాది ఆలేరు గ్రామం.', 'name'), 'సావిత్రి');
  assert.equal(f('जी देखिए, मेरा नाम जी सुनीता यादव है।', 'name'), 'सुनीता यादव');
  assert.equal(f('my name is ravi kumar kondapur village medak mandal', 'name'), 'ravi kumar');
  assert.equal(f('मेरा नाम शिव कुमार गाँव रसूलपुर ब्लॉक मलिहाबाद ज़िला लखनऊ', 'village'), 'रसूलपुर');
  assert.equal(f('मेरा नाम शिव कुमार गाँव रसूलपुर ब्लॉक मलिहाबाद ज़िला लखनऊ', 'mandal'), 'मलिहाबाद');
  assert.equal(f('Kodangal village, Kodangal mandal.', 'mandal'), 'Kodangal');
  assert.equal(f('I went to the Collector office but they sent me to the MPDO office. Please write to the MPDO office.', 'office'), 'MPDO office');
  assert.equal(f('मैं तहसील कार्यालय गया था। यह पत्र बिजली कार्यालय के लिए है।', 'office', 'electricity'), 'बिजली कार्यालय');
  assert.equal(f('I am Kiran, calling for my father Ramaiah. His pension stopped.', 'name'), 'Ramaiah');
  assert.equal(f('मेरा नाम मोहन है, मैं अपनी माँ कमला देवी के लिए बोल रहा हूँ।', 'name', 'hospital'), 'कमला देवी');
  assert.equal(f('నా పేరు వెంకటేష్. మా అమ్మాయి పేరు స్వప్న.', 'name', 'school'), 'వెంకటేష్');
  assert.equal(f('పదిహేను మార్చి 2025 నుండి పింఛను రావడం లేదు', 'date'), '15 మార్చి 2025');
  assert.equal(f('बीस अगस्त 2025 से पेंशन नहीं मिली', 'date'), '20 अगस्त 2025');
});

test('quotes keep the exact words said; durations and spoken IDs', () => {
  const f = (t, k, type = 'pension') => extractFacts(t, type)[k];
  const id = f('నా పింఛను ఐడి నాలుగు నాలుగు ఏడు ఒకటి రెండు రెండు తొమ్మిది సున్నా', 'reference_number');
  assert.equal(id.value, '4471 2290');
  assert.match(id.quote, /నాలుగు నాలుగు ఏడు/);
  const date = f('పది జూలై 2025 నుండి నాకు పింఛను రావడం లేదు', 'date');
  assert.equal(date.value, '10 జూలై 2025');
  assert.equal(date.quote, 'పది జూలై 2025');
  assert.equal(f('పది జూలై 2025 నుండి నాకు పింఛను రావడం లేదు', 'details').value, 'పది జూలై 2025 నుండి నాకు పింఛను రావడం లేదు');
  assert.equal(f('నా పేరు రాములు. మూడు రోజులుగా జ్వరం.', 'date', 'hospital').quote, 'మూడు రోజులుగా');
  assert.equal(f('मेरा नाम गुड्डी है। दस दिन से बुखार है।', 'date', 'hospital').value, '10 दिन से');
  assert.equal(f('Pension stopped 3 months ago', 'date'), undefined);
  assert.equal(f('This is Rukmini speaking, from Tandur.', 'name').value, 'Rukmini');
});
