import { LETTER_TYPES, TYPE_KEYS, fieldsFor, missingRequired, progress, CHECKLIST_NOTE } from '/shared/letters.js';
import { buildLetter, rebuildForFact } from '/shared/filler.js';
import { validateLetter, groundFacts } from '/shared/validator.js';
import { fact, letterDateFact, hasValue, BLANK } from '/shared/facts.js';
import { extractFacts, looksUnclear, suggestForm, pickForm } from '/shared/extract.js';
import { parseFix, valueFromAnswer, isDontKnow } from '/shared/commands.js';
import { DEMO_STORIES } from '/shared/demo.js';
import { valueForLetter, scriptOf, tidyForLetter, knownWords } from '/shared/translit.js';
import { STRINGS, LANG_NAMES, translate, applyStatic } from '/js/i18n.js';

const STORE = 'lekhak';
const SPEECH_LANG = { en: 'en-IN', te: 'te-IN', hi: 'hi-IN', kn: 'kn-IN' };
const PAPER_BLANK = '__________';
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

const $ = (id) => document.getElementById(id);

const freshState = () => ({ blocked: [], aiUsed: false, lang: 'en', type: null, speech: '', typed: '', answers: [], facts: {}, queue: [], qi: 0, slow: false, officeLang: null, started: false, voice: false, approved: false, counted: false, formChecked: false, langChosen: false, exactWords: true });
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
const BLANK_BTN = 'min-h-11 inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs mx-gutter-xs bg-blank-fill text-on-blank-fill border-2 border-dashed border-blank-border rounded-sm font-label text-label-sm align-middle active:border-4 focus-visible:outline focus-visible:outline-4 focus-visible:outline-primary';
const FACT_BTN = 'inline-block min-h-11 py-gutter-xs underline decoration-2 decoration-primary underline-offset-4 rounded-sm text-left focus-visible:outline focus-visible:outline-4 focus-visible:outline-primary';

const t = (key, vars) => translate(state.lang, key, vars);
let noticeTimer = null;

function notice(message) {
  let box = $('notice');
  if (!box) {
    box = el('div', 'fixed inset-x-0 top-0 z-50 p-gutter-md print:hidden');
    box.id = 'notice';
    box.setAttribute('role', 'status');
    box.addEventListener('click', () => (box.hidden = true));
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

const warnedVoice = new Set();

function say(text, lang = state.lang) {
  if (!text) return;
  if (!('speechSynthesis' in window)) {
    notice(t('noSpeech', { text: text.length > 120 ? '' : text }).replace(/[:：]\s*$/u, '.'));
    return;
  }
  speechSynthesis.cancel();
  if (!hasVoiceFor(lang) && !warnedVoice.has(lang)) {
    warnedVoice.add(lang);
    notice(t('noVoice', { lang: LANG_NAMES[lang], text: '' }).replace(/[:：]\s*$/u, '.'));
  }
  const u = new SpeechSynthesisUtterance(text.replaceAll(BLANK, '…'));
  u.lang = SPEECH_LANG[lang];
  u.rate = state.slow ? 0.75 : 1;
  speechSynthesis.speak(u);
}

function paintSlow() {
  for (const b of document.querySelectorAll('.slow-toggle')) {
    b.setAttribute('aria-pressed', String(state.slow));
    b.classList.toggle('bg-primary', state.slow);
    b.classList.toggle('text-on-primary', state.slow);
    b.classList.toggle('border-primary', state.slow);
    b.classList.toggle('bg-surface', !state.slow);
    b.classList.toggle('text-on-surface', !state.slow);
    b.classList.toggle('border-outline', !state.slow);
  }
}
for (const b of document.querySelectorAll('.slow-toggle')) {
  b.addEventListener('click', () => {
    state.slow = !state.slow;
    save();
    paintSlow();
    say(t('slowVoice'));
  });
}
if ('speechSynthesis' in window) speechSynthesis.getVoices();

const voiceError = (code) => t(STRINGS[`err-${code}`] ? `err-${code}` : 'err-generic');

let micBlocked = false;
const SILENCE_MS = 2500;
const FIRST_WORD_MS = 9000;
const handsFree = () => Boolean(state.voice && Recognition && !micBlocked);
let homeAutoTried = false;
function autoStartMic(screen, buttonId) {
  if (!handsFree()) return;
  afterSpeech(screen, () => {
    if (handsFree()) $(buttonId).click();
  });
}
let afterTimer = null;
function afterSpeech(screen, then) {
  clearInterval(afterTimer);
  const started = Date.now();
  afterTimer = setInterval(() => {
    if ((location.hash.slice(1) || startScreen()) !== screen) {
      clearInterval(afterTimer);
      return;
    }
    const busy = 'speechSynthesis' in window && (speechSynthesis.speaking || speechSynthesis.pending);
    if (busy && Date.now() - started < 30000) return;
    clearInterval(afterTimer);
    setTimeout(() => {
      if ((location.hash.slice(1) || startScreen()) === screen && !activeRec) then();
    }, 350);
  }, 250);
}
const YES = /^(?:yes|yeah|yep|ok|okay|correct|right|haa?n?|ha|avunu|aunu|sare|ho|houdu|haudu|sari|అవును|ఔను|సరే|హా|సరిగ్గా|सही|हाँ|हां|हा|जी\s*हाँ|ठीक|ಹೌದು|ಸರಿ|ಹೂ)(?:[\s,.!।]|$)/iu;
const NO = /^(?:no|nope|wrong|change|ledu|kaadu|kadu|vaddu|nahi|nahin|na|illa|beda|alla|లేదు|కాదు|వద్దు|नहीं|ना|गलत|ಇಲ್ಲ|ಬೇಡ|ಅಲ್ಲ)(?:[\s,.!।]|$)/iu;
const yesNo = (text) => {
  const said = String(text || '').trim().normalize('NFC');
  if (YES.test(said)) return 'yes';
  if (NO.test(said)) return 'no';
  return null;
};
let autoApprove = false;
function askToApprove() {
  if (!handsFree()) return;
  afterSpeech('review', () => {
    say(t('sayYesNo'));
    afterSpeech('review', () => {
      listen({
        continuous: false,
        onText: () => {},
        onEnd: (text) => {
          const answer = yesNo(text);
          if (answer === 'yes') {
            autoApprove = true;
            go('print');
          } else if (answer === 'no') say(t('handsFreeNo'));
        },
        onError: () => {},
      });
    });
  });
}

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
    armSilence();
  };
  let silenceTimer = null;
  const armSilence = () => {
    clearTimeout(silenceTimer);
    silenceTimer = setTimeout(() => {
      try {
        rec.stop();
      } catch {}
    }, latest ? SILENCE_MS : FIRST_WORD_MS);
  };
  rec.onerror = (e) => {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') micBlocked = true;
    if (e.error !== 'aborted') onError(e.error);
  };
  rec.onend = () => {
    clearTimeout(silenceTimer);
    activeRec = null;
    onEnd(latest);
  };
  rec.start();
  armSilence();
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

const SCREENS = ['welcome', 'language', 'home', 'speak', 'questions', 'review', 'print', 'thanks', 'read', 'impact', 'privacy'];
const NEEDS_LETTER = ['speak', 'questions', 'review', 'print'];
const ENTER = {};

const startScreen = () => (state.started ? 'home' : 'welcome');
const prefs = () => ({ lang: state.lang, slow: state.slow, started: state.started, voice: state.voice, langChosen: state.langChosen });

function go(name) {
  if ((location.hash.slice(1) || startScreen()) !== name) {
    history.pushState(null, '', name === startScreen() ? location.pathname : `#${name}`);
  }
  render();
}

function speakAll(items) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const missingLangs = [...new Set(items.filter((i) => !hasVoiceFor(i.lang) && !warnedVoice.has(i.lang)).map((i) => i.lang))];
  missingLangs.forEach((l) => warnedVoice.add(l));
  const missing = missingLangs.map((l) => LANG_NAMES[l]);
  if (missing.length && state.langChosen) {
    const langs = state.langChosen ? [state.lang] : ['te', 'hi', 'kn', 'en'];
    notice(langs.map((l) => translate(l, 'noVoice', { lang: missing.join(', '), text: '' }).replace(/[:：]\s*$/u, '.')).join(' '));
  }
  for (const { text, lang } of items) {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = SPEECH_LANG[lang];
    u.rate = state.slow ? 0.75 : 1;
    speechSynthesis.speak(u);
  }
}

function askLanguage() {
  speakAll(['te', 'hi', 'kn', 'en'].map((lang) => ({ lang, text: translate(lang, 'langQuestion') })));
}

const howToText = () => `${t('homeMicTitle')}. ${t('homeMicHint')}`;

const AUTO_READ = {
  language: () => {
    askLanguage();
    if (!handsFree()) return;
    afterSpeech('language', () =>
      listen({
        continuous: false,
        onText: () => {},
        onEnd: (text) => {
          const said = String(text || '').toLowerCase();
          const lang = /telugu|తెలుగు/u.test(said) ? 'te' : /hindi|हिंदी|हिन्दी/u.test(said) ? 'hi' : /kannada|ಕನ್ನಡ/u.test(said) ? 'kn' : /english|इंग्लिश/u.test(said) ? 'en' : null;
          if (lang && location.hash === '#language') document.querySelector(`[data-lang="${lang}"]`).click();
        },
        onError: () => {},
      }),
    );
  },
  home: () => {
    say(howToText());
    if (!homeAutoTried && !letterInProgress()) {
      homeAutoTried = true;
      autoStartMic('home', 'home-mic');
    }
  },
  speak: () => {
    say(`${t('speakTitle')}. ${t('speakHint')}`);
    if (!state.speech && !state.typed) autoStartMic('speak', 'speak-mic');
  },
  review: () => {
    sayLines([t('summaryIntro'), detailsSaid().join('. '), t('checkTitle')]);
    pending = [];
    askToApprove();
  },
  print: () => {
    const lines = spokenLetter();
    const warn = missingText();
    sayLines(state.approved ? [t('letterReady'), warn] : [t('letterIntro'), ...lines, warn, t('approveAsk')]);
  },
  thanks: () => sayLines([t('thanksTitle'), t('thanksText')]),
  read: () => say(`${t('readTitle')}. ${t('readHint')}`),
};

