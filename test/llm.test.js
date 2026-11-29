import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseFacts, buildPrompt } from '../server/llm.js';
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
