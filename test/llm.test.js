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
