const s = (en, te, hi) => ({ en, te, hi });

export const STRINGS = {
  tagline: s('Speak. We write your letter.', 'మీరు మాట్లాడండి. మేము మీ లేఖ రాస్తాము.', 'आप बोलिए। हम आपका पत्र लिखेंगे।'),
  listen: s('Listen', 'వినండి', 'सुनें'),
  chooseLanguage: s('Choose your language', 'మీ భాష ఎంచుకోండి', 'अपनी भाषा चुनें'),
  whatLetter: s('What letter do you need?', 'మీకు ఏ లేఖ కావాలి?', 'आपको कौन सा पत्र चाहिए?'),
  tryDemo: s('Try demo', 'డెమో చూడండి', 'डेमो देखें'),
  chromeBest: s('Works best in Chrome or Edge', 'Chrome లేదా Edge లో బాగా పనిచేస్తుంది', 'Chrome या Edge में सबसे अच्छा चलता है'),
  langQuestion: s('Which language do you want?', 'మీకు ఏ భాష కావాలి?', 'आप कौन सी भाषा चुनना चाहते हैं?'),
  howTo: s('How to use Lekhak', 'లేఖక్ ఎలా వాడాలి', 'लेखक कैसे इस्तेमाल करें'),
  how1: s('Choose your letter below.', 'కింద మీకు కావలసిన లేఖను ఎంచుకోండి.', 'नीचे अपना पत्र चुनें।'),
  how2: s('Tap the microphone and tell your problem.', 'మైక్ నొక్కి మీ సమస్య చెప్పండి.', 'माइक दबाकर अपनी समस्या बताइए।'),
  how3: s('Answer the questions we ask.', 'మేము అడిగే ప్రశ్నలకు జవాబు చెప్పండి.', 'हमारे सवालों के जवाब दीजिए।'),
  how4: s('Check the letter, then print or share it.', 'లేఖను సరిచూసి, ప్రింట్ చేయండి లేదా పంపండి.', 'पत्र जाँचें, फिर प्रिंट करें या भेजें।'),
  changeLanguage: s('Change language', 'భాష మార్చండి', 'भाषा बदलें'),
  startAgain: s('Start again', 'మళ్ళీ మొదలుపెట్టండి', 'फिर से शुरू करें'),
  letterIntro: s('Here is your letter.', 'మీ లేఖ ఇది.', 'यह आपका पत्र है।'),
  thanksTitle: s('Thank you for using Lekhak', 'లేఖక్ వాడినందుకు ధన్యవాదాలు', 'लेखक इस्तेमाल करने के लिए धन्यवाद'),
  thanksText: s(
    'Your letter is ready. Sign it or put your thumb impression, and take it to the office with the documents.',
    'మీ లేఖ సిద్ధంగా ఉంది. సంతకం లేదా వేలిముద్ర వేసి, పత్రాలతో పాటు కార్యాలయానికి తీసుకెళ్ళండి.',
    'आपका पत्र तैयार है। हस्ताक्षर या अँगूठा लगाकर, दस्तावेज़ों के साथ कार्यालय ले जाएँ।',
  ),
  goHome: s('Go to home', 'హోమ్‌కు వెళ్ళండి', 'होम पर जाएँ'),
  backToLetter: s('Back to my letter', 'నా లేఖకు తిరిగి వెళ్ళండి', 'मेरे पत्र पर वापस जाएँ'),
  goingHome: s('Going to home in {n}…', '{n} సెకన్లలో హోమ్‌కు వెళ్తాం…', '{n} सेकंड में होम पर जाएँगे…'),
  translatedNote: s('(translated from {lang})', '({lang} నుండి అనువాదం)', '({lang} से अनुवाद)'),
  approveQuestion: s('Is this letter correct?', 'ఈ లేఖ సరిగ్గా ఉందా?', 'क्या यह पत्र सही है?'),
  approveAsk: s(
    'Is this letter correct? If yes, tap "It is correct". To change anything, tap "Change something".',
    'ఈ లేఖ సరిగ్గా ఉందా? సరిగ్గా ఉంటే "సరిగ్గా ఉంది" నొక్కండి. ఏదైనా మార్చాలంటే "మార్చాలి" నొక్కండి.',
    'क्या यह पत्र सही है? सही है तो "सही है" दबाएँ। कुछ बदलना हो तो "बदलना है" दबाएँ।',
  ),
  approveYes: s('It is correct', 'సరిగ్గా ఉంది', 'सही है'),
  approveNo: s('Change something', 'మార్చాలి', 'बदलना है'),
  approvedNote: s('You approved this letter.', 'మీరు ఈ లేఖను ఆమోదించారు.', 'आपने इस पत्र को मंज़ूरी दी।'),
  approvedSay: s(
    'Thank you. Now print it or share it.',
    'ధన్యవాదాలు. ఇప్పుడు ప్రింట్ చేయండి లేదా పంపండి.',
    'धन्यवाद। अब प्रिंट करें या भेजें।',
  ),
  understood: s(
    'For your letter "{title}", I got these details: {list}.',
    'మీ "{title}" లేఖ కోసం నాకు దొరికిన వివరాలు: {list}.',
    'आपके "{title}" पत्र के लिए मुझे ये जानकारी मिली: {list}।',
  ),
  allFound: s(
    'I have everything needed to write your letter.',
    'లేఖ రాయడానికి కావలసిన వివరాలన్నీ దొరికాయి.',
    'पत्र लिखने के लिए सारी ज़रूरी जानकारी मिल गई।',
  ),
  gotIt: s(
    'Thank you. Tap Continue when you are done.',
    'ధన్యవాదాలు. అయిపోతే "ముందుకు" నొక్కండి.',
    'धन्यवाद। हो जाए तो "आगे बढ़ें" दबाएँ।',
  ),
  stillNeeded: s('Still needed: {list}.', 'ఇంకా కావలసినవి: {list}.', 'अभी चाहिए: {list}।'),
  youAnswered: s('You said: {answer}.', 'మీరు చెప్పింది: {answer}.', 'आपने कहा: {answer}।'),
  summaryIntro: s('Here is everything you told us.', 'మీరు చెప్పిన వివరాలు ఇవి.', 'आपने जो बताया, वह यह है।'),
  autoVoice: s('Read screens aloud', 'తెరలను బిగ్గరగా చదవండి', 'स्क्रीन पढ़कर सुनाएँ'),
  simpleMode: s('Simple mode – API key not set', 'సాధారణ పద్ధతి – API key సెట్ చేయలేదు', 'सामान्य मोड – API key सेट नहीं है'),
  aiMode: s('AI mode – using {provider}', 'AI పద్ధతి – {provider} వాడుతున్నాం', 'AI मोड – {provider} का इस्तेमाल'),
  back: s('Back', 'వెనక్కి', 'वापस'),
  step1: s('Step 1 of 4 • Speak', 'దశ 1 / 4 • మాట్లాడండి', 'चरण 1 / 4 • बोलें'),
  step2: s('Step 2 of 4 • Questions', 'దశ 2 / 4 • ప్రశ్నలు', 'चरण 2 / 4 • सवाल'),
  step3: s('Step 3 of 4 • Check', 'దశ 3 / 4 • సరిచూడండి', 'चरण 3 / 4 • जाँचें'),
  step4: s('Step 4 of 4 • Print', 'దశ 4 / 4 • ప్రింట్', 'चरण 4 / 4 • प्रिंट'),
  speakTitle: s('Tell us about your problem', 'మీ సమస్య చెప్పండి', 'अपनी समस्या बताइए'),
  speakHint: s('Say your name, village, and what happened.', 'మీ పేరు, గ్రామం, ఏమి జరిగిందో చెప్పండి.', 'अपना नाम, गाँव और क्या हुआ, बताइए।'),
  tapAndSpeak: s('Tap and speak', 'నొక్కి మాట్లాడండి', 'दबाकर बोलें'),
  tapToStop: s('Tap to stop', 'ఆపడానికి నొక్కండి', 'रोकने के लिए दबाएँ'),
  findingDetails: s('Finding details…', 'వివరాలు వెతుకుతున్నాం…', 'जानकारी ढूँढ रहे हैं…'),
  yourWords: s('Your words', 'మీ మాటలు', 'आपके शब्द'),
  statusReady: s('Ready', 'సిద్ధం', 'तैयार'),
  statusLive: s('Live', 'వింటున్నాం', 'सुन रहे हैं'),
  statusChecking: s('Checking', 'చూస్తున్నాం', 'जाँच रहे हैं'),
  wordsAppear: s('Your words will appear here.', 'మీ మాటలు ఇక్కడ కనిపిస్తాయి.', 'आपके शब्द यहाँ दिखेंगे।'),
  detailsFound: s('{found} of {total} details found', '{total} లో {found} వివరాలు దొరికాయి', '{total} में से {found} जानकारी मिली'),
  optional: s('(optional)', '(ఐచ్ఛికం)', '(वैकल्पिक)'),
  typeInstead: s('Type instead', 'టైప్ చేయండి', 'टाइप करें'),
  typeHere: s('Type your message here', 'మీ సందేశం ఇక్కడ టైప్ చేయండి', 'अपना संदेश यहाँ लिखें'),
  typePlaceholder: s('Write your name, village, and problem...', 'మీ పేరు, గ్రామం, సమస్య రాయండి...', 'अपना नाम, गाँव और समस्या लिखें...'),
  continue: s('Continue', 'ముందుకు', 'आगे बढ़ें'),
  questionCount: s('Question {n} of {total}', 'ప్రశ్న {n} / {total}', 'सवाल {n} / {total}'),
  oneQuestion: s('Answer one quick question', 'ఒక చిన్న ప్రశ్నకు జవాబు ఇవ్వండి', 'एक छोटे सवाल का जवाब दें'),
  fewQuestions: s('Answer a few quick questions', 'కొన్ని చిన్న ప్రశ్నలకు జవాబు ఇవ్వండి', 'कुछ छोटे सवालों के जवाब दें'),
  readAloud: s('Read aloud', 'బిగ్గరగా చదవండి', 'पढ़कर सुनाएँ'),
  speakBtn: s('Speak', 'మాట్లాడండి', 'बोलें'),
  stop: s('Stop', 'ఆపండి', 'रोकें'),
  typeAnswer: s('Type answer', 'జవాబు టైప్ చేయండి', 'जवाब टाइप करें'),
  dontKnow: s("I don't know", 'నాకు తెలియదు', 'मुझे नहीं पता'),
  next: s('Next', 'తర్వాత', 'आगे'),
  checkTitle: s('Check your letter', 'మీ లేఖను సరిచూడండి', 'अपना पत्र जाँचें'),
  checkHint: s(
    'Listen to each line. Tap yellow blanks or Fix by voice to change anything.',
    'ప్రతి వాక్యాన్ని వినండి. ఏదైనా మార్చాలంటే పసుపు ఖాళీలను నొక్కండి లేదా మాటతో సరిచేయండి.',
    'हर पंक्ति सुनें। कुछ बदलना हो तो पीली खाली जगह दबाएँ या आवाज़ से ठीक करें।',
  ),
  fromAddress: s('From & Address', 'పంపువారు & చిరునామా', 'प्रेषक और पता'),
  to: s('To', 'స్వీకర్త', 'सेवा में'),
  youSaid: s('You said: “{q}”', 'మీరు చెప్పింది: “{q}”', 'आपने कहा: “{q}”'),
  sayCorrect: s(
    'Say the correct words, for example: "change the date to 3rd March".',
    'సరైన మాటలు చెప్పండి, ఉదాహరణకు: "తేదీ 3 మార్చి గా మార్చండి".',
    'सही शब्द बोलें, जैसे: "तारीख को 3 मार्च कर दो"।',
  ),
  listeningFix: s('Listening to fix {label}…', '{label} సరిచేయడానికి వింటున్నాం…', '{label} ठीक करने के लिए सुन रहे हैं…'),
  listening: s('Listening…', 'వింటున్నాం…', 'सुन रहे हैं…'),
  updated: s('Updated', 'మార్చబడింది', 'बदल दिया'),
  fixHint: s(
    'Tap the words to fix, or tap Fix by voice and say: "change the village to Kondapur".',
    'సరిచేయాల్సిన మాటలను నొక్కండి, లేదా "మాటతో సరిచేయండి" నొక్కి చెప్పండి: "గ్రామం కొండాపూర్ గా మార్చండి".',
    'ठीक करने वाले शब्द दबाएँ, या "आवाज़ से ठीक करें" दबाकर बोलें: "गाँव रामपुर कर दो"।',
  ),
  fixByVoice: s('Fix by voice', 'మాటతో సరిచేయండి', 'आवाज़ से ठीक करें'),
  standardWording: s('Standard letter wording', 'సాధారణ లేఖ పదాలు', 'पत्र के सामान्य शब्द'),
  looksGoodPrint: s('Looks good – Print', 'బాగుంది – ప్రింట్ చేయండి', 'ठीक है – प्रिंट करें'),
  letterReady: s('Your letter is ready', 'మీ లేఖ సిద్ధంగా ఉంది', 'आपका पत्र तैयार है'),
  signature: s('Signature or thumb impression', 'సంతకం లేదా వేలిముద్ర', 'हस्ताक्षर या अँगूठे का निशान'),
  page2Note: s('Page 2 — Separate checklist (not part of the letter)', 'పేజీ 2 — వేరే జాబితా (లేఖలో భాగం కాదు)', 'पेज 2 — अलग सूची (पत्र का हिस्सा नहीं)'),
  docsToAttach: s('Documents to attach', 'జతచేయవలసిన పత్రాలు', 'साथ लगाने वाले दस्तावेज़'),
  printPrepared: s('Letter prepared for your browser print or PDF dialog.', 'లేఖ ప్రింట్ లేదా PDF కోసం సిద్ధం.', 'पत्र प्रिंट या PDF के लिए तैयार है।'),
  printSave: s('Print / Save as PDF', 'ప్రింట్ / PDF గా సేవ్ చేయండి', 'प्रिंट / PDF सेव करें'),
  newLetter: s('Start a new letter', 'కొత్త లేఖ ప్రారంభించండి', 'नया पत्र शुरू करें'),
  readFull: s('Read full letter', 'పూర్తి లేఖ చదవండి', 'पूरा पत्र सुनें'),
  slowVoice: s('Slow voice', 'నెమ్మదిగా చదవండి', 'धीमी आवाज़'),
  share: s('Share (WhatsApp)', 'పంపండి (WhatsApp)', 'भेजें (WhatsApp)'),
  copied: s(
    'Letter copied. Open WhatsApp and paste it.',
    'లేఖ కాపీ అయింది. WhatsApp తెరిచి పేస్ట్ చేయండి.',
    'पत्र कॉपी हो गया। WhatsApp खोलकर पेस्ट करें।',
  ),
  shareFailed: s(
    'Could not share. Please use Print / Save as PDF.',
    'పంపడం కాలేదు. దయచేసి ప్రింట్ / PDF వాడండి.',
    'भेज नहीं सके। कृपया प्रिंट / PDF का इस्तेमाल करें।',
  ),
  officeLang: s('Letter language for the office', 'కార్యాలయానికి లేఖ భాష', 'कार्यालय के लिए पत्र की भाषा'),
  officeLangHint: s(
    'If it is different from yours, a copy in your language is added on the next page.',
    'మీ భాష కాకపోతే, మీ భాషలో ఒక కాపీ తర్వాతి పేజీలో వస్తుంది.',
    'अगर यह आपकी भाषा से अलग है, तो आपकी भाषा में एक कॉपी अगले पेज पर जुड़ेगी।',
  ),
  yourCopy: s(
    'Your copy in {lang} — keep this, do not submit',
    '{lang} లో మీ కాపీ — దీన్ని మీ దగ్గర ఉంచుకోండి, సమర్పించవద్దు',
    '{lang} में आपकी कॉपी — इसे अपने पास रखें, जमा न करें',
  ),
  homeListen: s(
    'Lekhak. Speak. We write your letter. Choose your language. What letter do you need?',
    'లేఖక్. మీరు మాట్లాడండి. మేము మీ లేఖ రాస్తాము. మీ భాష ఎంచుకోండి. మీకు ఏ లేఖ కావాలి?',
    'लेखक। आप बोलिए। हम आपका पत्र लिखेंगे। अपनी भाषा चुनें। आपको कौन सा पत्र चाहिए?',
  ),
  noVoice: s(
    'This device has no {lang} voice. Please read the text on screen: {text}',
    'ఈ పరికరంలో {lang} స్వరం లేదు. దయచేసి తెరపై ఉన్నది చదవండి: {text}',
    'इस डिवाइस में {lang} आवाज़ नहीं है। कृपया स्क्रीन पर लिखा पढ़ें: {text}',
  ),
  noSpeech: s(
    'Reading aloud is not available in this browser. Please read: {text}',
    'ఈ బ్రౌజర్‌లో బిగ్గరగా చదవడం లేదు. దయచేసి చదవండి: {text}',
    'इस ब्राउज़र में पढ़कर सुनाना उपलब्ध नहीं है। कृपया पढ़ें: {text}',
  ),
  aiFailed: s(
    'The AI service did not answer. Simple mode was used instead.',
    'AI సేవ స్పందించలేదు. సాధారణ పద్ధతి వాడాము.',
    'AI सेवा ने जवाब नहीं दिया। सामान्य तरीका इस्तेमाल किया गया।',
  ),
  serverDown: s(
    'Cannot reach the Lekhak server. Please check your connection.',
    'Lekhak సర్వర్ అందుబాటులో లేదు. దయచేసి కనెక్షన్ చూడండి.',
    'Lekhak सर्वर से संपर्क नहीं हो पा रहा। कृपया कनेक्शन जाँचें।',
  ),
  'err-unsupported': s(
    'Voice is not available in this browser. Please use Google Chrome, or type instead.',
    'ఈ బ్రౌజర్‌లో మాట పనిచేయదు. Google Chrome వాడండి, లేదా టైప్ చేయండి.',
    'इस ब्राउज़र में आवाज़ उपलब्ध नहीं है। Google Chrome इस्तेमाल करें, या टाइप करें।',
  ),
  'err-not-allowed': s(
    'Microphone is blocked. Please allow the microphone, or type instead.',
    'మైక్రోఫోన్ ఆపబడింది. మైక్‌ను అనుమతించండి, లేదా టైప్ చేయండి.',
    'माइक्रोफ़ोन बंद है। माइक की अनुमति दें, या टाइप करें।',
  ),
  'err-no-speech': s(
    'We did not hear anything. Please tap and speak again.',
    'మాకు ఏమీ వినిపించలేదు. మళ్ళీ నొక్కి మాట్లాడండి.',
    'हमें कुछ सुनाई नहीं दिया। फिर से दबाकर बोलें।',
  ),
  'err-network': s(
    'Voice needs an internet connection. Please type instead.',
    'మాట కోసం ఇంటర్నెట్ కావాలి. దయచేసి టైప్ చేయండి.',
    'आवाज़ के लिए इंटरनेट चाहिए। कृपया टाइप करें।',
  ),
  'err-unclear': s(
    'Sorry, I did not catch that. Please say it again.',
    'క్షమించండి, సరిగా వినిపించలేదు. దయచేసి మళ్ళీ చెప్పండి.',
    'माफ़ कीजिए, ठीक से सुनाई नहीं दिया। कृपया फिर से बोलें।',
  ),
  'err-not-understood': s(
    'Sorry, I did not understand. Say, for example: change the date to 3rd March.',
    'క్షమించండి, అర్థం కాలేదు. ఉదాహరణకు చెప్పండి: తేదీ 3 మార్చి గా మార్చండి.',
    'माफ़ कीजिए, समझ नहीं आया। जैसे बोलें: तारीख को 3 मार्च कर दो।',
  ),
  'err-generic': s(
    'Something went wrong with the microphone. Please try again, or type instead.',
    'మైక్‌లో సమస్య వచ్చింది. మళ్ళీ ప్రయత్నించండి, లేదా టైప్ చేయండి.',
    'माइक में कुछ गड़बड़ हुई। फिर से कोशिश करें, या टाइप करें।',
  ),
};

export const LANG_NAMES = { en: 'English', te: 'తెలుగు', hi: 'हिन्दी' };

export function translate(lang, key, vars = {}) {
  const entry = STRINGS[key];
  if (!entry) return key;
  const text = entry[lang] || entry.en;
  return text.replace(/\{(\w+)\}/g, (_, name) => (name in vars ? String(vars[name]) : `{${name}}`));
}

export function applyStatic(lang, root = document) {
  document.documentElement.lang = lang;
  for (const node of root.querySelectorAll('[data-i18n]')) node.textContent = translate(lang, node.dataset.i18n);
  for (const node of root.querySelectorAll('[data-i18n-placeholder]')) {
    node.placeholder = translate(lang, node.dataset.i18nPlaceholder);
  }
}
