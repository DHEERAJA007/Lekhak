import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const page = path.join(root, 'public', 'index.html');
const IMPORT = /^\s*import\s+(?:[^'"]*?from\s+)?['"]([^'"]+)['"]/gm;

const fileFor = (url) => path.join(root, url.startsWith('/shared/') ? '' : 'public', url);

function walk(url, seen) {
  if (seen.has(url)) return;
  seen.add(url);
  const source = fs.readFileSync(fileFor(url), 'utf8');
  for (const [, spec] of source.matchAll(IMPORT)) {
    walk(spec.startsWith('/') ? spec : path.posix.join(path.posix.dirname(url), spec), seen);
  }
}

const seen = new Set();
walk('/js/app.js', seen);
const links = [...seen].filter((u) => u !== '/js/app.js').sort().map((u) => `<link rel="modulepreload" href="${u}">`);
const block = `<!-- preload:start -->\n${links.join('\n')}\n<!-- preload:end -->`;

let html = fs.readFileSync(page, 'utf8');
const marker = /<!-- preload:start -->[\s\S]*?<!-- preload:end -->/;
html = marker.test(html) ? html.replace(marker, block) : html.replace('</head>', `${block}\n</head>`);
fs.writeFileSync(page, html);
console.log(`Preloading ${links.length} modules`);
