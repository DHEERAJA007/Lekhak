import { LETTER_TYPES, TYPE_KEYS, fieldsFor, missingRequired, progress, CHECKLIST_NOTE } from '/shared/letters.js';
import { buildLetter, rebuildForFact } from '/shared/filler.js';
import { validateLetter, groundFacts } from '/shared/validator.js';
import { letterDateFact, hasValue, BLANK } from '/shared/facts.js';
import { extractFacts, looksUnclear } from '/shared/extract.js';
import { parseFix, valueFromAnswer } from '/shared/commands.js';
import { DEMO_STORIES } from '/shared/demo.js';

const STORE = 'lekhak';
const SPEECH_LANG = { en: 'en-IN', te: 'te-IN', hi: 'hi-IN' };
const TYPE_ICONS = { pension: 'account_balance_wallet', ration: 'badge', electricity: 'bolt', school: 'school' };
const PAPER_BLANK = '__________';
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

const $ = (id) => document.getElementById(id);

const freshState = () => ({ lang: 'en', type: null, speech: '', typed: '', answers: [], facts: {}, queue: [], qi: 0 });
let state = load();
let updatedLines = new Set();
let activeRec = null;

function load() {
  try {
    return { ...freshState(), ...JSON.parse(sessionStorage.getItem(STORE)) };
  } catch {
    return freshState();
  }
}
function save() {
  sessionStorage.setItem(STORE, JSON.stringify(state));
}

function el(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  for (const child of children.flat()) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}
function icon(name, className = 'text-title-lg') {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', `icon ${className}`);
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', `#i-${name}`);
  svg.append(use);
  return svg;
}
function button(className, onClick, ...children) {
  const b = el('button', className, ...children);
  b.type = 'button';
  b.addEventListener('click', onClick);
  return b;
}

const BTN_READ = 'min-h-14 px-gutter-sm bg-surface text-primary border-2 border-primary rounded-md font-label text-label-md inline-flex items-center justify-center gap-gutter-xs active:border-4 active:bg-surface-muted focus-visible:outline focus-visible:outline-4 focus-visible:outline-accent';
const BTN_FIX = 'min-h-14 px-gutter-sm bg-surface text-on-surface border-2 border-outline rounded-md font-label text-label-md inline-flex items-center justify-center gap-gutter-xs active:border-4 active:border-primary active:bg-surface-muted focus-visible:outline focus-visible:outline-4 focus-visible:outline-primary';
const BTN_LISTENING = 'min-h-14 px-gutter-sm bg-accent text-on-accent border-4 border-on-accent rounded-md font-label text-label-md inline-flex items-center justify-center gap-gutter-xs focus-visible:outline focus-visible:outline-4 focus-visible:outline-primary';
const BLANK_BTN = 'inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs mx-gutter-xs bg-blank-fill text-on-blank-fill border-2 border-dashed border-blank-border rounded-sm font-label text-label-sm align-middle active:border-4 focus-visible:outline focus-visible:outline-4 focus-visible:outline-primary';
const FACT_BTN = 'underline decoration-2 decoration-primary underline-offset-4 rounded-sm text-left focus-visible:outline focus-visible:outline-4 focus-visible:outline-primary';

const LANG_NAMES = { en: 'English', te: 'Telugu', hi: 'Hindi' };
let noticeTimer = null;

function notice(message) {
  let box = $('notice');
  if (!box) {
    box = el('div', 'fixed inset-x-0 bottom-0 z-50 p-gutter-md print:hidden');
    box.id = 'notice';
    box.setAttribute('role', 'status');
    document.body.append(box);
  }
  box.replaceChildren(
    el(
      'div',
      'max-w-3xl mx-auto bg-primary text-on-primary border-2 border-on-primary rounded-md p-gutter-md font-body text-body-md',
      message,
    ),
  );
  box.hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => (box.hidden = true), 7000);
}

function hasVoiceFor(lang) {
  const voices = speechSynthesis.getVoices();
  return !voices.length || voices.some((v) => v.lang.toLowerCase().startsWith(lang));
}

