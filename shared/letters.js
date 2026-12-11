import { hasValue } from './facts.js';
import { FORMS } from './forms/index.js';
import { t } from './forms/common.js';

export const LETTER_TYPES = Object.assign(Object.create(null), Object.fromEntries(FORMS.map((form) => [form.id, form])));

export const isForm = (type) => typeof type === 'string' && Object.hasOwn(LETTER_TYPES, type);

export const CHECKLIST_NOTE = t(
  'General list. Please confirm with the office.',
  'ఇది సాధారణ జాబితా. దయచేసి కార్యాలయంలో నిర్ధారించుకోండి.',
  'यह एक सामान्य सूची है। कृपया कार्यालय से पुष्टि करें।',
  'ಇದು ಸಾಮಾನ್ಯ ಪಟ್ಟಿ. ದಯವಿಟ್ಟು ಕಚೇರಿಯಲ್ಲಿ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
);

export const TYPE_KEYS = Object.keys(LETTER_TYPES);

export function fieldsFor(type) {
  if (!isForm(type)) throw new Error(`Unknown letter type: ${type}`);
  return LETTER_TYPES[type].fields;
}

export function fieldKeys(type) {
  return fieldsFor(type).map((f) => f.key);
}

export function missingRequired(type, facts) {
  return fieldsFor(type)
    .filter((f) => f.required && !hasValue(facts[f.key]))
    .map((f) => f.key);
}

export function progress(type, facts) {
  const fields = fieldsFor(type);
  const found = fields.filter((f) => hasValue(facts[f.key])).length;
  return { found, total: fields.length };
}
