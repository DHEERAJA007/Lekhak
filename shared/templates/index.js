import { FORMS, LANGUAGES } from '../forms/index.js';
import { LETTER_PARTS } from '../forms/common.js';

export { LANGUAGES };

const BY_ID = Object.fromEntries(FORMS.map((f) => [f.id, f]));

const asLine = (entry) => (typeof entry === 'string' ? { text: entry, optional: false } : entry);

export function templateLines(type, lang) {
  const c = LETTER_PARTS[lang];
  if (!c) throw new Error(`Unknown language: ${lang}`);
  const form = BY_ID[type];
  if (!form) throw new Error(`Unknown letter type: ${type}`);
  const letter = form.letter[lang];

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
