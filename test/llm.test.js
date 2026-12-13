import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseFacts, buildPrompt, checkTranslation, acceptSpelling } from '../server/llm.js';
import { loadConfig, publicStatus } from '../server/config.js';
import { groundFacts } from '../shared/validator.js';

test('AI replies are read as facts, ignoring unknown keys', () => {
  const raw = 'Here: {"facts": {"name": {"value": "Lakshmi Devi", "quote": "naa peru Lakshmi Devi"}, "village": null, "salary": {"value": "1", "quote": "1"}}}';
  const facts = parseFacts(raw, 'pension');
  assert.deepEqual(Object.keys(facts), ['name']);
  assert.equal(facts.name.source, 'speech');
});

test('an AI value that was never said is thrown out', () => {
  const said = 'naa peru Lakshmi Devi';
  const facts = parseFacts('{"facts": {"name": {"value": "Lakshmi Kumari", "quote": "naa peru Lakshmi Devi"}}}', 'pension');
  assert.equal(groundFacts(facts, said).facts.name, null);
});

test('a translation must keep every number exactly', () => {
  const said = 'March 2025 నుండి నాకు 2016 రూపాయలు రావడం లేదు';
  assert.ok(checkTranslation(said, 'I have not received 2016 rupees since March 2025'));
  assert.ok(!checkTranslation(said, 'I have not received 2061 rupees since March 2025'));
  assert.ok(!checkTranslation(said, 'I have not received my pension since March 2025'));
  assert.ok(!checkTranslation(said, ''));
  assert.ok(checkTranslation('పదవ తరగతి సర్టిఫికేట్', '10th class certificate'));
  assert.ok(!checkTranslation('పదవ తరగతి సర్టిఫికేట్', 'certificate for 2016 rupees'));
});

test('formal wording must keep every number and not grow much', async () => {
  const { checkFormal } = await import('../server/llm.js');
  const said = 'The problem in my own words: "bro pension not coming since 3 months, pls do something"';
  assert.ok(checkFormal(said, 'My pension has not been credited for the last 3 months. Kindly take action.'));
  assert.ok(!checkFormal(said, 'My pension has not been credited for the last 4 months.'));
  assert.ok(!checkFormal(said, 'My pension has not been credited for the last three months.'));
  assert.ok(!checkFormal(said, `My pension of Rs. 2016 has not been credited for 3 months. ${'x'.repeat(200)}`));
});
test('AI spellings pass only if they sound the same and keep numbers', () => {
  assert.ok(acceptSpelling('నెల్లూరు', 'Nellore', 'en'));
  assert.ok(acceptSpelling('ఎంపీడీవో ఆఫీసు', 'MPDO office', 'en'));
  assert.ok(acceptSpelling('లక్ష్మి దేవి', 'लक्ष्मी देवी', 'hi'));
  assert.ok(!acceptSpelling('లక్ష్మి దేవి', 'Ramesh Kumar', 'en'));
  assert.ok(!acceptSpelling('వార్డు 12', 'Ward 21', 'en'));
  assert.ok(!acceptSpelling('నెల్లూరు', '', 'en'));
});

test('a reply that is not JSON is an error, not a guess', () => {
  assert.throws(() => parseFacts('Sorry, I cannot help.', 'pension'));
});

test('the prompt lists the facts for the chosen letter', () => {
  const prompt = buildPrompt('hello', 'school');
  assert.ok(prompt.includes('student_name'));
  assert.ok(prompt.includes('"""\nhello\n"""'));
});

test('no key means simple mode with a clear message', () => {
  const status = publicStatus(loadConfig({}));
  assert.equal(status.llm.enabled, false);
  assert.match(status.llm.message, /API key not set/);
  const placeholder = loadConfig({ LLM_PROVIDER: 'claude', ANTHROPIC_API_KEY: 'your-anthropic-key-here' });
  assert.equal(placeholder.llm.enabled, false);
});

test('reading: numbers in the explanation must be on the paper', async () => {
  const { checkReading } = await import('../server/llm.js');
  const ok = checkReading({ text: 'Pay Rs. 1,500 before 15/01/2026', summary: 'Pay 1,500 rupees by 15/01/2026.', action: null, from: null });
  assert.deepEqual(ok.unchecked, []);
  const bad = checkReading({ text: 'Pay Rs. 1,500 before 15/01/2026', summary: 'Pay 1,800 rupees by 15/01/2026.', action: null, from: null });
  assert.deepEqual(bad.unchecked, ['1800']);
});

test('photo ID: the number must be printed on the card', async () => {
  const { checkIdNumber } = await import('../server/llm.js');
  assert.deepEqual(checkIdNumber({ text: 'PENSION ID 4471 2290 Name Lakshmi', number: '4471 2290' }), { found: true, number: '4471 2290' });
  assert.deepEqual(checkIdNumber({ text: 'PENSION ID 4471 2290', number: '4471 2299' }), { found: false, number: null });
  assert.deepEqual(checkIdNumber({ text: 'no number here', number: null }), { found: false, number: null });
});

test('limits: a device is stopped after the limit and allowed again later', async () => {
  const { makeLimiter } = await import('../server/limits.js');
  const allowed = makeLimiter({ limit: 30, windowMs: 60 * 60 * 1000 });
  const now = Date.now();
  let ok = 0;
  for (let i = 0; i < 40; i++) if (allowed('test-device', now)) ok++;
  assert.equal(ok, 30);
  assert.equal(allowed('other-device', now), true);
  assert.equal(allowed('test-device', now + 61 * 60 * 1000), true);
});

test('gemini switches to the backup key when the first key is out of quota', async () => {
  const { translateWithLLM } = await import('../server/llm.js');
  const llm = loadConfig({ LLM_PROVIDER: 'gemini', GEMINI_API_KEY: 'main', GEMINI_API_KEY_BACKUP: 'spare' }).llm;
  const used = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    const key = init.headers['x-goog-api-key'];
    used.push(key);
    if (key === 'main') return new Response('{}', { status: 429 });
    const text = JSON.stringify({ translation: 'My pension has not come' });
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] }), { status: 200 });
  };
  try {
    assert.equal(await translateWithLLM(llm, 'naa pension raaledu', 'en'), 'My pension has not come');
    assert.deepEqual([...new Set(used)], ['main', 'spare']);
  } finally {
    globalThis.fetch = realFetch;
  }
  assert.equal(loadConfig({ LLM_PROVIDER: 'gemini', GEMINI_API_KEY_BACKUP: 'spare' }).llm.enabled, true);
});
test('status says whether the AI key is on a paid plan', () => {
  assert.equal(publicStatus(loadConfig({ LLM_PROVIDER: 'gemini', GEMINI_API_KEY: 'k' })).llm.paid, false);
  assert.equal(publicStatus(loadConfig({ LLM_PROVIDER: 'gemini', GEMINI_API_KEY: 'k', LLM_PAID: '1' })).llm.paid, true);
  assert.equal(publicStatus(loadConfig({ LLM_PROVIDER: 'gemini', LLM_PAID: '1' })).llm.paid, false);
});