function say(text) {
  if (!text) return;
  if (!('speechSynthesis' in window)) {
    notice(`Reading aloud is not available in this browser. Please read: ${text}`);
    return;
  }
  speechSynthesis.cancel();
  if (!hasVoiceFor(state.lang)) {
    notice(`This device has no ${LANG_NAMES[state.lang]} voice. Please read the text on screen: ${text.replaceAll(BLANK, '…')}`);
  }
  const u = new SpeechSynthesisUtterance(text.replaceAll(BLANK, '…'));
  u.lang = SPEECH_LANG[state.lang];
  speechSynthesis.speak(u);
}
if ('speechSynthesis' in window) speechSynthesis.getVoices();

const VOICE_ERRORS = {
  unsupported: 'Voice is not available in this browser. Please use Google Chrome, or type instead.',
  'not-allowed': 'Microphone is blocked. Please allow the microphone, or type instead.',
  'no-speech': 'We did not hear anything. Please tap and speak again.',
  network: 'Voice needs an internet connection. Please type instead.',
  unclear: 'Sorry, I did not catch that. Please say it again.',
  'not-understood': 'Sorry, I did not understand. Say, for example: change the date to 3rd March.',
};
const voiceError = (code) => VOICE_ERRORS[code] || 'Something went wrong with the microphone. Please try again, or type instead.';

function listen({ continuous, onText, onEnd, onError }) {
  if (!Recognition) {
    onError('unsupported');
    return null;
  }
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  const rec = new Recognition();
  rec.lang = SPEECH_LANG[state.lang];
  rec.continuous = continuous;
  rec.interimResults = true;
  let finalText = '';
  let latest = '';
  rec.onresult = (e) => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (r.isFinal) finalText += `${r[0].transcript} `;
      else interim += r[0].transcript;
    }
    latest = `${finalText}${interim}`.trim();
    onText(latest);
  };
  rec.onerror = (e) => {
    if (e.error !== 'aborted') onError(e.error);
  };
  rec.onend = () => {
    activeRec = null;
    onEnd(latest);
  };
  rec.start();
  activeRec = rec;
  return rec;
}
function stopListening() {
  if (activeRec) activeRec.abort();
  activeRec = null;
}

function heardText() {
  return [state.speech, state.typed, ...state.answers].filter(Boolean).join('\n');
}

async function findDetails(text) {
  if (!text.trim()) return { facts: {} };
  try {
    const res = await fetch('/api/extract', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, type: state.type, lang: state.lang }),
    });
    if (!res.ok) throw new Error(String(res.status));
    return await res.json();
  } catch {
    return { facts: groundFacts(extractFacts(text, state.type), text).facts };
  }
}

const SCREENS = ['home', 'speak', 'questions', 'review', 'print'];
const ENTER = {};

function go(name) {
  if ((location.hash.slice(1) || 'home') !== name) {
    history.pushState(null, '', name === 'home' ? location.pathname : `#${name}`);
  }
  render();
}
function render() {
  let name = location.hash.slice(1) || 'home';
  if (!SCREENS.includes(name) || (name !== 'home' && !state.type)) name = 'home';
  stopListening();
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  for (const s of document.querySelectorAll('[data-screen]')) s.hidden = s.dataset.screen !== name;
  window.scrollTo(0, 0);
  ENTER[name]();
}
window.addEventListener('popstate', render);

document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-go]');
  if (!target) return;
  const where = target.dataset.go;
  if (where === 'back-from-review') {
    if (state.queue.length) {
      state.qi = Math.max(0, state.queue.length - 1);
      save();
      go('questions');
    } else go('speak');
  } else go(where);
});

const LISTEN_TEXT = {
  home: () => 'Lekhak. Speak. We write your letter. Choose your language. What letter do you need?',
  speak: () => 'Tell us about your problem. Say your name, village, and what happened.',
  review: () => currentLetter().lines.map((l) => l.text).join(' '),
  print: () => currentLetter().lines.map((l) => l.text).join(' '),
};
for (const b of document.querySelectorAll('[data-listen]')) {
  b.addEventListener('click', () => say(LISTEN_TEXT[b.dataset.listen]()));
}

