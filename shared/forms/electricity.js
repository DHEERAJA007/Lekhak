import { t, opt, field, ADDRESS_FIELDS, RESIDENT } from './common.js';

export default {
  id: 'electricity',
  icon: 'bolt',
  title: t('Electricity bill complaint', 'విద్యుత్ బిల్లు ఫిర్యాదు', 'बिजली बिल शिकायत'),
  fields: [
    ...ADDRESS_FIELDS,
    field('office', true, {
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
  hints: {
    topic: /electricity|current bill|meter|కరెంట్|విద్యుత్|మీటర్|बिजली|मीटर/iu,
    details: /bill|high|extra|too much|ఎక్కువ|బిల్లు|बिल|ज़्यादा|ज्यादा/iu,
  },
  letter: {
    en: {
      subject: 'Subject: Complaint about my electricity bill.',
      body: [
        RESIDENT.en,
        'My service connection number is {reference_number}.',
        opt('This complaint is about my bill for {date}.'),
        opt('The bill amount is Rs. {amount}.'),
        'The problem in my own words: "{details}"',
        'I kindly request you to check my bill and correct it.',
      ],
    },
    te: {
      subject: 'విషయం: నా విద్యుత్ బిల్లుపై ఫిర్యాదు.',
      body: [
        RESIDENT.te,
        'నా సర్వీస్ కనెక్షన్ నంబరు {reference_number}.',
        opt('ఈ ఫిర్యాదు {date} బిల్లు గురించి.'),
        opt('బిల్లు మొత్తం రూ. {amount}.'),
        'నా మాటల్లో సమస్య: "{details}"',
        'దయచేసి నా బిల్లును పరిశీలించి సరిచేయవలసిందిగా కోరుతున్నాను.',
      ],
    },
    hi: {
      subject: 'विषय: बिजली बिल के संबंध में शिकायत।',
      body: [
        RESIDENT.hi,
        'मेरा सर्विस कनेक्शन नंबर {reference_number} है।',
        opt('यह शिकायत {date} के बिल के बारे में है।'),
        opt('बिल की राशि ₹ {amount} है।'),
        'मेरे शब्दों में समस्या: "{details}"',
        'कृपया मेरे बिल की जाँच करके उसे ठीक करें।',
      ],
    },
  },
};
