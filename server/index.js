import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { loadConfig, publicStatus } from './config.js';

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

app.get('/healthz', (req, res) => res.send('ok'));

app.use('/shared', express.static(path.join(root, 'shared')));
app.use(express.static(path.join(root, 'public')));

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
app.get('*', (req, res) => res.sendFile(path.join(root, 'public', 'index.html')));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

app.listen(config.port, '0.0.0.0', () => {
  console.log(`Lekhak running on http://localhost:${config.port}`);
  console.log(publicStatus(config).llm.message);
});