function paintLangPills() {
  for (const pill of document.querySelectorAll('.lang-pill')) {
    const on = pill.dataset.lang === state.lang;
    pill.setAttribute('aria-pressed', String(on));
    pill.classList.toggle('bg-primary', on);
    pill.classList.toggle('text-on-primary', on);
    pill.classList.toggle('border-4', on);
    pill.classList.toggle('border-primary', on);
    pill.classList.toggle('bg-surface', !on);
    pill.classList.toggle('text-on-surface', !on);
    pill.classList.toggle('border-2', !on);
    pill.classList.toggle('border-outline', !on);
  }
}
function paintTypeCards() {
  const box = $('type-cards');
  box.replaceChildren(
    ...TYPE_KEYS.map((type) =>
      button(
        'w-full min-h-14 bg-surface text-on-surface border-2 border-outline rounded-md p-gutter-md flex items-center gap-gutter-md text-left active:border-4 active:border-primary active:bg-surface-muted focus-visible:outline focus-visible:outline-4 focus-visible:outline-primary',
        () => startLetter(type),
        icon(TYPE_ICONS[type], 'text-headline-md text-primary'),
        el('span', 'font-title text-title-lg text-on-surface', LETTER_TYPES[type].title[state.lang]),
      ),
    ),
  );
}
function startLetter(type) {
  state = { ...freshState(), lang: state.lang, type, facts: { letter_date: letterDateFact() } };
  updatedLines = new Set();
  save();
  go('speak');
}
for (const pill of document.querySelectorAll('.lang-pill')) {
  pill.addEventListener('click', () => {
    state.lang = pill.dataset.lang;
    save();
    paintLangPills();
    paintTypeCards();
  });
}
$('try-demo').addEventListener('click', () => {
  startLetter('pension');
  playDemo();
});
ENTER.home = () => {
  paintLangPills();
  paintTypeCards();
};

const MIC = {
  idle: { icon: 'mic', label: 'Tap and speak', status: 'Ready' },
  listening: { icon: 'graphic_eq', label: 'Tap to stop', status: 'Live' },
  finding: { icon: 'hourglass_top', label: 'Finding details…', status: 'Checking' },
};
let micState = 'idle';
function setMic(s) {
  micState = s;
  $('speak-ring').hidden = s !== 'listening';
  $('speak-finding').hidden = s !== 'finding';
  $('speak-mic-icon').setAttribute('href', `#i-${MIC[s].icon}`);
  $('speak-mic-label').textContent = MIC[s].label;
  $('speak-mic').setAttribute('aria-pressed', String(s === 'listening'));
  $('speak-mic').disabled = s === 'finding';
  $('transcript-status').textContent = MIC[s].status;
}
function showTranscript(text) {
  const p = $('transcript-text');
  p.textContent = text ? `“${text}”` : 'Your words will appear here.';
  p.classList.toggle('opacity-75', !text);
}
function paintChips() {
  const { found, total } = progress(state.type, state.facts);
  const pct = total ? Math.round((found / total) * 100) : 0;
  $('details-heading').textContent = `${found} of ${total} details found`;
  $('details-percent').textContent = `${pct}%`;
  $('details-bar').setAttribute('aria-valuenow', String(found));
  $('details-bar').setAttribute('aria-valuemax', String(total));
  $('details-bar-fill').style.width = `${pct}%`;
  $('detail-chips').replaceChildren(
    ...fieldsFor(state.type).map((f) => {
      const label = f.label[state.lang];
      if (hasValue(state.facts[f.key])) {
        return el(
          'span',
          'min-h-10 px-gutter-md py-gutter-xs bg-success-tint text-on-success-tint border-2 border-success rounded-full font-label text-label-sm inline-flex items-center gap-gutter-xs',
          icon('check_circle', 'text-label-lg text-success'),
          el('span', '', label),
        );
      }
      return el(
        'span',
        'min-h-10 px-gutter-md py-gutter-xs bg-blank-fill text-on-blank-fill border-2 border-dashed border-blank-border rounded-sm font-label text-label-sm inline-flex items-center gap-gutter-xs',
        el('span', '', `${BLANK} ${label}${f.required ? '' : ' (optional)'}`),
      );
    }),
  );
}
const KEEP_SOURCES = ['answer', 'voice-fix'];