const LOGO_GLYPHS = { te: 'లే', hi: 'ले', kn: 'ಲೇ', en: 'Le' };
let logoTimer = null;

function paintLogo(lang) {
  for (const glyph of document.querySelectorAll('[data-logo-glyph]')) {
    glyph.textContent = LOGO_GLYPHS[lang];
    glyph.setAttribute('font-size', lang === 'en' ? '25' : '27');
  }
}

function cycleLogo(on) {
  clearInterval(logoTimer);
  logoTimer = null;
  if (!on) {
    paintLogo(state.lang);
    return;
  }
  const order = ['te', 'hi', 'kn', 'en'];
  let i = 0;
  paintLogo(order[i]);
  logoTimer = setInterval(() => paintLogo(order[(i = (i + 1) % order.length)]), 1000);
}

function render() {
  applyStatic(state.lang);
  paintSlow();
  let name = location.hash.slice(1) || startScreen();
  if (!SCREENS.includes(name) || (NEEDS_LETTER.includes(name) && !state.type)) name = startScreen();
  stopListening();
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  for (const s of document.querySelectorAll('[data-screen]')) s.hidden = s.dataset.screen !== name;
  window.scrollTo(0, 0);
  cycleLogo(name === 'welcome');
  clearInterval(thanksTimer);
  paintPrivacy();
  paintLetterTitle(name);
  paintStepper(name);
  ENTER[name]();
  if (state.voice && AUTO_READ[name]) AUTO_READ[name]();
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
  home: howToText,
  speak: () => `${t('speakTitle')}. ${t('speakHint')}`,
  review: () => spokenLetter().join(' '),
  print: () => spokenLetter().join(' '),
};
for (const b of document.querySelectorAll('[data-listen]')) {
  b.addEventListener('click', () => {
    if (b.dataset.listen === 'language') askLanguage();
    else say(LISTEN_TEXT[b.dataset.listen]());
  });
}

function paintVoiceToggle() {
  const b = $('voice-toggle');
  b.setAttribute('aria-pressed', String(state.voice));
  b.classList.toggle('bg-primary', state.voice);
  b.classList.toggle('text-on-primary', state.voice);
  b.classList.toggle('border-primary', state.voice);
  b.classList.toggle('bg-surface', !state.voice);
  b.classList.toggle('text-on-surface', !state.voice);
  b.classList.toggle('border-outline', !state.voice);
}
$('voice-toggle').addEventListener('click', () => {
  state.voice = !state.voice;
  save();
  paintVoiceToggle();
  if (state.voice) say(howToText());
  else if ('speechSynthesis' in window) speechSynthesis.cancel();
});

$('welcome-tap').addEventListener('click', () => {
  state.voice = true;
  save();
  go('language');
});
$('lang-continue').addEventListener('click', () => {
  if (!state.langChosen && !state.started) {
    askLanguage();
    return;
  }
  state.started = true;
  save();
  go('home');
});
ENTER.welcome = () => {};
ENTER.language = () => paintLangPills();

function paintLangPills() {
  for (const pill of document.querySelectorAll('.lang-pill')) {
    const on = Boolean(state.langChosen || state.started) && pill.dataset.lang === state.lang;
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
  const chosen = Boolean(state.langChosen || state.started);
  $('lang-continue').classList.toggle('opacity-50', !chosen);
  $('lang-continue').setAttribute('aria-disabled', String(!chosen));
}
const STEPS = [
  { screen: 'speak', icon: 'mic', label: 'step1' },
  { screen: 'questions', icon: 'help', label: 'step2' },
  { screen: 'review', icon: 'check_circle', label: 'step3' },
  { screen: 'print', icon: 'print', label: 'step4' },
];
function paintStepper(name) {
  const at = STEPS.findIndex((st) => st.screen === name);
  if (at < 0) return;
  const header = document.querySelector(`[data-screen="${name}"] header`);
  const label = header && header.querySelector('[data-i18n^="step"]');
  if (!label) return;
  const pill = label.parentElement;
  if (!pill.dataset.stepper) {
    pill.dataset.stepper = '';
    pill.className = 'flex items-center gap-gutter-xs';
    label.className = 'sr-only';
    if (name !== 'speak') {
      const home = button('w-12 min-h-12 bg-surface text-primary border-2 border-primary rounded-md inline-flex items-center justify-center active:bg-surface-muted focus-visible:outline focus-visible:outline-4 focus-visible:outline-accent', () => go('home'), icon('home'));
      home.dataset.home = '';
      header.querySelector('[data-go]').after(home);
    }
    const back = header.querySelector('[data-go] span');
    if (back) back.classList.add('max-[400px]:sr-only');
  }
  const home = header.querySelector('[data-home]');
  if (home) home.setAttribute('aria-label', t('goHome'));
  const dots = STEPS.map((st, i) => {
    const done = i < at;
    const now = i === at;
    const cls = now
      ? 'bg-primary text-on-primary border-primary'
      : done
        ? 'bg-success text-on-success border-success'
        : 'bg-surface text-outline-strong border-outline';
    const dot = el('span', `w-9 h-9 rounded-full border-2 ${cls} inline-flex items-center justify-center`, icon(done ? 'check_circle' : st.icon, 'text-label-lg'));
    dot.title = t(st.label);
    if (now) dot.setAttribute('aria-current', 'step');
    return i ? [el('span', `w-2 h-1 ${done || now ? 'bg-success' : 'bg-outline'}`), dot] : [dot];
  }).flat();
  pill.replaceChildren(label, ...dots);
}

function paintLetterTitle(name) {
  const scr = document.querySelector(`[data-screen="${name}"] main`);
  if (!scr) return;
  let chip = scr.querySelector('[data-letter-title]');
  if (!NEEDS_LETTER.includes(name) || !state.type) {
    if (chip) chip.hidden = true;
    return;
  }
  if (!chip) {
    chip = el('p', 'self-start min-h-11 px-gutter-md py-gutter-xs bg-surface-muted border-2 border-outline rounded-full font-label text-label-md text-on-surface inline-flex items-center gap-gutter-xs');
    chip.dataset.letterTitle = '';
    scr.prepend(chip);
  }
  chip.hidden = false;
  chip.replaceChildren(icon(LETTER_TYPES[state.type].icon, 'text-title-lg text-primary'), el('span', '', LETTER_TYPES[state.type].title[state.lang]));
}

function paintTypeCards() {
  const box = $('type-cards');
  const resume = letterInProgress()
    ? button(
        'w-full min-h-14 bg-info-banner text-on-surface border-4 border-accent rounded-md p-gutter-md flex items-center gap-gutter-md text-left md:col-span-2 active:bg-surface-muted focus-visible:outline focus-visible:outline-4 focus-visible:outline-primary',
        () => go(resumeScreen()),
        icon('arrow_forward', 'text-headline-md text-primary'),
        el('span', 'font-title text-title-lg text-on-surface', t('continueLetter', { title: LETTER_TYPES[state.type].title[state.lang] })),
      )
    : null;
  box.replaceChildren(
    ...(resume ? [resume] : []),
    ...TYPE_KEYS.map((type) =>
      button(
        'w-full min-h-14 bg-surface text-on-surface border-2 border-outline rounded-md p-gutter-md flex items-center gap-gutter-md text-left active:border-4 active:border-primary active:bg-surface-muted focus-visible:outline focus-visible:outline-4 focus-visible:outline-primary',
        () => startLetter(type, homeSpeech),
        icon(LETTER_TYPES[type].icon, 'text-headline-md text-primary'),
        el('span', 'font-title text-title-lg text-on-surface', LETTER_TYPES[type].title[state.lang]),
      ),
    ),
  );
}
function letterInProgress() {
  return Boolean(state.type) && (Boolean(state.speech || state.typed) || Object.entries(state.facts || {}).some(([k, f]) => k !== 'letter_date' && hasValue(f)));
}

function resumeScreen() {
  if (state.approved) return 'print';
  if (state.queue.length && state.qi < state.queue.length) return 'questions';
  return Object.entries(state.facts || {}).some(([k, f]) => k !== 'letter_date' && hasValue(f)) ? 'review' : 'speak';
}

function startLetter(type, speech = '') {
  if (letterInProgress() && !state.counted && !window.confirm(t('confirmNew'))) return false;
  state = { ...freshState(), ...prefs(), type, speech, facts: { letter_date: letterDateFact() } };
  updatedLines = new Set();
  homeSpeech = '';
  save();
  go('speak');
  if (speech) runFindDetails({ spoken: speech });
  return true;
}

let homeSpeech = '';
let homeRec = null;
function paintHomeMic(listening) {
  $('home-ring').hidden = !listening;
  $('home-mic').setAttribute('aria-pressed', String(listening));
  $('home-mic-icon').setAttribute('href', listening ? '#i-graphic_eq' : '#i-mic');
  $('home-mic-label').textContent = t(listening ? 'tapToStop' : 'tapAndSpeak');
}
$('home-mic').addEventListener('click', () => {
  if (homeRec) {
    homeRec.stop();
    return;
  }
  $('home-pick').hidden = true;
  homeRec = listen({
    continuous: true,
    onText: (text) => {
      $('home-heard').hidden = false;
      $('home-heard').textContent = `“${text}”`;
    },
    onEnd: (text) => {
      homeRec = null;
      paintHomeMic(false);
      if (!text.trim()) return;
      homeSpeech = text.trim();
      const { id, choices } = pickForm(homeSpeech);
      if (id) {
        startLetter(id, homeSpeech);
        return;
      }
      const title = (type) => LETTER_TYPES[type].title[state.lang];
      $('home-pick').replaceChildren(
        el('p', '', t('pickLetter')),
        ...choices.map((type) =>
          button(
            'w-full min-h-14 bg-surface text-on-surface border-2 border-primary rounded-md p-gutter-sm flex items-center gap-gutter-md text-left active:bg-surface-muted focus-visible:outline focus-visible:outline-4 focus-visible:outline-primary',
            () => startLetter(type, homeSpeech),
            icon(LETTER_TYPES[type].icon, 'text-headline-md text-primary'),
            el('span', 'font-title text-title-lg text-on-surface', title(type)),
          ),
        ),
      );
      $('home-pick').hidden = false;
      sayLines([t('pickLetter'), ...choices.map(title)]);
      if (!choices.length) $('type-cards').scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    onError: (code) => {
      homeRec = null;
      paintHomeMic(false);
      $('home-pick').textContent = voiceError(code);
      $('home-pick').hidden = false;
    },
  });
  if (homeRec) paintHomeMic(true);
});
for (const pill of document.querySelectorAll('.lang-pill')) {
  pill.addEventListener('click', () => {
    state.lang = pill.dataset.lang;
    state.langChosen = true;
    save();
    applyStatic(state.lang);
    paintLangPills();
    paintTypeCards();
    paintLogo(state.lang);
    state.started = true;
    save();
    go('home');
  });
}
$('try-demo').addEventListener('click', () => {
  startLetter('pension');
  playDemo();
});
let llmStatus = null;
function paintStatus() {
  if (!llmStatus) return;
  $('llm-status').textContent = llmStatus.down
    ? t('serverDown')
    : llmStatus.enabled
      ? t('aiMode', { provider: PROVIDER_NAMES[llmStatus.provider] || llmStatus.provider })
      : t('simpleMode');
}
ENTER.home = () => {
  if (homeRec) homeRec.abort();
  homeRec = null;
  paintHomeMic(false);
  $('home-heard').hidden = !homeSpeech;
  $('home-heard').textContent = homeSpeech ? `“${homeSpeech}”` : '';
  $('home-pick').hidden = true;
  paintTypeCards();
  paintVoiceToggle();
  paintStatus();
  paintMyLetters();
};

const MIC = {
  idle: { icon: 'mic', label: 'tapAndSpeak', status: 'statusReady' },
  listening: { icon: 'graphic_eq', label: 'tapToStop', status: 'statusLive' },
  finding: { icon: 'hourglass_top', label: 'findingDetails', status: 'statusChecking' },
};
let micState = 'idle';
function setMic(s) {
  micState = s;
  $('speak-ring').hidden = s !== 'listening';
  $('speak-finding').hidden = s !== 'finding';
  $('speak-mic-icon').setAttribute('href', `#i-${MIC[s].icon}`);
  $('speak-mic-label').textContent = t(MIC[s].label);
  $('speak-mic').setAttribute('aria-pressed', String(s === 'listening'));
  $('speak-mic').disabled = s === 'finding';
  $('transcript-status').textContent = t(MIC[s].status);
}
function showTranscript(text) {
  const p = $('transcript-text');
  p.textContent = text ? `“${text}”` : t('wordsAppear');
  p.classList.toggle('opacity-75', !text);
}
function paintChips() {
  const { found, total } = progress(state.type, state.facts);
  const pct = total ? Math.round((found / total) * 100) : 0;
  $('details-heading').textContent = t('detailsFound', { found, total });
  $('details-percent').textContent = `${pct}%`;
  $('details-bar').setAttribute('aria-valuenow', String(found));
  $('details-bar').setAttribute('aria-valuemax', String(total));
  $('details-bar-fill').style.width = `${pct}%`;
  const heard = Boolean(heardText().trim()) || found > 0;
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
      const optional = f.required ? '' : ` ${t('optional')}`;
      if (!heard) {
        return el(
          'span',
          'min-h-10 px-gutter-md py-gutter-xs bg-surface-muted text-on-surface border-2 border-outline rounded-full font-label text-label-sm inline-flex items-center gap-gutter-xs',
          el('span', '', `${label}${optional}`),
        );
      }
      return el(
        'span',
        'min-h-10 px-gutter-md py-gutter-xs bg-blank-fill text-on-blank-fill border-2 border-dashed border-blank-border rounded-sm font-label text-label-sm inline-flex items-center gap-gutter-xs',
        el('span', '', `${t('blankWord')}: ${label}${optional}`),
      );
    }),
  );
}
const KEEP_SOURCES = ['answer', 'voice-fix'];

