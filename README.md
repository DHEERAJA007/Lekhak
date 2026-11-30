# Lekhak — speak, and we write your letter

Lekhak (లేఖక్ / लेखक, "writer") helps people who can speak but cannot write prepare letters and
applications to government offices. You tell your problem in Telugu, Hindi, English or a mix.
Lekhak finds the facts in what you said, asks for anything missing, and fills a proper letter
that you can check sentence by sentence, fix by voice, and print or save as a PDF.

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
npm start
```

## How it works

0. **Touch the screen** – one tap anywhere. From then on the app reads every screen aloud, so
   people who cannot read can follow it. It asks "which language?" in Telugu, Hindi and English,
   then explains in four spoken steps how to use it.
1. **Speak** – the person tells their story. The browser turns speech into text.
2. **Find the facts** – name, village, mandal, district, office, ID number, date, amount and the
   problem. Each fact stores its value **and the exact words it came from**. Anything not said stays empty.
3. **Ask** – any required fact that is missing is asked one question at a time, read aloud.
4. **Check** – every sentence of the letter is shown next to "You said: …". Tap "Fix by voice"
   and say "change the date to 3rd March"; only the sentences that use the date change.
5. **Print** – a clean letter with space for a signature or thumb impression, plus a list of
   documents to attach. Choose the language the office needs; if it differs from yours, a copy
   in your own language is printed on the next page to keep. Names, places, offices, months and
   numbers are converted to the office's script by fixed rules (లక్ష్మి దేవి → Lakshmi Devi,
   ఎంపీడీవో ఆఫీసు → MPDO office). The "problem in my own words" sentence is translated only when an
   AI key is set, is marked "(translated from Telugu)", and must keep every number unchanged.
6. **Listen and share** – "Read full letter" reads it back (with a slower voice option), and
   "Share" sends it to WhatsApp or any app through the phone's share menu.

**Nothing is invented.** The AI (or the built-in rules) only *extracts* facts. A fixed template
writes every sentence. A validator then checks every name, number, date and amount against
the person's own words; anything it cannot find in what they said becomes a blank `[ Fill in ]`.

Letter types: pension not received, ration card correction, electricity bill complaint,
school certificate request — each in Telugu, Hindi and English.

## Settings

All settings are optional. Copy `.env.example` to `.env` to use an AI provider for finding facts.

| Variable | Default | What it does |
|---|---|---|
| `LLM_PROVIDER` | `none` | `claude`, `openai`, `gemini` or `none` |
| `LLM_MODEL` | per provider | Override the model (`claude-haiku-5-5`, `gpt-4o-mini`, `gemini-3.5-flash-lite`) |
| `ANTHROPIC_API_KEY` | – | Key for `claude` |
| `OPENAI_API_KEY` | – | Key for `openai` |
| `GEMINI_API_KEY` | – | Key for `gemini` |
| `PORT` | `3000` | Port inside the container |

With no key the app shows **"API key not set"** and uses simple rule-based extraction, so the
full demo still works. If the AI service fails, the app falls back to the rules and says so.

## Browsers

| Browser | Speaking | Reading aloud |
|---|---|---|
| **Chrome (Android, Windows, Mac)** – recommended | Yes (te-IN, hi-IN, en-IN) | Yes, if the device has the voice |
| **Edge (Windows)** – best for Telugu on a laptop | Yes | Yes – includes Telugu and Hindi online voices |
| Firefox, Safari | Type instead (text box appears) | Depends on installed voices |

Speech recognition in Chrome uses Google's online service, so speaking needs internet; typing
always works. If a device has no Telugu or Hindi voice, the app says so and shows the text instead.
Android phones with Google Text-to-Speech usually have both. On Windows, Chrome has no Telugu
voice but Edge does.

## Privacy

No audio is recorded or stored. Nothing is saved on the server and there is no database. The
story and letter live only in the open browser tab (session storage) and are gone when it closes.
If an AI provider is configured, the typed or spoken text is sent to that provider to find facts.

## Project layout

```
server/            Express server: static files, /api/status, /api/extract, AI adapter
shared/            Letter engine used by browser, server and tests
  templates/       Letter templates in en, te, hi
  extract.js       Rule-based fact finding (Telugu, Hindi, English, mixed)
  commands.js      "Fix by voice" commands
  filler.js        Template filler
  validator.js     Blanks anything not backed by the person's words
public/            The app (one page, Tailwind compiled to css/app.css, bundled Noto fonts)
tools/             Build helpers for CSS and icons (only needed when changing the design)
test/              node --test
```

## Development

```bash
npm test            # 42 tests: templates, filler, validator, extraction, voice commands, AI parsing
npm run build       # rebuild public/css/app.css and the inline icons after changing the design
```

## Notes

- The Telugu and Hindi letter templates and screen text are drafts and must be proofread by
  native speakers before real use (`shared/templates/te.js`, `shared/templates/hi.js`, `public/js/i18n.js`).
- The document checklist is a general list. Please confirm with the office.
- Fonts: Noto Sans, Noto Sans Telugu and Noto Sans Devanagari, SIL Open Font License (`public/fonts/OFL.txt`).