async function runFindDetails({ spoken = '' } = {}) {
  setMic('finding');
  const { facts = {}, notice: message } = await findDetails(heardText());
  let added = 0;
  for (const [key, f] of Object.entries(facts)) {
    const current = state.facts[key];
    if (!hasValue(f) || (current && KEEP_SOURCES.includes(current.source))) continue;
    if (!current || current.value !== f.value) added += 1;
    state.facts[key] = f;
  }
  save();
  setMic('idle');
  paintChips();
  if (message) notice(message);
  if (spoken && !added && looksUnclear(spoken)) showSpeakError('unclear');
}

async function playDemo() {
  const story = DEMO_STORIES[state.lang];
  const words = story.split(' ');
  setMic('listening');
  $('speak-mic').disabled = true;
  for (let i = 1; i <= words.length; i++) {
    if (location.hash !== '#speak') return;
    showTranscript(words.slice(0, i).join(' '));
    await new Promise((r) => setTimeout(r, 90));
  }
  $('speak-mic').disabled = false;
  state.speech = story;
  save();
  await runFindDetails();
}
function showSpeakError(code) {
  $('speak-voice-error-text').textContent = voiceError(code);
  $('speak-voice-error').hidden = false;
  if (code === 'unsupported' || code === 'not-allowed' || code === 'network') openTypeBox();
}
function openTypeBox() {
  $('type-box').hidden = false;
  $('type-instead').setAttribute('aria-expanded', 'true');
}
$('speak-mic').addEventListener('click', () => {
  if (micState === 'listening') {
    if (activeRec) activeRec.stop();
    return;
  }
  $('speak-voice-error').hidden = true;
  const before = state.speech;
  const rec = listen({
    continuous: true,
    onText: (text) => showTranscript([before, text].filter(Boolean).join(' ')),
    onEnd: (text) => {
      if (!text) {
        setMic('idle');
        return;
      }
      state.speech = [before, text].filter(Boolean).join(' ');
      save();
      runFindDetails({ spoken: text });
    },
    onError: (code) => {
      setMic('idle');
      showSpeakError(code);
    },
  });
  if (rec) setMic('listening');
});
$('type-instead').addEventListener('click', () => {
  const box = $('type-box');
  box.hidden = !box.hidden;
  $('type-instead').setAttribute('aria-expanded', String(!box.hidden));
});
$('speak-continue').addEventListener('click', async () => {
  const typed = $('manual-text').value.trim();
  if (typed !== state.typed) {
    state.typed = typed;
    await runFindDetails();
  }
  state.queue = missingRequired(state.type, state.facts);
  state.qi = 0;
  save();
  go(state.queue.length ? 'questions' : 'review');
});
ENTER.speak = () => {
  setMic('idle');
  $('speak-voice-error').hidden = true;
  $('manual-text').value = state.typed;
  $('type-box').hidden = !state.typed;
  showTranscript(state.speech);
  paintChips();
};