let pending = [];
let echo = '';

function detailsSaid() {
  return fieldsFor(state.type)
    .filter((f) => hasValue(state.facts[f.key]))
    .map((f) => `${f.label[state.lang]}: ${state.facts[f.key].value}`);
}

function missingLabels() {
  return fieldsFor(state.type)
    .filter((f) => f.required && !hasValue(state.facts[f.key]))
    .map((f) => f.label[state.lang]);
}

function storyLines() {
  const found = detailsSaid();
  const missing = missingLabels();
  const title = LETTER_TYPES[state.type].title[state.lang];
  return [
    found.length ? t('understood', { title, list: found.join(', ') }) : '',
    missing.length ? t('stillNeeded', { list: missing.join(', ') }) : t('allFound'),
  ].filter(Boolean);
}

function sayLines(lines) {
  speakAll(lines.filter(Boolean).map((text) => ({ text, lang: state.lang })));
}

async function runFindDetails({ spoken = '' } = {}) {
  setMic('finding');
  const { facts = {}, notice: message, blocked = [], mode } = await findDetails(heardText());
  const seen = new Set((state.blocked || []).map((b) => `${b.key}|${b.value}`));
  state.blocked = [...(state.blocked || []), ...blocked.filter((b) => !seen.has(`${b.key}|${b.value}`))];
  if (mode === 'llm') state.aiUsed = true;
  let added = 0;
  for (const [key, f] of Object.entries(facts)) {
    const current = state.facts[key];
    if (!hasValue(f) || (current && KEEP_SOURCES.includes(current.source))) continue;
    if (!current || current.value !== f.value) added += 1;
    state.facts[key] = f;
  }
  state.facts = groundFacts(state.facts, heardText()).facts;
  save();
  setMic('idle');
  paintChips();
  if (message) notice(t('aiFailed'));
  const understood = Object.values(facts).some(hasValue);
  if ((spoken || state.typed) && !understood) {
    showSpeakError('unclear');
    say(voiceError('unclear'));
    return false;
  }
  if (handsFree() && spoken) {
    say(t('gotItAuto'));
    afterSpeech('speak', () => {
      if ($('form-switch').hidden) $('speak-continue').click();
    });
  } else if (state.voice) say(t('gotIt'));
  return true;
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
$('start-again').addEventListener('click', () => {
  stopListening();
  state.speech = '';
  state.typed = '';
  state.answers = [];
  state.facts = { letter_date: state.facts.letter_date || letterDateFact() };
  updatedLines = new Set();
  save();
  $('manual-text').value = '';
  $('speak-voice-error').hidden = true;
  setMic('idle');
  showTranscript('');
  paintChips();
  say(`${t('speakTitle')}. ${t('speakHint')}`);
});
$('type-instead').addEventListener('click', () => {
  const box = $('type-box');
  box.hidden = !box.hidden;
  $('type-instead').setAttribute('aria-expanded', String(!box.hidden));
});
$('speak-continue').addEventListener('click', async () => {
  const typed = $('manual-text').value.trim();
  let readNow = false;
  if (typed !== state.typed) {
    state.typed = typed;
    const ok = await runFindDetails();
    readNow = true;
    if (!ok && !state.speech) return;
  }
  const other = !state.formChecked && suggestForm(heardText(), state.type);
  if (other) {
    showFormSwitch(other);
    return;
  }
  $('form-switch').hidden = true;
  state.queue = missingRequired(state.type, state.facts);
  state.qi = 0;
  save();
  pending = [];
  echo = '';
  go(state.queue.length ? 'questions' : 'review');
});
function showFormSwitch(other) {
  const title = (id) => LETTER_TYPES[id].title[state.lang];
  $('form-switch-text').textContent = t('formSwitch', { title: title(other) });
  $('form-switch-yes').textContent = t('formSwitchYes');
  $('form-switch-no').textContent = t('formSwitchNo', { title: title(state.type) });
  $('form-switch').hidden = false;
  $('form-switch').dataset.other = other;
  say(t('formSwitch', { title: title(other) }));
}
$('form-switch-yes').addEventListener('click', async () => {
  state.type = $('form-switch').dataset.other;
  state.facts = {};
  state.formChecked = true;
  $('form-switch').hidden = true;
  paintStatus();
  await runFindDetails();
  $('speak-continue').click();
});
$('form-switch-no').addEventListener('click', () => {
  state.formChecked = true;
  $('form-switch').hidden = true;
  $('speak-continue').click();
});
ENTER.speak = () => {
  $('form-switch').hidden = true;
  setMic('idle');
  $('speak-voice-error').hidden = true;
  $('manual-text').value = state.typed;
  $('type-box').hidden = !state.typed;
  showTranscript(state.speech);
  paintChips();
  if (!navigator.onLine) showSpeakError('network');
};

function currentField() {
  const key = state.queue[state.qi];
  return fieldsFor(state.type).find((f) => f.key === key);
}
function setAnswerMic(listening) {
  $('answer-ring').hidden = !listening;
  $('answer-mic-icon').setAttribute('href', `#i-${listening ? 'graphic_eq' : 'mic'}`);
  $('answer-mic-label').textContent = listening ? t('stop') : t('speakBtn');
  $('answer-mic').setAttribute('aria-pressed', String(listening));
}
function nextQuestion(answer) {
  stopListening();
  const f = currentField();
  if (!f || location.hash !== '#questions') return;
  if (isDontKnow(answer)) answer = '';
  const found = answer ? valueFromAnswer(f.key, answer, state.type) : null;
  if (answer && !found) {
    $('answer-input').value = '';
    $('answer-voice-error-text').textContent = voiceError('unclear');
    $('answer-voice-error').hidden = false;
    sayLines([voiceError('unclear'), f.question[state.lang]]);
    autoListenForAnswer();
    return;
  }
  autoTries = 0;
  if (found) {
    state.facts[f.key] = found;
    state.answers.push(answer);
  }
  echo = found ? t('youAnswered', { answer: found.value }) : '';
  state.qi += 1;
  save();
  if (state.qi >= state.queue.length) go('review');
  else ENTER.questions();
}
let autoTries = 0;
function listenForAnswer(auto = false) {
  $('answer-voice-error').hidden = true;
  const rec = listen({
    continuous: false,
    onText: (text) => {
      $('answer-input').value = text;
      $('type-answer-box').hidden = false;
    },
    onEnd: (text) => {
      setAnswerMic(false);
      if (auto && text.trim() && location.hash === '#questions') nextQuestion(text.trim());
    },
    onError: (code) => {
      setAnswerMic(false);
      $('answer-voice-error-text').textContent = voiceError(code);
      $('answer-voice-error').hidden = false;
      if (code === 'unsupported' || code === 'not-allowed' || code === 'network') $('type-answer-box').hidden = false;
    },
  });
  if (rec) setAnswerMic(true);
}
function autoListenForAnswer() {
  if (!handsFree() || autoTries >= 2) return;
  autoTries += 1;
  afterSpeech('questions', () => listenForAnswer(true));
}
$('answer-mic').addEventListener('click', () => {
  if (activeRec) {
    activeRec.stop();
    return;
  }
  listenForAnswer(false);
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
  $('question-count').textContent = t('questionCount', { n: state.qi + 1, total: n });
  $('question-title').textContent = n === 1 ? t('oneQuestion') : t('fewQuestions');
  $('question-heading').textContent = f.question[state.lang];
  $('answer-label').textContent = f.label[state.lang];
  $('answer-input').value = '';
  $('type-answer-box').hidden = true;
  $('answer-voice-error').hidden = true;
  setAnswerMic(false);
  resetPhotoAnswer();
  $('answer-echo').textContent = echo;
  $('answer-echo').hidden = !echo;
  sayLines([...pending, f.question[state.lang]]);
  pending = [];
  autoTries = 0;
  autoListenForAnswer();
};

function currentLetter(lang = state.lang) {
  const facts = { ...state.facts, letter_date: state.facts.letter_date || letterDateFact() };
  const built = buildLetter(state.type, lang, facts);
  return validateLetter(built, facts, heardText()).letter;
}
function labelFor(key) {
  const f = fieldsFor(state.type).find((x) => x.key === key);
  if (!f && key === 'first_letter_date') return t('firstLetterDate');
  return f ? f.label[state.lang] : key;
}

function applyFix(key, text) {
  const parsed = parseFix(text, { type: state.type, targetKey: key });
  if (!parsed) {
    notice(voiceError('not-understood'));
    say(voiceError('not-understood'));
    return false;
  }
  const before = currentLetter();
  state.facts[parsed.key] = parsed.fact;
  state.approved = false;
  state.answers.push(text);
  save();
  const facts = { ...state.facts, letter_date: state.facts.letter_date || letterDateFact() };
  updatedLines = new Set(rebuildForFact(before, facts, parsed.key).changed);
  return true;
}

function showTyping(cardIds, key) {
  const typed = $('fix-input') ? $('fix-input').value : '';
  paintReview({ typing: cardIds, key });
  if ($('fix-input')) {
    $('fix-input').value = typed;
    $('fix-input').focus();
  }
}

function saveTypedFix(key) {
  const text = ($('fix-input') ? $('fix-input').value : '').trim();
  if (!text) return;
  stopListening();
  applyFix(key, text);
  paintReview();
}

function typeFixRow(key) {
  const input = Object.assign(
    el('input', 'flex-1 min-w-0 min-h-14 bg-surface text-on-surface border-2 border-outline rounded-md px-gutter-md font-body text-body-md focus:border-primary focus:ring-0'),
    { type: 'text', id: 'fix-input', maxLength: 200, autocomplete: 'off', placeholder: key ? labelFor(key) : t('typeFixAny') },
  );
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') saveTypedFix(key);
  });
  const label = el('label', 'font-label text-label-md text-on-surface', t('typeFix'));
  label.htmlFor = 'fix-input';
  return el(
    'div',
    'flex flex-col gap-gutter-xs',
    label,
    el(
      'div',
      'flex gap-gutter-sm',
      input,
      button(BTN_FIX, () => saveTypedFix(key), icon('check_circle'), el('span', '', t('saveFix'))),
    ),
  );
}

