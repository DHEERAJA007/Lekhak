import { t, opt, field, ADDRESS_FIELDS, RESIDENT } from './common.js';

export default {
  id: 'bank',
  icon: 'account_balance',
  title: t('Bank account problem', 'బ్యాంకు ఖాతా సమస్య', 'बैंक खाते की समस्या'),
  fields: [
    ...ADDRESS_FIELDS,
    field('office', true, {
      label: t('Bank branch', 'బ్యాంకు శాఖ', 'बैंक शाखा'),
      question: t(
        'Which bank and branch is this for? For example, SBI Medak branch.',
        'ఇది ఏ బ్యాంకు, ఏ శాఖ కోసం? ఉదాహరణకు, ఎస్‌బీఐ మెదక్ శాఖ.',
        'यह किस बैंक और शाखा के लिए है? जैसे, एसबीआई आगरा शाखा।',
      ),
    }),
    field('reference_number', true, {
      kind: 'number',
      label: t('Account number', 'ఖాతా నంబరు', 'खाता संख्या'),
      question: t('What is your bank account number?', 'మీ బ్యాంకు ఖాతా నంబరు ఏమిటి?', 'आपकी बैंक खाता संख्या क्या है?'),
    }),
    field('details', true, {
      question: t('What is the problem with your account?', 'మీ ఖాతాలో సమస్య ఏమిటి?', 'आपके खाते में क्या समस्या है?'),
    }),
    field('date', false, {
      kind: 'date',
      label: t('Since when', 'ఎప్పటి నుండి', 'कब से'),
      question: t('Since when do you have this problem?', 'ఈ సమస్య ఎప్పటి నుండి ఉంది?', 'यह समस्या कब से है?'),
    }),
    field('amount', false, {
      kind: 'amount',
      label: t('Amount', 'మొత్తం', 'राशि'),
      question: t('Is any money involved? How much?', 'ఇందులో ఏదైనా డబ్బు ఉందా? ఎంత?', 'क्या इसमें कोई रकम है? कितनी?'),
    }),
  ],
  checklist: [
    t('Copy of bank passbook first page', 'బ్యాంకు పాస్‌బుక్ మొదటి పేజీ కాపీ', 'बैंक पासबुक के पहले पन्ने की प्रति'),
    t('Copy of Aadhaar card', 'ఆధార్ కార్డు కాపీ', 'आधार कार्ड की प्रति'),
    t(
      'Any message or slip about the problem, if you have one',
      'సమస్య గురించి వచ్చిన మెసేజ్ లేదా రసీదు (ఉంటే)',
      'समस्या से जुड़ा मैसेज या पर्ची (यदि हो)',
    ),
  ],
  hints: {
    topic: /\bbank\b|account|\batm\b|\bkyc\b|బ్యాంకు|బ్యాంక్|ఖాతా|बैंक|खाता/iu,
    details:
      /blocked|frozen|freeze|kyc|not credited|deducted|\batm\b|passbook|cut|ఆగిపోయింది|బ్లాక్|కట్|జమ కాలేదు|రాలేదు|बंद|ब्लॉक|कट|जमा नहीं|नहीं आया/iu,
    office: {
      latin: 'Bank|bank|Branch|branch',
      native: 'బ్యాంకు|బ్యాంక్|శాఖ|बैंक|शाखा',
      names: 'SBI|State Bank of India|ఎస్‌బీఐ|ఎస్బీఐ|एसबीआई',
    },
  },
  letter: {
    en: {
      to: 'To: The Branch Manager, {office}.',
      subject: 'Subject: Request to solve a problem with my bank account.',
      body: [
        RESIDENT.en,
        'My account number is {reference_number}.',
        'The problem in my own words: "{details}"',
        opt('I have had this problem since {date}.'),
        opt('The amount involved is Rs. {amount}.'),
        'I kindly request you to look into this and solve the problem at the earliest.',
      ],
    },
    te: {
      to: 'స్వీకర్త: బ్రాంచ్ మేనేజర్ గారు, {office}.',
      subject: 'విషయం: నా బ్యాంకు ఖాతా సమస్య పరిష్కారం కోసం విన్నపం.',
      body: [
        RESIDENT.te,
        'నా ఖాతా నంబరు {reference_number}.',
        'నా మాటల్లో సమస్య: "{details}"',
        opt('ఈ సమస్య {date} నుండి ఉంది.'),
        opt('ఇందులో ఉన్న మొత్తం రూ. {amount}.'),
        'దయచేసి ఈ విషయాన్ని పరిశీలించి, సమస్యను త్వరగా పరిష్కరించవలసిందిగా కోరుతున్నాను.',
      ],
    },
    hi: {
      to: 'सेवा में: शाखा प्रबंधक, {office}।',
      subject: 'विषय: मेरे बैंक खाते की समस्या के समाधान हेतु आवेदन।',
      body: [
        RESIDENT.hi,
        'मेरी खाता संख्या {reference_number} है।',
        'मेरे शब्दों में समस्या: "{details}"',
        opt('यह समस्या {date} से है।'),
        opt('इसमें शामिल राशि ₹ {amount} है।'),
        'कृपया इस मामले की जाँच करके समस्या का शीघ्र समाधान करें।',
      ],
    },
  },
};
