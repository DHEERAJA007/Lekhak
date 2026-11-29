export const BLANK = '[ Fill in ]';

export const SYSTEM_KEYS = ['letter_date'];

export const SOURCES = ['speech', 'answer', 'voice-fix', 'typed', 'system'];

export function fact(value, quote, source = 'speech') {
  return {
    value: String(value).trim(),
    quote: quote == null ? null : String(quote).trim(),
    source,
  };
}

export function hasValue(f) {
  return Boolean(f && typeof f.value === 'string' && f.value.trim());
}

export function letterDateFact(date = new Date()) {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return fact(`${dd}/${mm}/${date.getFullYear()}`, null, 'system');
}

export function setFact(facts, key, value) {
  return { ...facts, [key]: value };
}