function fixDetail(key, cardIds) {
  stopListening();
  if (!Recognition) {
    showTyping(cardIds, key);
    return;
  }
  paintReview({ listening: cardIds, key });
  listen({
    continuous: false,
    onText: () => {},
    onEnd: (text) => {
      if (!text.trim()) {
        showTyping(cardIds, key);
        return;
      }
      applyFix(key, text.trim());
      paintReview();
    },
    onError: (code) => {
      showTyping(cardIds, key);
      notice(voiceError(code === 'no-speech' ? 'unclear' : code));
    },
  });
}

function lineContent(line, cardIds) {
  return line.segments.map((seg) => {
    if (seg.type === 'text') return seg.text;
    if (seg.type === 'fact') {
      return button(FACT_BTN, () => fixDetail(seg.key, cardIds), factForLetter(seg.key, seg.value, state.lang));
    }
    const blank = button(BLANK_BTN, () => fixDetail(seg.key, cardIds), icon('mic', 'text-label-md'), el('span', '', t('blankWord')));
    blank.setAttribute('aria-label', `${t('blankWord')} ${seg.key ? labelFor(seg.key) : ''}`.trim());
    if (!seg.key) blank.disabled = true;
    return blank;
  });
}

let shownQuotes = new Set();

function quoteBox(sources, listening, lineText = '') {
  const all = [...new Set(sources.map((s) => s.quote.trim()))];
  const quotes = all
    .filter((q) => !all.some((o) => o !== q && o.includes(q)))
    .filter((q) => listening || (!shownQuotes.has(q) && !lineText.includes(q)));
  quotes.forEach((q) => shownQuotes.add(q));
  if (!quotes.length && !listening) return null;
  return el(
    'div',
    listening ? 'bg-surface border-2 border-outline rounded-sm p-gutter-sm flex flex-col gap-gutter-xs' : 'flex flex-col gap-gutter-xs',
    quotes.map((q) => {
      const photo = q.startsWith('📷');
      const text = el('p', 'font-body text-label-md text-on-surface opacity-80 line-clamp-2', photo ? t('fromPhoto', { q: q.replace('📷', '').trim() }) : t('youSaid', { q }));
      text.addEventListener('click', () => text.classList.toggle('line-clamp-2'));
      return el('div', 'flex items-start gap-gutter-xs', icon(photo ? 'photo_camera' : 'mic', 'text-title-lg text-primary'), text);
    }),
    listening && el('p', 'font-label text-label-sm text-outline-strong', t('sayCorrect')),
  );
}

function wordsCard({ ids, lines, body, readText, view }) {
  const listening = view.listening && ids.some((id) => view.listening.includes(id));
  const typing = !listening && view.typing && ids.some((id) => view.typing.includes(id));
  const updated = !listening && ids.some((id) => updatedLines.has(id));
  const keys = [...new Set(lines.flatMap((l) => l.keys))];
  const missing = [...new Set(lines.flatMap((l) => l.missing).filter(Boolean))];
  const sources = lines.flatMap((l) => l.sources);
  const fixKey = missing[0] || (keys.length === 1 ? keys[0] : null);

  let cardClass = 'bg-surface border-2 border-outline';
  if (listening || typing) cardClass = 'bg-info-banner border-4 border-accent';
  else if (updated) cardClass = 'bg-surface border-4 border-success';

  let top = null;
  if (listening) {
    top = el('span', 'font-label text-label-sm text-outline-strong inline-flex items-center gap-gutter-xs', icon('mic'), view.key ? t('listeningFix', { label: labelFor(view.key) }) : t('listening'));
  } else if (typing) {
    top = el('span', 'font-label text-label-sm text-outline-strong inline-flex items-center gap-gutter-xs', icon('keyboard'), t('typeFix'));
  } else if (updated) {
    top = el(
      'span',
      'min-h-8 px-gutter-sm py-gutter-xs bg-success-tint text-on-success-tint border-2 border-success rounded-full font-label text-label-sm inline-flex items-center gap-gutter-xs',
      icon('check_circle', 'text-label-lg text-success'),
      el('span', '', t('updated')),
    );
  }
  const fixBtn = listening
    ? button(`${BTN_LISTENING} flex-1`, () => activeRec && activeRec.stop(), icon('stop_circle'), el('span', '', t('listening')))
    : button(`${BTN_FIX} flex-1`, () => fixDetail(fixKey, ids), icon('mic'), el('span', '', t('fixByVoice')));
  if (listening) fixBtn.setAttribute('aria-pressed', 'true');

  return el(
    'article',
    `w-full ${cardClass} text-on-surface rounded-md p-gutter-md flex flex-col gap-gutter-sm`,
    top && el('div', 'flex items-center justify-between gap-gutter-sm', top),
    body,
    quoteBox(sources, listening, lines.map((l) => l.text).join(' ')),
    (listening || typing) && typeFixRow(view.key),
    el('footer', 'flex items-stretch gap-gutter-sm', readIconButton(readText), fixBtn),
  );
}