function currentField() {
  const key = state.queue[state.qi];
  return fieldsFor(state.type).find((f) => f.key === key);
}
function setAnswerMic(listening) {
  $('answer-ring').hidden = !listening;
  $('answer-mic-icon').setAttribute('href', `#i-${listening ? 'graphic_eq' : 'mic'}`);
  $('answer-mic-label').textContent = listening ? 'Stop' : 'Speak';
  $('answer-mic').setAttribute('aria-pressed', String(listening));
}
function nextQuestion(answer) {
  stopListening();
  const f = currentField();
  const found = answer ? valueFromAnswer(f.key, answer, state.type) : null;
  if (found) {
    state.facts[f.key] = found;
    state.answers.push(answer);
  }
  state.qi += 1;
  save();
  if (state.qi >= state.queue.length) go('review');
  else ENTER.questions();
}
$('answer-mic').addEventListener('click', () => {
  if (activeRec) {
    activeRec.stop();
    return;
  }
  $('answer-voice-error').hidden = true;
  const rec = listen({
    continuous: false,
    onText: (text) => {
      $('answer-input').value = text;
      $('type-answer-box').hidden = false;
    },
    onEnd: () => setAnswerMic(false),
    onError: (code) => {
      setAnswerMic(false);
      $('answer-voice-error-text').textContent = voiceError(code);
      $('answer-voice-error').hidden = false;
      if (code === 'unsupported' || code === 'not-allowed' || code === 'network') $('type-answer-box').hidden = false;
    },
  });
  if (rec) setAnswerMic(true);
});
$('question-read').addEventListener('click', () => say(currentField().question[state.lang]));
$('type-answer').addEventListener('click', () => {
  const box = $('type-answer-box');
  box.hidden = !box.hidden;
  $('type-answer').setAttribute('aria-expanded', String(!box.hidden));
  if (!box.hidden) $('answer-input').focus();
});
$('answer-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') nextQuestion($('answer-input').value.trim());
});
$('answer-skip').addEventListener('click', () => nextQuestion(''));
$('answer-next').addEventListener('click', () => nextQuestion($('answer-input').value.trim()));
ENTER.questions = () => {
  if (state.qi >= state.queue.length) {
    go('review');
    return;
  }
  const f = currentField();
  const n = state.queue.length;
  $('question-count').textContent = `Question ${state.qi + 1} of ${n}`;
  $('question-title').textContent = n === 1 ? 'Answer one quick question' : 'Answer a few quick questions';
  $('question-heading').textContent = f.question[state.lang];
  $('answer-label').textContent = f.label[state.lang];
  $('answer-input').value = '';
  $('type-answer-box').hidden = true;
  $('answer-voice-error').hidden = true;
  setAnswerMic(false);
  say(f.question[state.lang]);
};

function currentLetter() {
  const facts = { ...state.facts, letter_date: state.facts.letter_date || letterDateFact() };
  const built = buildLetter(state.type, state.lang, facts);
  return validateLetter(built, facts, heardText()).letter;
}
function labelFor(key) {
  const f = fieldsFor(state.type).find((x) => x.key === key);
  return f ? f.label[state.lang] : key;
}

function fixDetail(key, cardIds) {
  stopListening();
  const apply = (text) => {
    if (!text) return;
    const parsed = parseFix(text, { type: state.type, targetKey: key });
    if (!parsed) {
      notice(voiceError('not-understood'));
      say(voiceError('not-understood'));
      return;
    }
    const before = currentLetter();
    state.facts[parsed.key] = parsed.fact;
    state.answers.push(text);
    save();
    const facts = { ...state.facts, letter_date: state.facts.letter_date || letterDateFact() };
    updatedLines = new Set(rebuildForFact(before, facts, parsed.key).changed);
  };
  if (!Recognition) {
    const typed = window.prompt(key ? labelFor(key) : 'Change the date to 3rd March');
    apply((typed || '').trim());
    paintReview();
    return;
  }
  paintReview({ listening: cardIds, key });
  listen({
    continuous: false,
    onText: () => {},
    onEnd: (text) => {
      apply(text.trim());
      paintReview();
    },
    onError: (code) => {
      paintReview();
      notice(voiceError(code === 'no-speech' ? 'unclear' : code));
    },
  });
}

function lineContent(line, cardIds) {
  return line.segments.map((seg) => {
    if (seg.type === 'text') return seg.text;
    if (seg.type === 'fact') {
      return button(FACT_BTN, () => fixDetail(seg.key, cardIds), seg.value);
    }
    const blank = button(BLANK_BTN, () => fixDetail(seg.key, cardIds), icon('mic', 'text-label-md'), el('span', '', BLANK));
    blank.setAttribute('aria-label', `${BLANK} ${seg.key ? labelFor(seg.key) : ''}`.trim());
    if (!seg.key) blank.disabled = true;
    return blank;
  });
}

