import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { loadConfig, publicStatus } from './config.js';
import { extractWithLLM, translateWithLLM, spellWithLLM } from './llm.js';
import { extractFacts } from '../shared/extract.js';
import { groundFacts } from '../shared/validator.js';
import { toAsciiDigits, spokenDigits } from '../shared/text.js';
import { LETTER_TYPES, fieldsFor } from '../shared/letters.js';

const config = loadConfig();
const app = express();
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

app.disable('x-powered-by');
app.use(express.json({ limit: '64kb' }));

app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.get('/api/status', (req, res) => {
  res.json(publicStatus(config));
});

app.post('/api/extract', async (req, res) => {
  const { text, type } = req.body || {};
  if (typeof text !== 'string' || !LETTER_TYPES[type]) {
    return res.status(400).json({ error: 'Send the text and a known letter type.' });
  }
  if (text.length > 5000) return res.status(413).json({ error: 'That is too long. Please keep it shorter.' });

  const rules = groundFacts(extractFacts(text, type), text).facts;
  let facts = rules;
  let mode = 'rules';
  let notice = null;

  if (config.llm.enabled) {
    try {
      const fromAI = groundFacts(await extractWithLLM(config.llm, text, type), text).facts;
      facts = { ...rules };
      for (const [key, f] of Object.entries(fromAI)) if (f) facts[key] = f;
      mode = 'llm';
    } catch (err) {
      console.error(`AI extraction failed: ${err.message}`);
      notice = 'The AI service did not answer. Simple mode was used instead.';
    }
  }

  for (const f of fieldsFor(type)) {
    const found = facts[f.key];
    if ((f.kind !== 'number' && f.kind !== 'amount') || !found) continue;
    if (!/[0-9౦-౯०-९]/u.test(found.value)) {
      const asDigits = toAsciiDigits(spokenDigits(found.value)).match(/\d[\d ]*\d|\d/);
      facts[f.key] = asDigits ? { ...found, value: asDigits[0] } : null;
      continue;
    }
    const digits = toAsciiDigits(found.value).replace(/\D/g, '');
    const quote = toAsciiDigits(found.quote);
    const spoken = (quote.match(/\d[\d ,-]*\d|\d/g) || []).find((m) => m.replace(/\D/g, '') === digits);
    if (spoken) {
      const at = quote.indexOf(spoken);
      facts[f.key] = { ...found, value: found.quote.slice(at, at + spoken.length).trim() };
    }
  }

  res.json({ mode, notice, facts });
});

app.post('/api/translate', async (req, res) => {
  const { text, to } = req.body || {};
  if (typeof text !== 'string' || !text.trim() || !['en', 'te', 'hi'].includes(to)) {
    return res.status(400).json({ error: 'Send the text and a language: en, te or hi.' });
  }
  if (text.length > 1000) return res.status(413).json({ error: 'That is too long. Please keep it shorter.' });
  if (!config.llm.enabled) return res.status(503).json({ error: 'API key not set.' });
  try {
    res.json({ translation: await translateWithLLM(config.llm, text, to) });
  } catch (err) {
    console.error(`AI translation failed: ${err.message}`);
    res.status(502).json({ error: 'Translation is not available right now.' });
  }
});

app.post('/api/spell', async (req, res) => {
  const { values, to } = req.body || {};
  const ok =
    values && typeof values === 'object' && ['en', 'te', 'hi'].includes(to) &&
    Object.values(values).every((v) => typeof v === 'string' && v.length <= 120);
  if (!ok || Object.keys(values).length > 10) return res.status(400).json({ error: 'Send up to 10 short values and a language.' });
  if (!config.llm.enabled) return res.status(503).json({ error: 'API key not set.' });
  try {
    res.json({ values: await spellWithLLM(config.llm, values, to) });
  } catch (err) {
    console.error(`AI spelling failed: ${err.message}`);
    res.status(502).json({ error: 'Spelling is not available right now.' });
  }
});

app.get('/healthz', (req, res) => res.send('ok'));

app.use('/shared', express.static(path.join(root, 'shared')));
app.use(express.static(path.join(root, 'public')));

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
app.get('*', (req, res) => res.sendFile(path.join(root, 'public', 'index.html')));

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Please send valid JSON.' });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'That is too long. Please keep it shorter.' });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

app.listen(config.port, '0.0.0.0', () => {
  console.log(`Lekhak running on http://localhost:${config.port}`);
  console.log(publicStatus(config).llm.message);
});