function readIconButton(text) {
  const b = button(`${BTN_READ} shrink-0 w-14 justify-center`, () => say(text), icon('volume_up'));
  b.setAttribute('aria-label', t('readAloud'));
  b.title = t('readAloud');
  return b;
}

function standardCard(line) {
  return el('p', 'w-full px-gutter-md font-body text-body-md text-on-background opacity-70', line.text);
}

function withoutPrefix(line) {
  const [first, ...rest] = line.segments;
  const prefix = /^[^:：]{1,20}[:：]\s*/u;
  if (!first || first.type !== 'text' || !prefix.test(first.text)) return line;
  const text = first.text.replace(prefix, '');
  return { ...line, segments: text ? [{ ...first, text }, ...rest] : rest };
}

function paintReview(view = {}) {
  shownQuotes = new Set();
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
        el('p', 'font-label text-label-sm text-primary', t('fromAddress')),
        ['from', 'address'].filter((id) => byId[id]).map((id) => el('p', 'font-body text-body-md text-on-surface leading-relaxed', lineContent(withoutPrefix(byId[id]), headIds))),
      ),
      byId.to && el(
        'div',
        'flex flex-col gap-gutter-xs',
        el('p', 'font-label text-label-sm text-primary', t('to')),
        el('p', 'font-body text-body-md text-on-surface leading-relaxed', lineContent(withoutPrefix(byId.to), headIds)),
      ),
    ),
  );

  const cards = [
    wordsCard({ ids: headIds, lines: headLines, body: headBody, readText: [...headLines, date].filter(Boolean).map(spoken).join(' '), view }),
  ];
  for (const line of letter.lines) {
    if (headIds.includes(line.id) || line.id === 'date') continue;
    if (!line.keys.length && !line.segments.some((s) => s.type === 'blank')) {
      cards.push(standardCard(line));
      continue;
    }
    const body = el('p', 'font-body text-body-lg text-on-surface leading-relaxed', lineContent(line, [line.id]));
    cards.push(wordsCard({ ids: [line.id], lines: [line], body, readText: spoken(line), view }));
  }
  $('review-cards').replaceChildren(...cards);
}
function factSource(f) {
  if (String(f.quote || '').startsWith('📷')) return 'byPhoto';
  if (f.source === 'voice-fix') return 'byFix';
  if (f.source === 'answer') return 'byAnswer';
  return { ai: 'byAI', both: 'byBoth' }[f.by] || 'byRules';
}
function paintProof() {
  const panel = $('proof-panel');
  const keys = fieldsFor(state.type).map((f) => f.key).filter((k) => hasValue(state.facts[k]));
  const rows = keys.map((k) => {
    const f = state.facts[k];
    return el(
      'div',
      'border-b-2 border-outline pb-gutter-sm flex flex-col gap-gutter-xs',
      el('p', 'font-label text-label-md text-on-surface', `${labelFor(k)}: `, el('b', '', f.value)),
      el('p', 'font-label text-label-sm text-primary inline-flex items-center gap-gutter-xs', icon('check_circle', 'text-label-lg text-success'), t(factSource(f))),
      f.quote && el('p', 'font-body text-label-sm text-on-surface opacity-80', t('youSaid', { q: String(f.quote).replace('📷', '').trim() })),
    );
  });
  const blocked = state.blocked || [];
  panel.replaceChildren(
    el('p', 'font-title text-title-lg text-on-surface', t('proofTitle')),
    ...rows,
    el('p', 'font-label text-label-md text-on-surface inline-flex items-center gap-gutter-xs', icon('error', 'text-title-lg text-accent'), t('proofBlocked', { n: blocked.length })),
    ...(blocked.length
      ? blocked.map((b) => el('p', 'font-body text-label-sm text-on-surface pl-gutter-md', `${labelFor(b.key)}: “${b.value}” – ${t('proofBlockedWhy')}`))
      : [el('p', 'font-body text-label-sm text-on-surface pl-gutter-md', state.aiUsed ? t('proofNoBlocked') : t('proofNoAI'))]),
    el('p', 'font-body text-label-sm text-on-surface opacity-80', t('proofFixed')),
  );
}
$('proof-toggle').addEventListener('click', () => {
  const panel = $('proof-panel');
  panel.hidden = !panel.hidden;
  $('proof-toggle').setAttribute('aria-expanded', String(!panel.hidden));
  if (!panel.hidden) paintProof();
});
ENTER.review = () => {
  $('proof-panel').hidden = true;
  $('proof-toggle').setAttribute('aria-expanded', 'false');
  updatedLines = new Set();
  paintReview();
  paintOfficeLang();
};

const LANG_IN = {
  en: { te: 'Telugu', hi: 'Hindi', kn: 'Kannada', en: 'English' },
  te: { te: 'తెలుగు', hi: 'హిందీ', kn: 'కన్నడ', en: 'ఇంగ్లీష్' },
  hi: { te: 'तेलुगु', hi: 'हिन्दी', kn: 'कन्नड़', en: 'अंग्रेज़ी' },
  kn: { te: 'ತೆಲುಗು', hi: 'ಹಿಂದಿ', kn: 'ಕನ್ನಡ', en: 'ಇಂಗ್ಲಿಷ್' },
};
const translations = {};
const translateFailed = new Set();
let translating = false;

const SPELL_KEYS = ['name', 'student_name', 'village', 'mandal', 'district', 'office', 'date'];
const spellings = {};
let spelling = false;

async function requestSpellings(lang) {
  if (spelling || !llmStatus || !llmStatus.enabled) return;
  const values = {};
  for (const key of SPELL_KEYS) {
    const f = state.facts[key];
    if (!hasValue(f)) continue;
    const from = scriptOf(f.value);
    if (from === lang || (from === 'en' && lang === 'en') || `${lang}|${f.value}` in spellings) continue;
    if (knownWords(tidyForLetter(key, f.value), lang)) continue;
    values[key] = f.value;
  }
  if (!Object.keys(values).length) return;
  spelling = true;
  try {
    const res = await fetch('/api/spell', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ values, to: lang }),
    });
    if (!res.ok) return;
    const found = (await res.json()).values;
    for (const [key, value] of Object.entries(values)) spellings[`${lang}|${value}`] = found[key] || null;
    if (location.hash === '#print') paintPaper();
  } catch {
    return;
  } finally {
    spelling = false;
  }
}

function factForLetter(key, value, lang) {
  if (key !== 'details') return tidyForLetter(key, spellings[`${lang}|${value}`] || valueForLetter(tidyForLetter(key, value), lang));
  const from = scriptOf(value);
  if (from === lang || from === 'en') return value;
  const done = translations[`${lang}|${value}`];
  return done ? `${done} ${translate(lang, 'translatedNote', { lang: LANG_IN[lang][from], original: value })}` : value;
}

function rawPaperText(line, lang) {
  return line.segments
    .map((s) => (s.type === 'blank' ? PAPER_BLANK : s.type === 'fact' ? factForLetter(s.key, s.value, lang) : s.text))
    .join('')
    .replace(/\s(\([^()]*\))(["”])/u, '$2 $1');
}

const formals = {};
let formalizing = false;

function formalSource(line, lang) {
  const details = line.segments.find((s) => s.type === 'fact' && s.key === 'details');
  if (!details) return null;
  const from = scriptOf(details.value);
  return from === lang || (from === 'en' && lang === 'en') ? rawPaperText(line, lang) : null;
}

function paperText(line, lang = state.lang) {
  const source = formalSource(line, lang);
  const formal = source && formals[`${lang}|${source}`];
  return formal && !state.exactWords ? formal : rawPaperText(line, lang);
}

async function requestFormal(lang) {
  if (formalizing || !llmStatus || !llmStatus.enabled) return;
  const line = currentLetter(lang).lines.find((l) => formalSource(l, lang));
  const source = line && formalSource(line, lang);
  if (!source || `${lang}|${source}` in formals) return;
  formalizing = true;
  try {
    const res = await fetch('/api/formal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: source, lang }),
    });
    formals[`${lang}|${source}`] = res.ok ? (await res.json()).formal : null;
    if (location.hash === '#print') paintPaper();
  } catch {
    return;
  } finally {
    formalizing = false;
  }
}

function paintFormalNote(lang) {
  const line = currentLetter(lang).lines.find((l) => formalSource(l, lang));
  const source = line && formalSource(line, lang);
  const available = Boolean(source && formals[`${lang}|${source}`]);
  $('formal-note').hidden = !available;
  if (!available) return;
  $('formal-note-text').textContent = state.exactWords ? t('exactNote') : t('formalNote', { original: state.facts.details.value });
  $('formal-toggle').querySelector('span').textContent = t(state.exactWords ? 'useFormalWords' : 'useExactWords');
}
$('formal-toggle').addEventListener('click', () => {
  state.exactWords = !state.exactWords;
  state.approved = false;
  save();
  paintPaper();
  paintApproval();
});

async function translateDetails(lang) {
  const details = state.facts.details;
  if (!hasValue(details) || translating || !llmStatus || !llmStatus.enabled) return;
  const from = scriptOf(details.value);
  const key = `${lang}|${details.value}`;
  if (from === lang || from === 'en' || translations[key] || translateFailed.has(key)) return;
  translating = true;
  try {
    const res = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: details.value, to: lang }),
    });
    if (res.ok) translations[`${lang}|${details.value}`] = (await res.json()).translation;
    else translateFailed.add(`${lang}|${details.value}`);
  } catch {
    translateFailed.add(`${lang}|${details.value}`);
  } finally {
    translating = false;
    if (location.hash === '#print') paintPaper();
  }
}
const officeLang = () => state.officeLang || state.lang;

