import { FORMS, LANGUAGES } from '../forms/index.js';
import { LETTER_PARTS } from '../forms/common.js';

export { LANGUAGES };

const BY_ID = Object.fromEntries(FORMS.map((f) => [f.id, f]));

const asLine = (entry) => (typeof entry === 'string' ? { text: entry, optional: false } : entry);

const ENCLOSURES = { en: 'Enclosures', te: 'జతపరచినవి', hi: 'संलग्नक', kn: 'ಲಗತ್ತುಗಳು' };
const NO_ENCLOSURES = new Set(['hospital']);

function enclosuresLine(form, lang) {
  if (NO_ENCLOSURES.has(form.id) || !form.checklist?.length) return [];
  const items = form.checklist.map((c) => c[lang]).filter((item) => !/\p{N}/u.test(item));
  if (!items.length) return [];
  return [{ id: 'enclosures', kind: 'enclosures', text: `${ENCLOSURES[lang]}: ${items.join('; ')}.` }];
}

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
    ...enclosuresLine(form, lang),
  ].map((line) => ({ optional: false, ...line }));
}