function quoteBox(sources, listening) {
  const quotes = [...new Set(sources.map((s) => s.quote))];
  if (!quotes.length && !listening) return null;
  return el(
    'div',
    `${listening ? 'bg-surface' : 'bg-surface-muted'} border-2 border-outline rounded-sm p-gutter-sm flex flex-col gap-gutter-xs`,
    quotes.map((q) =>
      el(
        'div',
        'flex items-start gap-gutter-xs',
        icon('mic', 'text-title-lg text-primary'),
        el('p', 'font-body text-label-md text-on-surface', `You said: “${q}”`),
      ),
    ),
    listening && el('p', 'font-label text-label-sm text-outline-strong', 'Say the correct words, for example: "change the date to 3rd March".'),
  );
}

function wordsCard({ ids, lines, body, readText, view }) {
  const listening = view.listening && ids.some((id) => view.listening.includes(id));
  const updated = !listening && ids.some((id) => updatedLines.has(id));
  const keys = [...new Set(lines.flatMap((l) => l.keys))];
  const missing = [...new Set(lines.flatMap((l) => l.missing).filter(Boolean))];
  const sources = lines.flatMap((l) => l.sources);
  const fixKey = missing[0] || (keys.length === 1 ? keys[0] : null);

  let cardClass = 'bg-surface border-2 border-outline';
  if (listening) cardClass = 'bg-info-banner border-4 border-accent';
  else if (updated) cardClass = 'bg-surface border-4 border-success';

  let top = null;
  if (listening) {
    top = el('span', 'font-label text-label-sm text-outline-strong inline-flex items-center gap-gutter-xs', icon('mic'), view.key ? `Listening to fix ${labelFor(view.key)}…` : 'Listening…');
  } else if (updated) {
    top = el(
      'span',
      'min-h-8 px-gutter-sm py-gutter-xs bg-success-tint text-on-success-tint border-2 border-success rounded-full font-label text-label-sm inline-flex items-center gap-gutter-xs',
      icon('check_circle', 'text-label-lg text-success'),
      el('span', '', 'Updated'),
    );
  }
  const hint = !listening && !fixKey && keys.length > 1
    ? el('p', 'font-label text-label-sm text-on-background opacity-75', 'Tap the words to fix, or tap Fix by voice and say: "change the village to Kondapur".')
    : null;

  const fixBtn = listening
    ? button(BTN_LISTENING, () => activeRec && activeRec.stop(), icon('stop_circle'), el('span', '', 'Listening…'))
    : button(BTN_FIX, () => fixDetail(fixKey, ids), icon('mic'), el('span', '', 'Fix by voice'));
  if (listening) fixBtn.setAttribute('aria-pressed', 'true');

  return el(
    'article',
    `w-full ${cardClass} text-on-surface rounded-md p-gutter-md flex flex-col gap-gutter-md`,
    top && el('div', 'flex items-center justify-between gap-gutter-sm', top),
    body,
    quoteBox(sources, listening),
    hint,
    el(
      'footer',
      'grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm',
      button(BTN_READ, () => say(readText), icon('volume_up'), el('span', '', 'Read aloud')),
      fixBtn,
    ),
  );
}

function standardCard(line) {
  return el(
    'article',
    'w-full bg-surface text-on-surface border-2 border-outline rounded-md p-gutter-md flex flex-col gap-gutter-md',
    el('p', 'font-body text-body-lg text-on-surface', line.text),
    el('p', 'font-label text-label-sm text-on-background opacity-75', 'Standard letter wording'),
    el('footer', '', button(`w-full ${BTN_READ}`, () => say(line.text), icon('volume_up'), el('span', '', 'Read aloud'))),
  );
}