function paintAiNote(lang) {
  const details = state.facts.details;
  const from = hasValue(details) ? scriptOf(details.value) : lang;
  const key = hasValue(details) ? `${lang}|${details.value}` : '';
  const needs = from !== lang && from !== 'en' && !translations[key];
  $('ai-note').hidden = !(needs && (!aiOn() || translateFailed.has(key)));
}

function paintOfficeLang() {
  for (const id of ['office-lang', 'review-office-lang']) paintLangChoice($(id));
}

function paintLangChoice(box) {
  box.replaceChildren(
    ...Object.entries(LANG_NAMES).map(([code, name]) => {
      const on = code === officeLang();
      const b = button(
        `min-h-14 px-gutter-sm py-gutter-sm rounded-full font-label text-label-lg inline-flex items-center justify-center ${
          on ? 'bg-primary text-on-primary border-4 border-primary' : 'bg-surface text-on-surface border-2 border-outline'
        } focus-visible:outline focus-visible:outline-4 focus-visible:outline-accent`,
        () => {
          state.officeLang = code;
          save();
          paintOfficeLang();
          paintPaper();
        },
        name,
      );
      b.lang = code;
      b.setAttribute('aria-pressed', String(on));
      return b;
    }),
  );
}

function letterPage(lang, heading) {
  const letter = currentLetter(lang);
  const byId = Object.fromEntries(letter.lines.map((l) => [l.id, l]));
  const p = (line, cls = 'font-body text-body-md text-on-surface') => line && el('p', cls, paperText(line, lang));
  const body = letter.lines.filter((l) => l.kind === 'body');

  return [
    heading && el('p', 'font-label text-label-md text-on-surface border-b-2 border-dashed border-on-surface pb-gutter-xs', heading),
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
        el('span', 'font-label text-label-sm text-on-surface text-center', translate(lang, 'signature')),
      ),
    ),
    byId.enclosures && el('div', 'pt-gutter-sm', p(byId.enclosures, 'font-body text-body-md text-on-surface text-pretty')),
    centreName() && el('p', 'pt-gutter-sm font-label text-label-sm text-on-surface opacity-75', translate(lang, 'preparedAt', { centre: centreName() })),
  ];
}

function spoken(line) {
  return paperText(line, state.lang).replaceAll(PAPER_BLANK, '…');
}

function spokenLetter() {
  return currentLetter(state.lang).lines.map(spoken);
}

function letterAsText(lang) {
  return currentLetter(lang).lines.map((line) => paperText(line, lang)).join('\n');
}

function paintPaper() {
  const office = officeLang();
  translateDetails(office);
  paintAiNote(office);
  requestSpellings(office).then(() => office !== state.lang && requestSpellings(state.lang));
  requestFormal(office).then(() => office !== state.lang && requestFormal(state.lang));
  paintFormalNote(office);
  $('paper').lang = office;
  $('paper').replaceChildren(...letterPage(office).filter(Boolean));
  const copy = $('paper-copy');
  copy.hidden = office === state.lang;
  copy.lang = state.lang;
  copy.replaceChildren(
    ...(copy.hidden ? [] : letterPage(state.lang, t('yourCopy', { lang: LANG_NAMES[state.lang] })).filter(Boolean)),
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
const LETTERS = 'lekhak-letters';
const KEEP = 'lekhak-keep';

function keepOn() {
  try {
    return localStorage.getItem(KEEP) === '1';
  } catch {
    return false;
  }
}
function savedLetters() {
  try {
    return JSON.parse(localStorage.getItem(LETTERS)) || [];
  } catch {
    return [];
  }
}
function storeLetters(list) {
  try {
    localStorage.setItem(LETTERS, JSON.stringify(list));
  } catch {
    return;
  }
}
function keepLetter() {
  if (!keepOn() || !state.type) return;
  if (!state.savedId) {
    state.savedId = String(Date.now());
    save();
  }
  const { type, lang, officeLang, facts, speech, typed, answers, blocked, aiUsed } = state;
  const entry = { id: state.savedId, savedAt: Date.now(), type, lang, officeLang, facts, speech, typed, answers, blocked, aiUsed };
  storeLetters([entry, ...savedLetters().filter((l) => l.id !== entry.id)].slice(0, 20));
}
function paintKeep() {
  const on = keepOn();
  const b = $('keep-toggle');
  b.setAttribute('aria-pressed', String(on));
  b.classList.toggle('bg-primary', on);
  b.classList.toggle('text-on-primary', on);
  b.classList.toggle('bg-surface', !on);
  b.classList.toggle('text-primary', !on);
  $('keep-icon').setAttribute('href', on ? '#i-check_circle' : '#i-folder_open');
}
$('keep-toggle').addEventListener('click', () => {
  try {
    if (keepOn()) localStorage.removeItem(KEEP);
    else localStorage.setItem(KEEP, '1');
  } catch {
    return;
  }
  keepLetter();
  paintKeep();
});

function letterState(entry, extra = {}) {
  const { type, lang, officeLang, facts, speech = '', typed = '', answers = [], blocked = [], aiUsed = false } = entry;
  return { ...freshState(), ...prefs(), type, lang, officeLang, facts: { ...facts }, speech, typed, answers: [...answers], blocked, aiUsed, formChecked: true, ...extra };
}
function startReminder(entry, dateText) {
  const text = dateText.trim();
  if (!text) return;
  state = letterState(entry, { answers: [...(entry.answers || []), text] });
  state.facts.letter_date = letterDateFact();
  state.facts.first_letter_date = fact(text, text, 'answer');
  updatedLines = new Set();
  save();
  go('review');
}
function reminderPanel(entry) {
  const date = entry.facts.letter_date && entry.facts.letter_date.value;
  const input = el('input', 'w-full min-h-14 bg-surface text-on-surface border-2 border-outline rounded-md px-gutter-md font-body text-body-md focus:border-primary focus:ring-0');
  input.type = 'text';
  input.setAttribute('aria-label', t('reminderOther'));
  input.placeholder = t('reminderOther');
  return el(
    'div',
    'bg-info-banner border-2 border-blank-border rounded-md p-gutter-sm flex flex-col gap-gutter-sm',
    el('p', 'font-label text-label-md text-on-info-banner', t('reminderAsk')),
    date && button(`${BTN_READ} w-full`, () => startReminder(entry, date), icon('check_circle'), el('span', '', t('reminderUseDate', { date }))),
    input,
    button(`${BTN_FIX} w-full`, () => startReminder(entry, input.value), icon('notifications'), el('span', '', t('reminderGo'))),
  );
}
function paintMyLetters() {
  const list = savedLetters().filter((l) => LETTER_TYPES[l.type]);
  $('my-letters').hidden = !list.length;
  $('my-letters-list').replaceChildren(
    ...list.map((entry) => {
      const date = entry.facts.letter_date ? entry.facts.letter_date.value : new Date(entry.savedAt).toLocaleDateString('en-IN');
      const item = el('li', 'bg-surface border-2 border-outline rounded-md p-gutter-md flex flex-col gap-gutter-sm');
      const panelSlot = el('div', '');
      const reminderBtn = button(`${BTN_FIX} w-full`, () => {
        const open = panelSlot.firstChild;
        panelSlot.replaceChildren(...(open ? [] : [reminderPanel(entry)]));
        reminderBtn.setAttribute('aria-expanded', String(!open));
        if (!open) say(t('reminderAsk'));
      }, icon('notifications'), el('span', '', t('reminderBtn')));
      reminderBtn.setAttribute('aria-expanded', 'false');
      const del = button(`${BTN_FIX} w-14 justify-center shrink-0`, () => {
        if (!window.confirm(t('confirmDelete'))) return;
        storeLetters(savedLetters().filter((l) => l.id !== entry.id));
        if (state.savedId === entry.id) state.savedId = null;
        save();
        paintMyLetters();
      }, icon('delete'));
      del.setAttribute('aria-label', t('deleteLetter'));
      del.title = t('deleteLetter');
      item.append(
        el('p', 'font-title text-title-lg text-on-surface', LETTER_TYPES[entry.type].title[state.lang]),
        el('p', 'font-label text-label-sm text-on-surface tabular-nums', date),
        el(
          'div',
          'flex items-stretch gap-gutter-sm',
          button(`${BTN_READ} flex-1`, () => {
            state = letterState(entry, { savedId: entry.id, approved: true, counted: true });
            save();
            go('print');
          }, icon('description'), el('span', '', t('openLetter'))),
          del,
        ),
        reminderBtn,
        panelSlot,
      );
      return item;
    }),
  );
}

function countLetter() {
  keepLetter();
  if (state.counted || !state.type) return;
  state.counted = true;
  save();
  const facts = Object.values(state.facts).filter((f) => f && f.source !== 'system').length;
  fetch('/api/impact/letter', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ type: state.type, lang: state.lang, facts, centre: centreName() }),
  }).catch(() => {});
}

