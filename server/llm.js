import { LETTER_TYPES, fieldsFor } from '../shared/letters.js';
import { fact } from '../shared/facts.js';
import { numbersIn } from '../shared/text.js';
import { soundsSame, valueForLetter } from '../shared/translit.js';

const TIMEOUT_MS = 20000;

const SYSTEM = `You find facts in what a person said, for a letter to a government office in India.
Reply with JSON only, no other text.
Rules:
- Use only what the person actually said. Never guess, translate, correct, complete or add anything.
- "quote" must be copied exactly, character for character, from the text.
- "value" must be copied from inside that quote, in the same script and spelling.
- If a fact was not said, set it to null.
Format: {"facts": {"<key>": {"value": "...", "quote": "..."} or null}}`;

export function buildPrompt(text, type) {
  const fields = fieldsFor(type)
    .map((f) => `- ${f.key}: ${f.label.en} (${f.question.en})`)
    .join('\n');
  return `Letter type: ${LETTER_TYPES[type].title.en}\nFacts to find:\n${fields}\n\nWhat the person said:\n"""\n${text}\n"""`;
}

async function post(url, headers, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`AI provider answered ${res.status}`);
  return res.json();
}

const PROVIDERS = {
  async claude({ apiKey, model }, user, system = SYSTEM) {
    const data = await post(
      'https://api.anthropic.com/v1/messages',
      { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
      { model, max_tokens: 1024, system, messages: [{ role: 'user', content: user }] },
    );
    return data.content.filter((c) => c.type === 'text').map((c) => c.text).join('');
  },
  async openai({ apiKey, model }, user, system = SYSTEM) {
    const data = await post(
      'https://api.openai.com/v1/chat/completions',
      { authorization: `Bearer ${apiKey}` },
      {
        model,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      },
    );
    return data.choices[0].message.content;
  },
  async gemini({ apiKey, model }, user, system = SYSTEM) {
    const data = await post(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      { 'x-goog-api-key': apiKey },
      {
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: user }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0 },
      },
    );
    return data.candidates[0].content.parts.map((p) => p.text).join('');
  },
};

export function parseFacts(raw, type) {
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start < 0 || end < start) throw new Error('AI reply was not JSON');
  const parsed = JSON.parse(raw.slice(start, end + 1));
  const found = parsed.facts || {};
  const out = {};
  for (const { key } of fieldsFor(type)) {
    const f = found[key];
    if (f && typeof f.value === 'string' && typeof f.quote === 'string' && f.value.trim()) {
      out[key] = fact(f.value, f.quote, 'speech');
    }
  }
  return out;
}

export async function extractWithLLM(llm, text, type) {
  const call = PROVIDERS[llm.provider];
  if (!call) throw new Error(`Unknown provider ${llm.provider}`);
  return parseFacts(await call(llm, buildPrompt(text, type)), type);
}

const LANGUAGE_NAMES = { en: 'English', te: 'Telugu', hi: 'Hindi' };

const TRANSLATE_SYSTEM = `You translate a short sentence a person said, for a formal letter to a government office in India.
Reply with JSON only: {"translation": "..."}
Rules:
- Translate the meaning faithfully. Do not add, explain, soften or complete anything.
- Keep every name, place, number, date and amount exactly as said.
- If a part cannot be translated, keep it as it is.`;

export function checkTranslation(source, translation) {
  const want = numbersIn(source).sort().join(',');
  const got = numbersIn(translation).sort().join(',');
  return Boolean(translation && translation.trim()) && want === got;
}

export async function translateWithLLM(llm, text, to) {
  const call = PROVIDERS[llm.provider];
  if (!call) throw new Error(`Unknown provider ${llm.provider}`);
  const raw = await call(llm, `Translate into ${LANGUAGE_NAMES[to]}:\n"""\n${text}\n"""`, TRANSLATE_SYSTEM);
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start < 0 || end < start) throw new Error('AI reply was not JSON');
  const translation = String(JSON.parse(raw.slice(start, end + 1)).translation || '').trim();
  if (!checkTranslation(text, translation)) throw new Error('Translation changed the numbers');
  return translation;
}

const SPELL_SYSTEM = `You write names of people, villages, mandals, districts and offices from India in another script, for a formal letter.
Reply with JSON only: {"values": {"<key>": "..."}}
Rules:
- Use the standard spelling used on government records (for example నెల్లూరు is "Nellore" in English, సంగారెడ్డి is "Sangareddy").
- Only change the script and spelling. Never replace a name with a different one.
- Words like office, కార్యాలయం, ఆఫీసు, कार्यालय become the word for office in the target language. Keep acronyms like MPDO, BDO.
- Keep every number exactly.`;

export function acceptSpelling(original, candidate, to) {
  if (typeof candidate !== 'string' || !candidate.trim()) return false;
  if (numbersIn(original).join(',') !== numbersIn(candidate).join(',')) return false;
  return soundsSame(original, candidate) || soundsSame(valueForLetter(original, to), candidate);
}

export async function spellWithLLM(llm, values, to) {
  const call = PROVIDERS[llm.provider];
  if (!call) throw new Error(`Unknown provider ${llm.provider}`);
  const raw = await call(llm, `Target language: ${LANGUAGE_NAMES[to]}\nValues:\n${JSON.stringify(values)}`, SPELL_SYSTEM);
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start < 0 || end < start) throw new Error('AI reply was not JSON');
  const found = JSON.parse(raw.slice(start, end + 1)).values || {};
  const out = {};
  for (const [key, original] of Object.entries(values)) {
    const candidate = String(found[key] || '').trim();
    if (acceptSpelling(original, candidate, to)) out[key] = candidate;
  }
  return out;
}
