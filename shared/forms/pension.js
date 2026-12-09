import { t, opt, field, ADDRESS_FIELDS, RESIDENT } from './common.js';

export default {
  id: 'pension',
  icon: 'account_balance_wallet',
  title: t('Pension not received', 'పింఛను అందలేదు', 'पेंशन नहीं मिली'),
  fields: [
    ...ADDRESS_FIELDS,
    field('office', true, {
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
  hints: {
    topic: /pension|pinchan|pinchanu|పింఛను|పింఛన్|పెన్షన్|पेंशन/iu,
    details: /problem|issue|stopped|not received|not coming|not come|has not|hasn't|raavatledu|ravatledu|aagipoyindi|ఆగిపోయింది|రావడం లేదు|बंद|नहीं मिल/iu,
  },
  letter: {
    en: {
      subject: 'Subject: Request to release my pending pension.',
      body: [
        RESIDENT.en,
        'My pension ID number is {reference_number}.',
        'I have not received my pension since {date}.',
        opt('My monthly pension amount is Rs. {amount}.'),
        opt('The problem in my own words: "{details}"'),
        'I kindly request you to look into this and release my pending pension at the earliest.',
      ],
    },
    te: {
      subject: 'విషయం: నిలిచిపోయిన నా పింఛను విడుదల కోసం విన్నపం.',
      body: [
        RESIDENT.te,
        'నా పింఛను ఐడి నంబరు {reference_number}.',
        '{date} నుండి నాకు పింఛను అందలేదు.',
        opt('నా నెలవారీ పింఛను రూ. {amount}.'),
        opt('నా మాటల్లో సమస్య: "{details}"'),
        'దయచేసి ఈ విషయాన్ని పరిశీలించి, నా పింఛనును త్వరగా విడుదల చేయవలసిందిగా కోరుతున్నాను.',
      ],
    },
    hi: {
      subject: 'विषय: रुकी हुई पेंशन जारी करने हेतु आवेदन।',
      body: [
        RESIDENT.hi,
        'मेरी पेंशन आईडी संख्या {reference_number} है।',
        'मुझे {date} से पेंशन नहीं मिली है।',
        opt('मेरी मासिक पेंशन राशि ₹ {amount} है।'),
        opt('मेरे शब्दों में समस्या: "{details}"'),
        'कृपया इस मामले की जाँच करके मेरी रुकी हुई पेंशन शीघ्र जारी करें।',
      ],
    },
  },
};