function paintReview(view = {}) {
  const letter = currentLetter();
  const byId = Object.fromEntries(letter.lines.map((l) => [l.id, l]));
  const headIds = ['from', 'address', 'to'].filter((id) => byId[id]);
  const headLines = headIds.map((id) => byId[id]);
  const date = byId.date;

  const headBody = el(
    'div',
    'flex flex-col gap-gutter-md',
    date && el('div', 'flex items-center justify-end gap-gutter-sm border-b-2 border-outline pb-gutter-xs', el('span', 'font-label text-label-sm text-on-surface tabular-nums', date.text)),
    el(
      'div',
      'grid grid-cols-1 md:grid-cols-2 gap-gutter-md',
      el(
        'div',
        'flex flex-col gap-gutter-xs',
        el('p', 'font-label text-label-sm text-primary', 'From & Address'),
        ['from', 'address'].filter((id) => byId[id]).map((id) => el('p', 'font-body text-body-md text-on-surface leading-relaxed', lineContent(byId[id], headIds))),
      ),
      byId.to && el(
        'div',
        'flex flex-col gap-gutter-xs',
        el('p', 'font-label text-label-sm text-primary', 'To'),
        el('p', 'font-body text-body-md text-on-surface leading-relaxed', lineContent(byId.to, headIds)),
      ),
    ),
  );

  const cards = [
    wordsCard({ ids: headIds, lines: headLines, body: headBody, readText: [...headLines, date].filter(Boolean).map((l) => l.text).join(' '), view }),
  ];
  for (const line of letter.lines) {
    if (headIds.includes(line.id) || line.id === 'date') continue;
    if (!line.keys.length && !line.segments.some((s) => s.type === 'blank')) {
      cards.push(standardCard(line));
      continue;
    }
    const body = el('p', 'font-body text-body-lg text-on-surface leading-relaxed', lineContent(line, [line.id]));
    cards.push(wordsCard({ ids: [line.id], lines: [line], body, readText: line.text, view }));
  }
  $('review-cards').replaceChildren(...cards);
}
ENTER.review = () => {
  updatedLines = new Set();
  paintReview();
};

function paperText(line) {
  return line.segments.map((s) => (s.type === 'blank' ? PAPER_BLANK : s.type === 'fact' ? s.value : s.text)).join('');
}
function paintPaper() {
  const letter = currentLetter();
  const byId = Object.fromEntries(letter.lines.map((l) => [l.id, l]));
  const p = (line, cls = 'font-body text-body-md text-on-surface') => line && el('p', cls, paperText(line));
  const body = letter.lines.filter((l) => l.kind === 'body');

  $('paper').replaceChildren(
    el('div', 'flex flex-col gap-gutter-xs', p(byId.from), p(byId.address)),
    el('div', 'flex flex-col gap-gutter-xs', p(byId.to)),
    el('div', 'flex flex-col gap-gutter-xs', p(byId.date)),
    el('div', 'border-y-2 border-on-surface py-gutter-sm', p(byId.subject)),
    el(
      'div',
      'flex flex-col gap-gutter-sm',
      p(byId.salutation),
      body.map((l) => p(l, 'font-body text-body-md text-on-surface text-pretty')),
    ),
    el('div', 'flex flex-col gap-gutter-xs', p(byId.closing), p(byId.signoff), p(byId.signature)),
    el(
      'div',
      'pt-gutter-md flex justify-end',
      el(
        'div',
        'w-64 h-24 bg-surface border-2 border-on-surface flex items-end justify-center p-gutter-xs',
        el('span', 'font-label text-label-sm text-on-surface text-center', 'Signature or thumb impression'),
      ),
    ),
  );

  $('checklist-items').replaceChildren(
    ...LETTER_TYPES[state.type].checklist.map((item) =>
      el(
        'label',
        'min-h-14 px-gutter-md py-gutter-sm bg-surface-muted border-2 border-outline rounded-md flex items-center gap-gutter-md cursor-pointer',
        Object.assign(el('input', 'w-6 h-6 rounded-sm border-2 border-primary text-primary focus:ring-0'), { type: 'checkbox' }),
        el('span', 'font-body text-body-md text-on-surface', item[state.lang]),
      ),
    ),
  );
  $('checklist-note').textContent = CHECKLIST_NOTE[state.lang];
}
$('print-btn').addEventListener('click', () => {
  $('print-notice').hidden = false;
  window.print();
});
$('new-letter').addEventListener('click', () => {
  state = { ...freshState(), lang: state.lang };
  save();
  go('home');
});
ENTER.print = () => {
  $('print-notice').hidden = true;
  paintPaper();
};

(async function init() {
  const status = $('llm-status');
  try {
    const res = await fetch('/api/status');
    status.textContent = (await res.json()).llm.message;
  } catch {
    status.textContent = 'Cannot reach the Lekhak server. Please check your connection.';
  }
})();
render();
