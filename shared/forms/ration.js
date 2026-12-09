import { t, field, ADDRESS_FIELDS, RESIDENT } from './common.js';

export default {
  id: 'ration',
  icon: 'badge',
  title: t('Ration card correction', 'రేషన్ కార్డు సవరణ', 'राशन कार्ड सुधार'),
  fields: [
    ...ADDRESS_FIELDS,
    field('office', true, {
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
  hints: {
    topic: /ration|రేషన్|राशन/iu,
    details: /wrong|mistake|incorrect|spelling|missing|galat|tappu|తప్పు|తప్పుగా|गलत|गलती/iu,
  },
  letter: {
    en: {
      subject: 'Subject: Request to correct my ration card.',
      body: [
        RESIDENT.en,
        'My ration card number is {reference_number}.',
        'There is a mistake in my ration card: "{details}"',
        'I kindly request you to correct my ration card at the earliest.',
      ],
    },
    te: {
      subject: 'విషయం: నా రేషన్ కార్డులో సవరణ కోసం విన్నపం.',
      body: [
        RESIDENT.te,
        'నా రేషన్ కార్డు నంబరు {reference_number}.',
        'నా రేషన్ కార్డులో ఈ తప్పు ఉంది: "{details}"',
        'దయచేసి నా రేషన్ కార్డును త్వరగా సవరించవలసిందిగా కోరుతున్నాను.',
      ],
    },
    hi: {
      subject: 'विषय: राशन कार्ड में सुधार हेतु आवेदन।',
      body: [
        RESIDENT.hi,
        'मेरा राशन कार्ड नंबर {reference_number} है।',
        'मेरे राशन कार्ड में यह गलती है: "{details}"',
        'कृपया मेरे राशन कार्ड में शीघ्र सुधार करें।',
      ],
    },
  },
};
