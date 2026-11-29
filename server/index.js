// Lekhak server: one Express app that serves the frontend and a small API.
// No database, no file writes: nothing the user says is stored on the server.

const path = require('path');
const express = require('express');
const { loadConfig, publicStatus } = require('./config');

const config = loadConfig();
const app = express();
const root = path.join(__dirname, '..');

app.disable('x-powered-by');
app.use(express.json({ limit: '64kb' }));

// Never cache API responses; they may contain the user's own words.
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.get('/api/status', (req, res) => {
  res.json(publicStatus(config));
});

app.get('/healthz', (req, res) => res.send('ok'));

// Code shared by the browser, the server and the tests (templates, filler, validator).
app.use('/shared', express.static(path.join(root, 'shared')));
app.use(express.static(path.join(root, 'public')));

// Unknown API routes get JSON, everything else falls back to the app shell.
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
app.get('*', (req, res) => res.sendFile(path.join(root, 'public', 'index.html')));

// Last-resort error handler: log it, show a plain message, never crash.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

app.listen(config.port, '0.0.0.0', () => {
  console.log(`Lekhak running on http://localhost:${config.port}`);
  console.log(publicStatus(config).llm.message);
});
