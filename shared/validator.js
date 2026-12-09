import { hasValue, SYSTEM_KEYS } from './facts.js';
import { normalize, supportedBy, NUMBER_PATTERN } from './text.js';
import { finishLine } from './filler.js';

export function checkFact(key, f, transcript) {
  if (!hasValue(f)) return { ok: false, reason: 'missing' };
  if (f.source === 'system') {
    return SYSTEM_KEYS.includes(key) ? { ok: true } : { ok: false, reason: 'system-not-allowed' };
  }
  if (!f.quote) return { ok: false, reason: 'no-quote' };
  if (!normalize(transcript).includes(normalize(f.quote))) {
    return { ok: false, reason: 'quote-not-in-speech' };
  }
  if (!supportedBy(f.value, f.quote, { wholeId: key === 'reference_number' })) return { ok: false, reason: 'value-not-in-quote' };
  return { ok: true };
}

export function groundFacts(facts, transcript) {
  const clean = {};
  const rejected = [];
  for (const [key, f] of Object.entries(facts)) {
    if (f == null) {
      clean[key] = null;
      continue;
    }
    const result = checkFact(key, f, transcript);
    if (result.ok) {
      clean[key] = f;
    } else {
      clean[key] = null;
      rejected.push({ key, reason: result.reason, fact: f });
    }
  }
  return { facts: clean, rejected };
}

function splitNumbers(text) {
  const parts = [];
  let last = 0;
  for (const m of text.matchAll(NUMBER_PATTERN)) {
    if (m.index > last) parts.push({ type: 'text', text: text.slice(last, m.index) });
    parts.push({ type: 'blank', key: null, removed: m[0] });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ type: 'text', text: text.slice(last) });
  return parts;
}

export function validateLetter(letter, facts, transcript) {
  const issues = [];

  const lines = letter.lines.map((line) => {
    const segments = line.segments.flatMap((seg) => {
      if (seg.type === 'fact') {
        const f = facts[seg.key];
        const result = checkFact(seg.key, f, transcript);
        if (result.ok && f.value === seg.value) return [seg];
        issues.push({ line: line.id, key: seg.key, value: seg.value, reason: result.ok ? 'value-changed' : result.reason });
        return [{ type: 'blank', key: seg.key }];
      }
      if (seg.type === 'text') {
        const parts = splitNumbers(seg.text);
        parts
          .filter((p) => p.type === 'blank')
          .forEach((p) => issues.push({ line: line.id, key: null, value: p.removed, reason: 'number-not-in-facts' }));
        return parts;
      }
      return [seg];
    });

    const { segments: _old, keys: _k, text: _t, missing: _m, sources: _s, ...base } = line;
    return finishLine(base, segments, facts);
  });

  const missing = [...new Set(lines.flatMap((l) => l.missing).filter(Boolean))];
  return { letter: { ...letter, lines, missing }, issues };
}
