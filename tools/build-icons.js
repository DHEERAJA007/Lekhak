import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FORMS } from '../shared/forms/index.js';

const UI_ICONS = [
  'add_circle', 'arrow_back', 'arrow_forward', 'bar_chart',
  'check_circle', 'description', 'error', 'folder_open', 'graphic_eq', 'help', 'home',
  'hourglass_top', 'keyboard', 'language', 'lock', 'mic', 'photo_camera', 'play_circle', 'print', 'progress_activity', 'refresh',
  'share', 'speed', 'stop_circle', 'subtitles', 'touch_app', 'translate', 'volume_up',
  'delete', 'history', 'mail', 'notifications',
];
const ICONS = [...new Set([...UI_ICONS, ...FORMS.map((f) => f.icon)])].sort();

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const iconDir = path.join(root, 'node_modules', '@material-symbols', 'svg-400', 'outlined');
const page = path.join(root, 'public', 'index.html');

const symbols = ICONS.map((name) => {
  const svg = fs.readFileSync(path.join(iconDir, `${name}.svg`), 'utf8');
  const inner = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  return `<symbol id="i-${name}" viewBox="0 -960 960 960">${inner}</symbol>`;
});

const sprite = `<!-- icons:start -->\n<svg xmlns="http://www.w3.org/2000/svg" hidden>${symbols.join('')}</svg>\n<!-- icons:end -->`;
const html = fs.readFileSync(page, 'utf8');
const marker = /<!-- icons:start -->[\s\S]*?<!-- icons:end -->/;
if (!marker.test(html)) throw new Error('icons:start / icons:end markers not found in public/index.html');
fs.writeFileSync(page, html.replace(marker, sprite));
console.log(`Inlined ${ICONS.length} icons into public/index.html`);
