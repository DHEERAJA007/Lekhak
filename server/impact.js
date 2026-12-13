import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const FILE = process.env.IMPACT_FILE || path.join(root, 'data', 'impact.json');
export const RUPEES_PER_LETTER = 100;

const blank = () => ({ letters: 0, papersRead: 0, factsFromSpeech: 0, aiBlocked: 0, byLang: {}, byForm: {}, byDay: {}, byCentre: {}, since: new Date().toISOString() });

function load() {
  try {
    return { ...blank(), ...JSON.parse(fs.readFileSync(FILE, 'utf8')) };
  } catch {
    return blank();
  }
}

let counts = load();
let timer = null;

function persist() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    try {
      fs.mkdirSync(path.dirname(FILE), { recursive: true });
      fs.writeFileSync(FILE, JSON.stringify(counts));
    } catch (err) {
      console.error(`Could not save impact counts: ${err.message}`);
    }
  }, 1000);
}

const bump = (bag, key, by = 1) => (bag[key] = (bag[key] || 0) + by);

export const impact = {
  letter(form, lang, facts, centre = '') {
    counts.letters++;
    counts.factsFromSpeech += facts;
    bump(counts.byLang, lang);
    bump(counts.byForm, form);
    bump(counts.byDay, new Date().toISOString().slice(0, 10));
    if (centre && !['__proto__', 'constructor', 'prototype'].includes(centre)) bump(counts.byCentre, centre);
    persist();
  },
  read(lang) {
    counts.papersRead++;
    bump(counts.byLang, lang);
    persist();
  },
  blocked(n) {
    if (!n) return;
    counts.aiBlocked += n;
    persist();
  },
  summary() {
    return { ...counts, rupeesSaved: counts.letters * RUPEES_PER_LETTER, rupeesPerLetter: RUPEES_PER_LETTER };
  },
};
