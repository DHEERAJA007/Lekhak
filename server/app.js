import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import compression from 'compression';
import { publicStatus } from './config.js';
import { translateWithLLM, formalWithLLM, spellWithLLM, readNoticeWithLLM, readIdWithLLM } from './llm.js';
import { findFacts } from './pipeline.js';
import { impact } from './impact.js';
import { limits } from './limits.js';
import { isForm, fieldsFor } from '../shared/letters.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const LANGS = ['en', 'te', 'hi', 'kn'];
const PHOTO = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/;
const BUSY = { error: 'Too many requests. Please wait a minute and try again.' };

const safe = (handler) => (req, res, next) => Promise.resolve(handler(req, res)).catch(next);

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const SECURITY_HEADERS = {
  'Content-Security-Policy': CSP,
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'microphone=(self), camera=(self), geolocation=(), payment=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
};

export function createApp(config) {
  const app = express();
  app.disable('x-powered-by');
  if (config.trustProxy) app.set('trust proxy', 1);
  app.use(compression());
  app.use((req, res, next) => {
    res.set(SECURITY_HEADERS);
    next();
  });

  const smallJson = express.json({ limit: '64kb' });
  const photoJson = express.json({ limit: '6mb' });
  app.use((req, res, next) => (req.path === '/api/read' || req.path === '/api/read-id' ? photoJson : smallJson)(req, res, next));

  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  app.get('/api/status', (req, res) => {
    res.json(publicStatus(config));
  });

  app.post('/api/extract', safe(async (req, res) => {
    const { text, type } = req.body || {};
    if (typeof text !== 'string' || !isForm(type)) {
      return res.status(400).json({ error: 'Send the text and a known letter type.' });
    }
    if (text.length > 5000) return res.status(413).json({ error: 'That is too long. Please keep it shorter.' });
    const llm = limits.text(req.ip) ? config.llm : { ...config.llm, enabled: false };
    const { mode, notice, facts, blocked } = await findFacts(llm, text, type);
    impact.blocked(blocked.length);
    res.json({ mode, notice, facts, blocked: blocked.map((b) => ({ key: b.key, value: String(b.fact.value).slice(0, 80) })) });
  }));

  app.post('/api/translate', safe(async (req, res) => {
    const { text, to } = req.body || {};
    if (typeof text !== 'string' || !text.trim() || !LANGS.includes(to)) {
      return res.status(400).json({ error: 'Send the text and a language: en, te or hi.' });
    }
    if (text.length > 1000) return res.status(413).json({ error: 'That is too long. Please keep it shorter.' });
    if (!config.llm.enabled) return res.status(503).json({ error: 'API key not set.' });
    if (!limits.text(req.ip)) return res.status(429).json(BUSY);
    try {
      res.json({ translation: await translateWithLLM(config.llm, text, to) });
    } catch (err) {
      console.error(`AI translation failed: ${err.message}`);
      res.status(502).json({ error: 'Translation is not available right now.' });
    }
  }));

  app.post('/api/formal', safe(async (req, res) => {
    const { text, lang } = req.body || {};
    if (typeof text !== 'string' || !text.trim() || !LANGS.includes(lang)) {
      return res.status(400).json({ error: 'Send the text and a language: en, te, hi or kn.' });
    }
    if (text.length > 1000) return res.status(413).json({ error: 'That is too long. Please keep it shorter.' });
    if (!config.llm.enabled) return res.status(503).json({ error: 'API key not set.' });
    if (!limits.text(req.ip)) return res.status(429).json(BUSY);
    try {
      res.json({ formal: await formalWithLLM(config.llm, text, lang) });
    } catch (err) {
      console.error(`AI formal wording failed: ${err.message}`);
      res.status(502).json({ error: 'Formal wording is not available right now.' });
    }
  }));
  app.post('/api/spell', safe(async (req, res) => {
    const { values, to } = req.body || {};
    const ok =
      values && typeof values === 'object' && !Array.isArray(values) && LANGS.includes(to) &&
      Object.values(values).every((v) => typeof v === 'string' && v.length <= 120);
    if (!ok || Object.keys(values).length > 10) return res.status(400).json({ error: 'Send up to 10 short values and a language.' });
    if (!config.llm.enabled) return res.status(503).json({ error: 'API key not set.' });
    if (!limits.text(req.ip)) return res.status(429).json(BUSY);
    try {
      res.json({ values: await spellWithLLM(config.llm, values, to) });
    } catch (err) {
      console.error(`AI spelling failed: ${err.message}`);
      res.status(502).json({ error: 'Spelling is not available right now.' });
    }
  }));

  app.post('/api/read', safe(async (req, res) => {
    const { image, lang } = req.body || {};
    const photo = typeof image === 'string' && PHOTO.exec(image);
    if (!photo || !LANGS.includes(lang)) {
      return res.status(400).json({ error: 'Send a photo (JPEG, PNG or WebP) and a language: en, te or hi.' });
    }
    if (!config.llm.enabled) return res.status(503).json({ error: 'Reading needs an AI key.' });
    if (!limits.photo(req.ip)) return res.status(429).json(BUSY);
    try {
      const reading = await readNoticeWithLLM(config.llm, { mime: photo[1], data: photo[2] }, lang);
      if (reading.readable) impact.read(lang);
      res.json(reading);
    } catch (err) {
      console.error(`AI reading failed: ${err.message}`);
      res.status(502).json({ error: 'Reading is not available right now.' });
    }
  }));

  app.post('/api/read-id', safe(async (req, res) => {
    const { image, type, key } = req.body || {};
    const photo = typeof image === 'string' && PHOTO.exec(image);
    const field = isForm(type) && fieldsFor(type).find((f) => f.key === key && f.kind === 'number');
    if (!photo || !field) return res.status(400).json({ error: 'Send a photo, a letter type and a number field.' });
    if (!config.llm.enabled) return res.status(503).json({ error: 'Reading needs an AI key.' });
    if (!limits.photo(req.ip)) return res.status(429).json(BUSY);
    try {
      res.json(await readIdWithLLM(config.llm, { mime: photo[1], data: photo[2] }, field.label.en));
    } catch (err) {
      console.error(`AI ID reading failed: ${err.message}`);
      res.status(502).json({ error: 'Reading is not available right now.' });
    }
  }));

  app.get('/api/impact', (req, res) => res.json(impact.summary()));

  app.post('/api/impact/letter', (req, res) => {
    const { type, lang, facts, centre } = req.body || {};
    if (!isForm(type) || !LANGS.includes(lang) || !Number.isInteger(facts) || facts < 0 || facts > 30) {
      return res.status(400).json({ error: 'Send a letter type, a language and a fact count.' });
    }
    if (limits.letters(req.ip)) impact.letter(type, lang, facts, typeof centre === "string" ? centre.trim().slice(0, 60) : "");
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
    if (res.headersSent) return next(err);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  });

  return app;
}