$('print-btn').addEventListener('click', () => {
  countLetter();
  $('print-notice').hidden = false;
  window.print();
  go('thanks');
});
$('read-full').addEventListener('click', () => sayLines(spokenLetter()));
$('share-btn').addEventListener('click', async () => {
  const text = letterAsText(officeLang());
  try {
    if (navigator.share) {
      await navigator.share({ title: 'Lekhak', text });
      countLetter();
      go('thanks');
      return;
    }
    await navigator.clipboard.writeText(text);
    notice(t('copied'));
    countLetter();
    go('thanks');
  } catch (err) {
    if (err && err.name === 'AbortError') return;
    notice(t('shareFailed'));
  }
});
const EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;

function emailUrl(to, me, lang) {
  const letter = currentLetter(lang);
  const subjectLine = letter.lines.find((l) => l.id === 'subject');
  const subject = subjectLine ? paperText(subjectLine, lang).replace(/^[^:：]{1,20}[:：]\s*/u, '') : '';
  const body = letterAsText(lang).replace(/\r?\n/g, '\r\n');
  const params = [me && to ? `cc=${encodeURIComponent(me)}` : '', `subject=${encodeURIComponent(subject)}`, `body=${encodeURIComponent(body)}`];
  return `mailto:${encodeURIComponent(to || me)}?${params.filter(Boolean).join('&')}`;
}
$('email-toggle').addEventListener('click', () => {
  const box = $('email-box');
  box.hidden = !box.hidden;
  $('email-toggle').setAttribute('aria-expanded', String(!box.hidden));
  if (box.hidden) return;
  $('email-to').value = state.officeEmail || '';
  $('email-me').value = state.myEmail || '';
  $('email-error').hidden = true;
  $('email-to').focus();
});
$('email-send').addEventListener('click', () => {
  const to = $('email-to').value.trim();
  const me = $('email-me').value.trim();
  const bad = (to && !EMAIL.test(to)) || (me && !EMAIL.test(me)) || (!to && !me);
  $('email-error').hidden = !bad;
  if (bad) {
    $('email-error').textContent = t('emailBad');
    (to && EMAIL.test(to) ? $('email-me') : $('email-to')).focus();
    return;
  }
  state.officeEmail = to;
  state.myEmail = me;
  save();
  const link = document.createElement('a');
  link.href = emailUrl(to, me, officeLang());
  link.click();
  countLetter();
  notice(t('emailOpened'));
});

$('new-letter').addEventListener('click', () => {
  if (!state.counted && Object.values(state.facts).some(hasValue) && !window.confirm(t('confirmNew'))) return;
  state = { ...freshState(), ...prefs() };
  save();
  go('home');
});
function paintApproval() {
  $('approve-box').hidden = Boolean(state.approved);
  $('approved-note').hidden = !state.approved;
}
$('approve-yes').addEventListener('click', () => {
  countLetter();
  state.approved = true;
  save();
  paintApproval();
  say(t('approvedSay'));
  askPrintOrShare();
});

const SAY_PRINT = /print|prints|ప్రింట్|ప్రింటు|प्रिंट|छाप|ಪ್ರಿಂಟ್|ಮುದ್ರಿಸ/iu;
const SAY_SHARE = /share|whatsapp|send|షేర్|వాట్సాప్|పంపు|शेयर|व्हाट्सऐप|भेज|ಶೇರ್|ವಾಟ್ಸಾಪ್|ಕಳುಹಿಸ/iu;
function askPrintOrShare() {
  if (!handsFree()) return;
  afterSpeech('print', () => {
    say(t('sayPrintShare'));
    afterSpeech('print', () => {
      listen({
        continuous: false,
        onText: () => {},
        onEnd: (text) => {
          if (location.hash !== '#print') return;
          if (SAY_PRINT.test(text)) $('print-btn').click();
          else if (SAY_SHARE.test(text)) {
            const b = $('share-btn');
            b.classList.add('ring-4', 'ring-accent');
            b.focus();
            say(t('tapShare'));
          }
        },
        onError: () => {},
      });
    });
  });
}
$('approve-no').addEventListener('click', () => go('review'));
function missingText() {
  const missing = currentLetter().missing.filter(Boolean);
  return missing.length ? t('missingWarn', { n: missing.length, list: missing.map(labelFor).join(', ') }) : '';
}
function paintMissing() {
  const text = missingText();
  $('missing-box').hidden = !text;
  $('missing-text').textContent = text;
}
$('missing-add').addEventListener('click', () => {
  state.queue = currentLetter().missing.filter(Boolean);
  state.qi = 0;
  state.approved = false;
  save();
  echo = '';
  go('questions');
});
function centreName() {
  try {
    return (localStorage.getItem('lekhak-centre') || '').trim();
  } catch {
    return '';
  }
}
$('centre-name').addEventListener('change', () => {
  try {
    localStorage.setItem('lekhak-centre', $('centre-name').value.trim().slice(0, 60));
  } catch {}
  paintPaper();
});

ENTER.print = () => {
  $('centre-name').value = centreName();
  $('print-notice').hidden = true;
  if (!navigator.share) $('share-btn').querySelector('span').textContent = t('copyLetter');
  paintOfficeLang();
  paintPaper();
  paintApproval();
  paintMissing();
  paintKeep();
  if (autoApprove) {
    autoApprove = false;
    if (!state.approved) $('approve-yes').click();
  }
};

let thanksTimer = null;

function leaveThanks() {
  clearInterval(thanksTimer);
  go('home');
}
$('thanks-home').addEventListener('click', leaveThanks);
ENTER.thanks = () => {
  const logo = document.querySelector('#loading svg.logo');
  if (logo && !$('thanks-logo').firstChild) $('thanks-logo').append(logo.cloneNode(true));
  paintLogo(state.lang);
  let left = 15;
  $('thanks-count').textContent = t('goingHome', { n: left });
  thanksTimer = setInterval(() => {
    left -= 1;
    if (left <= 0) leaveThanks();
    else $('thanks-count').textContent = t('goingHome', { n: left });
  }, 1000);
};

(async function init() {
  try {
    const res = await fetch('/api/status');
    llmStatus = (await res.json()).llm;
  } catch {
    llmStatus = { down: true };
  }
  paintStatus();
  paintPrivacy();
  if (location.hash === '#questions') resetPhotoAnswer();
  if (location.hash === '#print') paintPaper();
})();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      await navigator.serviceWorker.register('/sw.js');
      const ready = await navigator.serviceWorker.ready;
      const loaded = performance.getEntriesByType('resource').map((r) => r.name);
      const fonts = ['NotoSans', 'NotoSansTelugu', 'NotoSansDevanagari'].map((f) => `/fonts/${f}.woff2`);
      const urls = ['/', ...loaded.filter((u) => u.startsWith(location.origin) && !u.includes('/api/')), ...fonts];
      ready.active.postMessage({ cache: [...new Set(urls)] });
    } catch {
      return;
    }
  });
}
window.addEventListener('offline', () => {
  notice(t('err-network'));
  if (location.hash === '#speak') openTypeBox();
});

const READ_PRIMARY =
  'w-full min-h-14 px-gutter-lg py-gutter-md bg-primary text-on-primary border-2 border-primary rounded-md font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm active:opacity-90 focus-visible:outline focus-visible:outline-4 focus-visible:outline-accent';
const READ_SECONDARY =
  'w-full min-h-14 px-gutter-md bg-surface text-primary border-2 border-primary rounded-md font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm active:border-4 active:bg-surface-muted focus-visible:outline focus-visible:outline-4 focus-visible:outline-primary';
let reading = false;

function resetRead() {
  $('read-preview').hidden = true;
  $('read-preview').removeAttribute('src');
  $('read-status').hidden = true;
  $('read-result').hidden = true;
  $('read-result').replaceChildren();
  $('read-photo').value = '';
}

ENTER.read = () => {
  if (!reading) resetRead();
};

async function shrinkPhoto(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.85);
}

function readStatus(text, busy = false) {
  $('read-status').hidden = !text;
  $('read-status').replaceChildren(...(busy ? [icon('progress_activity', 'text-title-lg text-accent animate-spin')] : []), text || '');
}

const checkNumbers = (r) => (r.unchecked.length ? t('readCheckNumbers', { nums: r.unchecked.join(', ') }) : '');
const readingText = (r) => [r.summary, r.action, checkNumbers(r), t('readAiNote')].filter(Boolean).join(' ');

function paintReading(r) {
  const block = (label, text) =>
    el('div', 'flex flex-col gap-gutter-xs', el('h2', 'font-label text-label-lg text-primary', label), el('p', 'font-body text-body-lg text-on-surface text-pretty', text));
  const parts = [];
  if (r.from) parts.push(block(t('readFrom'), r.from));
  parts.push(block(t('readSays'), r.summary));
  if (r.action) parts.push(block(t('readToDo'), r.action));
  if (r.unchecked.length) {
    parts.push(el('p', 'bg-info-banner border-2 border-blank-border rounded-md p-gutter-sm font-body text-body-md text-on-surface', checkNumbers(r)));
  }
  parts.push(el('p', 'font-label text-label-sm text-on-surface', t('readAiNote')));
  parts.push(
    el(
      'div',
      'grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm',
      button(READ_SECONDARY, () => say(readingText(r)), icon('volume_up'), el('span', '', t('listen'))),
      button(READ_SECONDARY, () => $('read-photo').click(), icon('photo_camera'), el('span', '', t('readAgain'))),
    ),
  );
  parts.push(button(READ_PRIMARY, () => go('home'), icon('description'), el('span', '', t('readReply'))));
  $('read-result').replaceChildren(...parts);
  $('read-result').hidden = false;
}

