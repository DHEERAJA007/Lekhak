import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { loadConfig, publicStatus } from './config.js';
import { translateWithLLM, spellWithLLM, readNoticeWithLLM } from './llm.js';
import { findFacts } from './pipeline.js';
import { impact } from './impact.js';
import { LETTER_TYPES } from '../shared/letters.js';

const config = loadConfig();
const app = express();
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

app.disable('x-powered-by');
const smallJson = express.json({ limit: '64kb' });
const photoJson = express.json({ limit: '6mb' });
app.use((req, res, next) => (req.path === '/api/read' ? photoJson : smallJson)(req, res, next));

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

  const { mode, notice, facts, blocked } = await findFacts(config.llm, text, type);
  impact.blocked(blocked.length);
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

const PHOTO = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/;

app.post('/api/read', async (req, res) => {
  const { image, lang } = req.body || {};
  const photo = typeof image === 'string' && PHOTO.exec(image);
  if (!photo || !['en', 'te', 'hi'].includes(lang)) {
    return res.status(400).json({ error: 'Send a photo (JPEG, PNG or WebP) and a language: en, te or hi.' });
  }
  if (!config.llm.enabled) return res.status(503).json({ error: 'Reading needs an AI key.' });
  try {
    const reading = await readNoticeWithLLM(config.llm, { mime: photo[1], data: photo[2] }, lang);
    if (reading.readable) impact.read(lang);
    res.json(reading);
  } catch (err) {
    console.error(`AI reading failed: ${err.message}`);
    res.status(502).json({ error: 'Reading is not available right now.' });
  }
});

app.get('/api/impact', (req, res) => res.json(impact.summary()));

app.post('/api/impact/letter', (req, res) => {
  const { type, lang, facts } = req.body || {};
  if (!LETTER_TYPES[type] || !['en', 'te', 'hi'].includes(lang) || !Number.isInteger(facts) || facts < 0 || facts > 30) {
    return res.status(400).json({ error: 'Send a letter type, a language and a fact count.' });
  }
  impact.letter(type, lang, facts);
  res.json({ ok: true });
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
