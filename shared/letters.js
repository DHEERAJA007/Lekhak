import { hasValue } from './facts.js';

const t = (en, te, hi) => ({ en, te, hi });

const BASE_FIELDS = {
  name: {
    kind: 'name',
    label: t('Your name', 'మీ పేరు', 'आपका नाम'),
    question: t('What is your full name?', 'మీ పూర్తి పేరు ఏమిటి?', 'आपका पूरा नाम क्या है?'),
  },
  village: {
    kind: 'place',
    label: t('Village', 'గ్రామం', 'गाँव'),
    question: t('What is the name of your village?', 'మీ గ్రామం పేరు ఏమిటి?', 'आपके गाँव का नाम क्या है?'),
  },
  mandal: {
    kind: 'place',
    label: t('Mandal', 'మండలం', 'मंडल'),
    question: t('What is the name of your mandal?', 'మీ మండలం పేరు ఏమిటి?', 'आपके मंडल या ब्लॉक का नाम क्या है?'),
  },
  district: {
    kind: 'place',
    label: t('District', 'జిల్లా', 'ज़िला'),
    question: t('What is the name of your district?', 'మీ జిల్లా పేరు ఏమిటి?', 'आपके ज़िले का नाम क्या है?'),
  },
  details: {
    kind: 'text',
    label: t('Problem', 'సమస్య', 'समस्या'),
    question: t('Please tell the problem in your own words.', 'సమస్య ఏమిటో మీ మాటల్లో చెప్పండి.', 'अपने शब्दों में समस्या बताइए।'),
  },
};

function field(key, required, overrides = {}) {
  return { key, required, ...BASE_FIELDS[key], ...overrides };
}

