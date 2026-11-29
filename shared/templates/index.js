import en from './en.js';
import te from './te.js';
import hi from './hi.js';

const BY_LANG = { en, te, hi };

export const LANGUAGES = ['te', 'hi', 'en'];

const asLine = (entry) => (typeof entry === 'string' ? { text: entry, optional: false } : entry);

export function templateLines(type, lang) {
  const pack = BY_LANG[lang];
  if (!pack) throw new Error(`Unknown language: ${lang}`);
  const letter = pack.types[type];
  if (!letter) throw new Error(`Unknown letter type: ${type}`);
  const c = pack.common;

  return [
    { id: 'from', kind: 'from', text: c.from },
    { id: 'address', kind: 'from', text: c.address },
    { id: 'to', kind: 'to', text: letter.to || c.to },
    { id: 'date', kind: 'date', text: c.date },
    { id: 'subject', kind: 'subject', text: letter.subject },
    { id: 'salutation', kind: 'salutation', text: c.salutation },
    ...letter.body.map((entry, i) => ({ id: `body${i + 1}`, kind: 'body', ...asLine(entry) })),
    { id: 'closing', kind: 'closing', text: c.closing },
    { id: 'signoff', kind: 'closing', text: c.signoff },
    { id: 'signature', kind: 'signature', text: c.signature },
  ].map((line) => ({ optional: false, ...line }));
}
