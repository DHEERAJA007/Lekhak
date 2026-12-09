import { t, opt, field, ADDRESS_FIELDS, RESIDENT } from './common.js';

export default {
  id: 'hospital',
  icon: 'medical_services',
  title: t('Patient note for the doctor', 'డాక్టర్ కోసం రోగి వివరాలు', 'डॉक्टर के लिए मरीज़ का विवरण'),
  fields: [
    ...ADDRESS_FIELDS,
    field('age', false, {
      kind: 'number',
      label: t('Age', 'వయసు', 'उम्र'),
      question: t('How old are you?', 'మీ వయసు ఎంత?', 'आपकी उम्र कितनी है?'),
    }),
    field('office', true, {
      label: t('Hospital name', 'ఆసుపత్రి పేరు', 'अस्पताल का नाम'),
      question: t(
        'Which hospital or health centre is this for? For example, the PHC.',
        'ఇది ఏ ఆసుపత్రి లేదా ఆరోగ్య కేంద్రం కోసం? ఉదాహరణకు, పీహెచ్‌సీ.',
        'यह किस अस्पताल या स्वास्थ्य केंद्र के लिए है? जैसे, पीएचसी।',
      ),
    }),
    field('details', true, {
      label: t('Health problem', 'ఆరోగ్య సమస్య', 'स्वास्थ्य समस्या'),
      question: t(
        'What is your health problem? Tell it in your own words.',
        'మీ ఆరోగ్య సమస్య ఏమిటి? మీ మాటల్లో చెప్పండి.',
        'आपकी स्वास्थ्य समस्या क्या है? अपने शब्दों में बताइए।',
      ),
    }),
    field('date', false, {
      kind: 'date',
      label: t('Since when', 'ఎప్పటి నుండి', 'कब से'),
      question: t('Since when do you have this problem?', 'ఈ సమస్య ఎప్పటి నుండి ఉంది?', 'यह समस्या कब से है?'),
    }),
    field('reference_number', false, {
      kind: 'number',
      label: t('Health card number', 'ఆరోగ్య కార్డు నంబరు', 'स्वास्थ्य कार्ड नंबर'),
      question: t(
        'If you have a health card (Aarogyasri or Ayushman Bharat), what is its number?',
        'మీకు ఆరోగ్య కార్డు (ఆరోగ్యశ్రీ లేదా ఆయుష్మాన్ భారత్) ఉంటే, దాని నంబరు ఏమిటి?',
        'अगर आपके पास स्वास्थ्य कार्ड (आयुष्मान भारत) है, तो उसका नंबर क्या है?',
      ),
    }),
  ],
  checklist: [
    t('Copy of Aadhaar card', 'ఆధార్ కార్డు కాపీ', 'आधार कार्ड की प्रति'),
    t(
      'Health card (Aarogyasri or Ayushman Bharat), if you have one',
      'ఆరోగ్య కార్డు (ఆరోగ్యశ్రీ లేదా ఆయుష్మాన్ భారత్), ఉంటే',
      'स्वास्थ्य कार्ड (आयुष्मान भारत), यदि हो',
    ),
    t('Old prescriptions and test reports', 'పాత మందుల చీటీలు, పరీక్షల రిపోర్టులు', 'पुराने पर्चे और जाँच रिपोर्ट'),
    t('The medicines you take now', 'మీరు ఇప్పుడు వాడుతున్న మందులు', 'आप अभी जो दवाइयाँ लेते हैं'),
  ],
  hints: {
    topic: /hospital|doctor|fever|\bphc\b|ఆసుపత్రి|డాక్టర్|జ్వరం|अस्पताल|डॉक्टर|बुखार/iu,
    details:
      /pain|fever|cough|vomit|sugar|\bbp\b|breath|headache|stomach|injury|swelling|noppi|jvaram|jwaram|daggu|నొప్పి|జ్వరం|దగ్గు|వాంతులు|షుగర్|తలనొప్పి|కడుపు|దెబ్బ|వాపు|दर्द|बुखार|खांसी|खाँसी|उल्टी|शुगर|चक्कर|पेट|चोट|सूजन/iu,
    office: {
      latin: 'Hospital|hospital|Health Centre|Health Center|Clinic|Dispensary',
      native: 'ఆసుపత్రి|ఆస్పత్రి|హాస్పిటల్|దవాఖానా|ఆరోగ్య కేంద్రం|अस्पताल|हॉस्पिटल|दवाखाना|स्वास्थ्य केंद्र',
      names: 'PHC|CHC|Primary Health Centre|Community Health Centre|పీహెచ్‌సీ|పిహెచ్‌సి|पीएचसी',
    },
  },
  letter: {
    en: {
      to: 'To: The Doctor, {office}.',
      subject: 'Subject: My health details, for the doctor.',
      body: [
        RESIDENT.en,
        opt('My age is {age} years.'),
        opt('My health card number is {reference_number}.'),
        'My health problem in my own words: "{details}"',
        opt('I have had this problem since {date}.'),
        'I kindly request you to examine me and give the treatment I need.',
      ],
    },
    te: {
      to: 'స్వీకర్త: డాక్టర్ గారు, {office}.',
      subject: 'విషయం: డాక్టర్ గారి కోసం నా ఆరోగ్య వివరాలు.',
      body: [
        RESIDENT.te,
        opt('నా వయసు {age} సంవత్సరాలు.'),
        opt('నా ఆరోగ్య కార్డు నంబరు {reference_number}.'),
        'నా మాటల్లో నా ఆరోగ్య సమస్య: "{details}"',
        opt('ఈ సమస్య {date} నుండి ఉంది.'),
        'దయచేసి నన్ను పరీక్షించి, అవసరమైన చికిత్స అందించవలసిందిగా కోరుతున్నాను.',
      ],
    },
    hi: {
      to: 'सेवा में: डॉक्टर साहब, {office}।',
      subject: 'विषय: डॉक्टर के लिए मेरी स्वास्थ्य जानकारी।',
      body: [
        RESIDENT.hi,
        opt('मेरी उम्र {age} वर्ष है।'),
        opt('मेरा स्वास्थ्य कार्ड नंबर {reference_number} है।'),
        'मेरे शब्दों में मेरी स्वास्थ्य समस्या: "{details}"',
        opt('यह समस्या {date} से है।'),
        'कृपया मेरी जाँच करके आवश्यक इलाज करें।',
      ],
    },
  },
};
