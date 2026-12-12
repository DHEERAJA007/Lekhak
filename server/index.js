import { loadConfig, publicStatus } from './config.js';
import { createApp } from './app.js';

process.on('unhandledRejection', (err) => console.error('Unhandled error:', err));
process.on('uncaughtException', (err) => {
  console.error('Uncaught error:', err);
  process.exit(1);
});

const config = loadConfig();

createApp(config).listen(config.port, '0.0.0.0', () => {
  console.log(`Lekhak running on http://localhost:${config.port}`);
  console.log(publicStatus(config).llm.message);
});

const keepAwake = (process.env.KEEP_AWAKE_URL || '').trim().replace(/\/+$/, '');
if (/^https:\/\//.test(keepAwake)) {
  setInterval(() => fetch(`${keepAwake}/healthz`).catch(() => {}), 10 * 60 * 1000).unref();
  console.log('Keeping the public link awake.');
}
