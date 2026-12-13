# Lekhak — speak, and we write your letter

Lekhak (లేఖక్ / लेखक, "writer") helps people who can speak but cannot write prepare letters and
applications to government offices, banks and hospitals. You tell your problem in Telugu, Hindi,
English or a mix. Lekhak finds the facts in what you said, asks for anything missing, and fills a
proper letter that you can check sentence by sentence, fix by voice, and print or share.
It can also **read a paper aloud** for people who cannot read: take a photo of a notice and hear
what it says and what to do.

Built for the Scalar Hackathon 2026, theme: **Public infrastructure and civic services**.

## Start it

```bash
docker compose up --build
```

Open **http://localhost:3000**. No API key and no `.env` file are needed.
Tap **Try demo** to see the whole flow with a built-in story, without a microphone.

Without Docker (Node 20 or newer):

```bash
npm install
npm start                               # simple mode, no AI
node --env-file=.env server/index.js    # with the AI settings from .env
```

## What it does

0. **Touch the screen** – one tap anywhere. The app then reads every screen aloud, asks
   "which language?" in Telugu, Hindi and English, and explains how to use it.
1. **Choose a letter** – 8 letters, each in Telugu, Hindi and English:
   pension not received · ration card correction · electricity bill complaint · school certificate ·
   patient note for the doctor · RTI request · MGNREGA wages not paid · bank account problem.
   If the story sounds like a different letter, Lekhak offers to switch.
2. **Speak** (or type) – name, village, mandal or block, district, office, ID number, date, amount,
   the problem. Each fact is stored with **the exact words it came from**.
3. **Answer questions** – anything required and missing is asked one at a time, read aloud.
   ID numbers can be read from a **photo of the card**; the number is used only after you say "Yes".
4. **Check** – every sentence is shown with "You said: …". Tap a word or say
   "change the date to 3rd March"; only the sentences that use it change.
5. **Print or share** – a clean letter with space for a signature or thumb impression, a list of
   documents to attach, and a warning if any detail is still missing. Choose the office's language;
   a copy in your own language is added to keep.
6. **Lekhak reads too** – photo of a notice → who sent it, what it says, what to do, read aloud.
   Every number in the explanation is checked against the text on the paper.
7. **My letters and reminders** – only if you choose "Keep a copy on this phone", the letter is saved
   on the phone (never on the server). From Home you can open it again, delete it, or make a
   reminder letter that cites the date of the first letter.
8. **Works offline** – after one visit the app opens without internet. The mic and the AI need
   internet, so the app switches to typing and the built-in rules.
9. **Impact** – counts only: letters written, papers read, AI guesses blocked, money saved (estimate).

## Nothing is invented

* The AI (or the built-in rules) only **extracts** facts. It never writes sentences, with one
  exception: with an AI key, the problem sentence is reworded formally on the Print screen. The
  rewording is rejected if any number changes, the original words are shown next to it, and one tap
  ("Use my exact words") puts them back.
* Fixed templates write every sentence of the letter.
* A validator checks every fact against the person's own words: numbers must be whole numbers
  that were said, in the same order; ID numbers must be the whole ID; words must be whole words.
  Anything it cannot find becomes a blank to fill.
* The letter date is the only value added by the system.

### Measured

The benchmark has 86 stories in Telugu, Hindi, English and mixed speech, each with the correct
answers: 50 used while tuning the rules, plus 16 everyday stories and 20 hard cases that were
written afterwards and are never used for tuning.

| Stories never tuned on | Facts found, rules only | Facts found, with AI (Gemini) | Facts in letters that were not said |
|---|---|---|---|
| 16 everyday stories | 95.9% | 98.4% | **0** |
| 20 hard cases (corrections, "not this one", number words, no punctuation, fillers) | 89.9% | 96.6% | **0** |

Across the test sets the validator blocked 11 AI guesses that were not in the speech.
`npm run bench:ai` runs the AI version and `npm run bench:hard` the hard cases (AI runs need a key in `.env`).

## Settings

All settings are optional. Copy `.env.example` to `.env`.

