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

const REMINDER = {
  en: 'This is a reminder. I wrote to you about this on {first_letter_date}, but I have not received a reply.',
  te: 'ఇది గుర్తు చేయడానికి రాస్తున్న లేఖ. ఈ విషయం గురించి నేను {first_letter_date} న మీకు లేఖ ఇచ్చాను, కానీ ఇంకా సమాధానం రాలేదు.',
  hi: 'यह एक स्मरण पत्र है। मैंने इस विषय में {first_letter_date} को आपको पत्र दिया था, लेकिन अभी तक कोई उत्तर नहीं मिला है।',
  kn: 'ಇದು ನೆನಪಿನ ಪತ್ರ. ಈ ವಿಷಯದ ಬಗ್ಗೆ ನಾನು {first_letter_date} ರಂದು ನಿಮಗೆ ಪತ್ರ ನೀಡಿದ್ದೆ, ಆದರೆ ಇನ್ನೂ ಉತ್ತರ ಬಂದಿಲ್ಲ.',
};
export function templateLines(type, lang, { reminder = false } = {}) {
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
    ...(reminder ? [{ id: 'reminder', kind: 'body', text: REMINDER[lang] }] : []),
    ...letter.body.map((entry, i) => ({ id: `body${i + 1}`, kind: 'body', ...asLine(entry) })),
    { id: 'closing', kind: 'closing', text: c.closing },
    { id: 'signoff', kind: 'closing', text: c.signoff },
    { id: 'signature', kind: 'signature', text: c.signature },
    ...enclosuresLine(form, lang),
  ].map((line) => ({ optional: false, ...line }));
}