export const LETTER_TYPES = {
  pension: {
    title: t('Pension not received', 'పింఛను అందలేదు', 'पेंशन नहीं मिली'),
    fields: [
      field('name', true),
      field('village', true),
      field('mandal', true),
      field('district', true),
      field('office', true, {
        kind: 'office',
        label: t('Office', 'కార్యాలయం', 'कार्यालय'),
        question: t(
          'Which office is this letter for? For example, the MPDO office.',
          'ఈ లేఖ ఏ కార్యాలయానికి? ఉదాహరణకు, ఎంపీడీఓ కార్యాలయం.',
          'यह पत्र किस कार्यालय के लिए है? जैसे, एमपीडीओ कार्यालय।',
        ),
      }),
      field('reference_number', true, {
        kind: 'number',
        label: t('Pension ID', 'పింఛను ఐడి', 'पेंशन आईडी'),
        question: t('What is your pension ID number?', 'మీ పింఛను ఐడి నంబరు ఏమిటి?', 'आपकी पेंशन आईडी संख्या क्या है?'),
      }),
      field('date', true, {
        kind: 'date',
        label: t('Not received since', 'ఎప్పటి నుండి రాలేదు', 'कब से नहीं मिली'),
        question: t(
          'Since which month have you not received your pension?',
          'ఏ నెల నుండి మీకు పింఛను రావడం లేదు?',
          'किस महीने से आपको पेंशन नहीं मिली है?',
        ),
      }),
      field('amount', false, {
        kind: 'amount',
        label: t('Monthly pension', 'నెలవారీ పింఛను', 'मासिक पेंशन'),
        question: t('How much is your monthly pension?', 'మీ నెలవారీ పింఛను ఎంత?', 'आपकी मासिक पेंशन कितनी है?'),
      }),
      field('details', false),
    ],
    checklist: [
      t('Copy of Aadhaar card', 'ఆధార్ కార్డు కాపీ', 'आधार कार्ड की प्रति'),
      t('Copy of pension ID card or pension book', 'పింఛను ఐడి కార్డు లేదా పింఛను పుస్తకం కాపీ', 'पेंशन आईडी कार्ड या पेंशन पुस्तिका की प्रति'),
      t('Copy of bank passbook first page', 'బ్యాంకు పాస్‌బుక్ మొదటి పేజీ కాపీ', 'बैंक पासबुक के पहले पन्ने की प्रति'),
    ],
  },

  ration: {
    title: t('Ration card correction', 'రేషన్ కార్డు సవరణ', 'राशन कार्ड सुधार'),
    fields: [
      field('name', true),
      field('village', true),
      field('mandal', true),
      field('district', true),
      field('office', true, {
        kind: 'office',
        label: t('Office', 'కార్యాలయం', 'कार्यालय'),
        question: t(
          'Which office is this letter for? For example, the Tahsildar office.',
          'ఈ లేఖ ఏ కార్యాలయానికి? ఉదాహరణకు, తహసీల్దార్ కార్యాలయం.',
          'यह पत्र किस कार्यालय के लिए है? जैसे, तहसीलदार कार्यालय।',
        ),
      }),
      field('reference_number', true, {
        kind: 'number',
        label: t('Ration card number', 'రేషన్ కార్డు నంబరు', 'राशन कार्ड नंबर'),
        question: t('What is your ration card number?', 'మీ రేషన్ కార్డు నంబరు ఏమిటి?', 'आपका राशन कार्ड नंबर क्या है?'),
      }),
      field('details', true, {
        label: t('What is wrong', 'ఏమి తప్పు', 'क्या गलत है'),
        question: t(
          'What is wrong in your ration card, and what should it be?',
          'రేషన్ కార్డులో ఏమి తప్పుగా ఉంది, అది ఎలా ఉండాలి?',
          'राशन कार्ड में क्या गलत है, और सही क्या होना चाहिए?',
        ),
      }),
    ],
    checklist: [
      t('Copy of Aadhaar card', 'ఆధార్ కార్డు కాపీ', 'आधार कार्ड की प्रति'),
      t('Copy of ration card', 'రేషన్ కార్డు కాపీ', 'राशन कार्ड की प्रति'),
      t(
        'Proof of the correct detail (for example Aadhaar or birth certificate)',
        'సరైన వివరానికి రుజువు (ఉదాహరణకు ఆధార్ లేదా జనన ధృవీకరణ పత్రం)',
        'सही जानकारी का प्रमाण (जैसे आधार या जन्म प्रमाणपत्र)',
      ),
    ],
  },

  electricity: {
    title: t('Electricity bill complaint', 'విద్యుత్ బిల్లు ఫిర్యాదు', 'बिजली बिल शिकायत'),
    fields: [
      field('name', true),
      field('village', true),
      field('mandal', true),
      field('district', true),
      field('office', true, {
        kind: 'office',
        label: t('Office', 'కార్యాలయం', 'कार्यालय'),
        question: t(
          'Which office is this letter for? For example, the electricity AE office.',
          'ఈ లేఖ ఏ కార్యాలయానికి? ఉదాహరణకు, విద్యుత్ ఏఈ కార్యాలయం.',
          'यह पत्र किस कार्यालय के लिए है? जैसे, बिजली विभाग का एई कार्यालय।',
        ),
      }),
      field('reference_number', true, {
        kind: 'number',
        label: t('Service connection number', 'సర్వీస్ కనెక్షన్ నంబరు', 'सर्विस कनेक्शन नंबर'),
        question: t(
          'What is your electricity service connection number?',
          'మీ విద్యుత్ సర్వీస్ కనెక్షన్ నంబరు ఏమిటి?',
          'आपका बिजली सर्विस कनेक्शन नंबर क्या है?',
        ),
      }),
      field('date', false, {
        kind: 'date',
        label: t('Bill month', 'బిల్లు నెల', 'बिल का महीना'),
        question: t('Which month is the bill for?', 'బిల్లు ఏ నెలది?', 'बिल किस महीने का है?'),
      }),
      field('amount', false, {
        kind: 'amount',
        label: t('Bill amount', 'బిల్లు మొత్తం', 'बिल की राशि'),
        question: t('How much is the bill?', 'బిల్లు మొత్తం ఎంత?', 'बिल की राशि कितनी है?'),
      }),
      field('details', true, {
        question: t('What is the problem with the bill?', 'బిల్లులో సమస్య ఏమిటి?', 'बिल में क्या समस्या है?'),
      }),
    ],
    checklist: [
      t('Copy of the latest electricity bill', 'తాజా విద్యుత్ బిల్లు కాపీ', 'नवीनतम बिजली बिल की प्रति'),
      t('Copy of the previous bill', 'గత బిల్లు కాపీ', 'पिछले बिल की प्रति'),
      t('Copy of Aadhaar card', 'ఆధార్ కార్డు కాపీ', 'आधार कार्ड की प्रति'),
    ],
  },

  school: {
    title: t('School certificate request', 'పాఠశాల సర్టిఫికేట్ కోసం', 'विद्यालय प्रमाणपत्र'),
    fields: [
      field('name', true),
      field('student_name', true, {
        kind: 'name',
        label: t('Student name', 'విద్యార్థి పేరు', 'विद्यार्थी का नाम'),
        question: t('What is the name of the student?', 'విద్యార్థి పేరు ఏమిటి?', 'विद्यार्थी का नाम क्या है?'),
      }),
      field('village', true),
      field('mandal', true),
      field('district', true),
      field('office', true, {
        kind: 'office',
        label: t('School name', 'పాఠశాల పేరు', 'विद्यालय का नाम'),
        question: t('What is the name of the school?', 'పాఠశాల పేరు ఏమిటి?', 'विद्यालय का नाम क्या है?'),
      }),
      field('reference_number', false, {
        kind: 'number',
        label: t('Admission number', 'అడ్మిషన్ నంబరు', 'दाखिला संख्या'),
        question: t('What is the admission number?', 'అడ్మిషన్ నంబరు ఏమిటి?', 'दाखिला संख्या क्या है?'),
      }),
      field('date', false, {
        kind: 'date',
        label: t('Studied until', 'ఎప్పటి వరకు చదివారు', 'कब तक पढ़ाई की'),
        question: t(
          'Until which year did the student study there?',
          'విద్యార్థి ఏ సంవత్సరం వరకు అక్కడ చదివారు?',
          'विद्यार्थी ने किस वर्ष तक वहाँ पढ़ाई की?',
        ),
      }),
      field('details', true, {
        label: t('Certificate needed', 'కావలసిన సర్టిఫికేట్', 'आवश्यक प्रमाणपत्र'),
        question: t(
          'Which certificate do you need, and why?',
          'మీకు ఏ సర్టిఫికేట్ కావాలి, ఎందుకు?',
          'आपको कौन सा प्रमाणपत्र चाहिए, और क्यों?',
        ),
      }),
    ],
    checklist: [
      t("Copy of the student's Aadhaar card", 'విద్యార్థి ఆధార్ కార్డు కాపీ', 'विद्यार्थी के आधार कार्ड की प्रति'),
      t('Any old school record or ID card, if you have one', 'పాత పాఠశాల రికార్డు లేదా ఐడి కార్డు (ఉంటే)', 'पुराना स्कूल रिकॉर्ड या आईडी कार्ड (यदि हो)'),
      t("Copy of parent's Aadhaar card", 'తల్లిదండ్రుల ఆధార్ కార్డు కాపీ', 'माता-पिता के आधार कार्ड की प्रति'),
    ],
  },
};

export const CHECKLIST_NOTE = t(
  'General list. Please confirm with the office.',
  'ఇది సాధారణ జాబితా. దయచేసి కార్యాలయంలో నిర్ధారించుకోండి.',
  'यह एक सामान्य सूची है। कृपया कार्यालय से पुष्टि करें।',
);

export const TYPE_KEYS = Object.keys(LETTER_TYPES);

export function fieldsFor(type) {
  const letter = LETTER_TYPES[type];
  if (!letter) throw new Error(`Unknown letter type: ${type}`);
  return letter.fields;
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