| Variable | Default | What it does |
|---|---|---|
| `LLM_PROVIDER` | `none` | `gemini`, `claude`, `openai` or `none` |
| `LLM_MODEL` | per provider | Override the model (`gemini-3.5-flash-lite`, `claude-haiku-5-5`, `gpt-4o-mini`) |
| `GEMINI_API_KEY` / `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` | – | Key for the chosen provider |
| `GEMINI_API_KEY_BACKUP` | – | Optional second Gemini key, used when the first one is out of quota or busy |
| `LLM_PAID` | – | Set to `1` if the key is on a paid plan. The privacy screen then drops the free-plan warning |
| `TRUST_PROXY` | – | Set to `1` only behind a hosting proxy, so per-device limits see the real address |
| `PORT` | `3000` | Port inside the container |

With no key the app says **"API key not set"** and uses rule-based extraction, so the full letter
flow still works. Photo reading needs a key. If the AI service fails, the app falls back to the
rules and says so.

## Privacy

* **No audio is recorded or stored.** The browser turns speech into text; in Chrome this uses
  Google's speech service.
* **The letter lives only in the open browser tab** (session storage) and is removed when the tab
  closes or a new letter starts. There are no accounts.
* **The server stores only counts** for the Impact screen (`data/impact.json`, a Docker volume):
  number of letters, papers read, languages and letter types. No names, text or photos.
  Server logs contain error messages only, never what people said.
* **With an AI key**, the spoken or typed text and any photos are sent to that provider to find
  facts and read papers. Lekhak does not keep them. On Google's free Gemini plan, Google may use
  this data to improve its products and people may review it; on a paid plan it does not. The app
  shows this on its privacy screen, and before speaking or taking a photo.

## Security

* Strict security headers (content security policy with no inline code, no framing, nosniff,
  microphone and camera only for this site), gzip, no CORS.
* Input limits on every route; unknown letter types and broken JSON are refused.
* Per-device rate limits on the AI routes. Over the limit, fact finding quietly uses the rules,
  so a letter can always be finished.
* Runs as a non-root user in Docker, with a health check at `/healthz`.

## Browsers

| Browser | Speaking | Reading aloud |
|---|---|---|
| **Chrome (Android, Windows, Mac)** – recommended | Yes (te-IN, hi-IN, en-IN) | Yes, if the device has the voice |
| **Edge (Windows)** – best for Telugu on a laptop | Yes | Yes – includes Telugu and Hindi online voices |
| Firefox, Safari | Type instead (text box appears) | Depends on installed voices |

Speaking needs internet in Chrome; typing always works. If a device has no Telugu or Hindi voice,
the app says so once and shows the text instead.

## Add a new letter

Each letter is one file in `shared/forms/`. Copy `ration.js`, change the id, icon, title, questions,
checklist and the letter text in the three languages, then add it to the list in
`shared/forms/index.js`. When the app starts, a checker reports any missing translation or any
`{placeholder}` without a matching question. Run `npm run build` if you used a new icon.

## Project layout

```
server/            Express app (app.js), AI adapter (llm.js), fact pipeline, limits, impact counts
shared/            Letter engine used by browser, server and tests
  forms/           One file per letter + shared parts (common.js) + checker (index.js)
  extract.js       Rule-based fact finding (Telugu, Hindi, English, mixed)
  validator.js     Blanks anything not backed by the person's words
  filler.js        Fills templates; commands.js handles "fix by voice"
public/            The app (one page, Tailwind CSS, Noto fonts as small WOFF2 files)
bench/             Accuracy benchmark: stories with answers, holdout set, scoring
tools/             Build helpers: CSS, icons, preload list, fonts
test/              node --test
```

## Development

```bash
npm test             # 109 tests: forms, all 8 letters x 3 languages, extraction, validator attacks, routes, limits, AI parsing
npm run bench        # accuracy benchmark, rules only (tuning + holdout sets)
npm run bench:hard   # 20 hard cases, rules and AI
npm run build        # icons, preload list and CSS after changing the design
npm run build:fonts  # rebuild the WOFF2 fonts from tools/fonts (needs Python + fonttools)
```

## Notes

* The Telugu and Hindi text is a draft and must be proofread by native speakers before real use
  (`shared/forms/`, `public/js/i18n.js`).
* The document checklist is a general list. Please confirm with the office.
* Fonts: Noto Sans, Noto Sans Telugu and Noto Sans Devanagari, SIL Open Font License (`public/fonts/OFL.txt`).