async function readPhoto(file) {
  if (!file || reading) return;
  reading = true;
  $('read-result').hidden = true;
  try {
    const image = await shrinkPhoto(file);
    $('read-preview').src = image;
    $('read-preview').hidden = false;
    readStatus(t('reading'), true);
    const res = await fetch('/api/read', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ image, lang: state.lang }),
    });
    if (!res.ok) {
      readStatus(t(res.status === 503 ? 'readNoAI' : 'readFailed'));
      return;
    }
    const r = await res.json();
    if (!r.readable) {
      readStatus(t('readUnclear'));
      say(t('readUnclear'));
      return;
    }
    readStatus('');
    paintReading(r);
    say(readingText(r));
  } catch {
    readStatus(t('readFailed'));
  } finally {
    reading = false;
    $('read-photo').value = '';
  }
}

$('read-take').addEventListener('click', () => $('read-photo').click());
$('read-photo').addEventListener('change', (e) => readPhoto(e.target.files[0]));

const LANG_LABEL = { te: 'తెలుగు', hi: 'हिन्दी', kn: 'ಕನ್ನಡ', en: 'English' };

function impactTile(value, label, note) {
  return el(
    'div',
    'bg-surface border-2 border-outline rounded-md p-gutter-md flex flex-col gap-gutter-xs',
    el('span', 'font-display text-headline-lg text-primary tabular-nums', value),
    el('span', 'font-label text-label-md text-on-surface', label),
    ...(note ? [el('span', 'font-label text-label-sm text-on-surface opacity-75', note)] : []),
  );
}

function impactBars(box, bag, names) {
  const rows = Object.entries(bag).sort((a, b) => b[1] - a[1]);
  const top = Math.max(1, ...rows.map(([, n]) => n));
  box.replaceChildren(
    ...(rows.length
      ? rows.map(([key, n]) => {
          const bar = el('div', 'h-3 rounded-full bg-primary');
          bar.style.width = `${Math.max(4, (n / top) * 100)}%`;
          return el(
            'div',
            'flex flex-col gap-gutter-xs',
            el('div', 'flex justify-between gap-gutter-sm font-body text-body-md text-on-surface', el('span', '', names(key)), el('span', 'tabular-nums', String(n))),
            el('div', 'w-full h-3 rounded-full bg-surface-muted', bar),
          );
        })
      : [el('p', 'font-body text-body-md text-on-surface', t('impactNone'))]),
  );
}

const fmt = (n) => new Intl.NumberFormat('en-IN').format(n);

function impactCsv(counts) {
  const rows = [['section', 'item', 'letters']];
  for (const [k, n] of Object.entries(counts.byForm || {})) rows.push(['letter type', LETTER_TYPES[k] ? LETTER_TYPES[k].title.en : k, n]);
  for (const [k, n] of Object.entries(counts.byLang || {})) rows.push(['language', k, n]);
  for (const [k, n] of Object.entries(counts.byDay || {}).sort()) rows.push(['date', k, n]);
  for (const [k, n] of Object.entries(counts.byCentre || {})) rows.push(['centre', k, n]);
  rows.push(['total', 'letters', counts.letters], ['total', 'papers read', counts.papersRead], ['total', 'AI guesses blocked', counts.aiBlocked]);
  return rows.map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(',')).join('\n');
}
$('impact-download').addEventListener('click', async () => {
  const counts = await fetch('/api/impact').then((r) => r.json()).catch(() => null);
  if (!counts) {
    notice(t('serverDown'));
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([impactCsv(counts)], { type: 'text/csv' }));
  a.download = `lekhak-impact-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

ENTER.impact = async () => {
  const [counts, test] = await Promise.all([
    fetch('/api/impact').then((r) => r.json()).catch(() => null),
    fetch('/benchmark.json').then((r) => r.json()).catch(() => null),
  ]);
  if (counts) {
    $('impact-tiles').replaceChildren(
      impactTile(fmt(counts.letters), t('impactLetters')),
      impactTile(fmt(counts.papersRead), t('impactReads')),
      impactTile(fmt(counts.factsFromSpeech), t('impactFacts')),
      impactTile(fmt(counts.aiBlocked), t('impactBlocked')),
      impactTile(`₹${fmt(counts.rupeesSaved)}`, t('impactRupees'), t('impactRupeesNote', { n: counts.rupeesPerLetter })),
      ...(centreName() ? [impactTile(fmt((counts.byCentre || {})[centreName()] || 0), t('centreLetters', { centre: centreName() }))] : []),
    );
    impactBars($('impact-langs'), counts.byLang, (k) => LANG_LABEL[k] || k);
    impactBars($('impact-forms'), counts.byForm, (k) => (LETTER_TYPES[k] ? LETTER_TYPES[k].title[state.lang] : k));
    $('impact-since').textContent = t('impactSince', { date: new Date(counts.since).toLocaleDateString('en-IN') });
  }
  const ai = test && test['holdout-ai'];
  const rules = test && test['holdout-rules'];
  const tuning = test && test['tuning-ai'];
  const lines = [];
  if (ai && rules) lines.push(t('impactTestFound', { n: ai.stories, ai: ai.percent, rules: rules.percent }));
  if (test) lines.push(t('impactTestInvented', { n: Math.max(...Object.values(test).map((r) => r.invented)) }));
  if (tuning) lines.push(t('impactTestBlocked', { n: tuning.blocked + (ai ? ai.blocked : 0) }));
  $('impact-test').replaceChildren(...lines.map((line) => el('p', '', line)));
  $('impact-test').closest('section').hidden = !lines.length;
};

let photoNumber = null;

function photoStatus(text, busy = false) {
  $('answer-photo-status').hidden = !text;
  $('answer-photo-status').replaceChildren(...(busy ? [icon('progress_activity', 'text-title-lg text-accent animate-spin')] : []), text || '');
}

function resetPhotoAnswer() {
  photoNumber = null;
  photoStatus('');
  $('photo-confirm').hidden = true;
  $('answer-photo-input').value = '';
  const f = currentField();
  $('answer-photo').hidden = !f || f.kind !== 'number' || !(llmStatus && llmStatus.enabled);
  $('privacy-photo').hidden = $('answer-photo').hidden;
}

async function readCardNumber(file) {
  const f = currentField();
  if (!file || !f) return;
  $('photo-confirm').hidden = true;
  photoStatus(t('photoReading'), true);
  try {
    const image = await shrinkPhoto(file);
    const res = await fetch('/api/read-id', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ image, type: state.type, key: f.key }),
    });
    const r = res.ok ? await res.json() : null;
    if (!r || !r.found) {
      photoStatus(t(res.status === 503 ? 'readNoAI' : 'photoNotFound'));
      say(t(res.status === 503 ? 'readNoAI' : 'photoNotFound'));
      return;
    }
    photoNumber = r.number;
    photoStatus('');
    $('photo-confirm-text').textContent = t('photoSees', { number: r.number });
    $('photo-confirm').hidden = false;
    say(t('photoSees', { number: r.number.split('').join(' ') }));
  } catch {
    photoStatus(t('photoNotFound'));
  } finally {
    $('answer-photo-input').value = '';
  }
}

$('answer-photo').addEventListener('click', () => $('answer-photo-input').click());
$('answer-photo-input').addEventListener('change', (e) => readCardNumber(e.target.files[0]));
$('photo-yes').addEventListener('click', () => {
  if (photoNumber) nextQuestion(`📷 ${photoNumber}`);
});
$('photo-no').addEventListener('click', () => {
  resetPhotoAnswer();
  $('type-answer-box').hidden = false;
  $('answer-input').focus();
});

const PROVIDER_NAMES = { gemini: 'Google Gemini', claude: 'Anthropic Claude', openai: 'OpenAI' };
const aiOn = () => Boolean(llmStatus && llmStatus.enabled);
const providerName = () => PROVIDER_NAMES[llmStatus && llmStatus.provider] || 'the AI service';

function paintPrivacy() {
  const provider = providerName();
  $('privacy-speak').textContent = [t('privacyVoice'), aiOn() ? t('privacyAIShort', { provider }) : ''].filter(Boolean).join(' ');
  $('privacy-read').textContent = aiOn() ? t('privacyPhoto', { provider }) : '';
  $('privacy-photo').textContent = t('privacyPhoto', { provider });
}

const privacyPoints = () => [
  t('privacyP1'),
  aiOn() ? t('privacyP2On', { provider: providerName() }) : t('privacyP2Off'),
  ...(aiOn() && !llmStatus.paid ? [t('privacyFreeTier', { provider: providerName() })] : []),
  t('privacyP3'),
  t('privacyP4'),
  t('privacyP5'),
  t('privacyP6'),
];

ENTER.privacy = () => {
  $('privacy-list').replaceChildren(
    ...privacyPoints().map((text) =>
      el(
        'li',
        'bg-surface border-2 border-outline rounded-md p-gutter-md flex items-start gap-gutter-sm',
        icon('check_circle', 'text-title-lg text-primary shrink-0'),
        el('p', 'font-body text-body-lg text-on-surface text-pretty', text),
      ),
    ),
  );
};
AUTO_READ.privacy = () => sayLines([t('privacyTitle'), ...privacyPoints()]);
$('privacy-listen').addEventListener('click', () => sayLines([t('privacyTitle'), ...privacyPoints()]));
$('privacy-back').addEventListener('click', () => (history.length > 1 ? history.back() : go('home')));

render();
setTimeout(() => ($('loading').hidden = true), 700);
