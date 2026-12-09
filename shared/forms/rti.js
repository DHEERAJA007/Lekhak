import { t, opt, field, ADDRESS_FIELDS, RESIDENT } from './common.js';

export default {
  id: 'rti',
  icon: 'gavel',
  title: t('RTI: ask for information', 'ఆర్టీఐ: సమాచారం కోసం దరఖాస్తు', 'आरटीआई: सूचना के लिए आवेदन'),
  fields: [
    ...ADDRESS_FIELDS,
    field('office', true, {
      question: t(
        'Which office has the information? For example, the MPDO office.',
        'సమాచారం ఏ కార్యాలయంలో ఉంది? ఉదాహరణకు, ఎంపీడీఓ కార్యాలయం.',
        'सूचना किस कार्यालय में है? जैसे, बीडीओ कार्यालय।',
      ),
    }),
    field('details', true, {
      label: t('Information needed', 'కావలసిన సమాచారం', 'आवश्यक सूचना'),
      question: t(
        'What information do you want from this office?',
        'ఈ కార్యాలయం నుండి మీకు ఏ సమాచారం కావాలి?',
        'आपको इस कार्यालय से कौन सी सूचना चाहिए?',
      ),
    }),
    field('date', false, {
      kind: 'date',
      label: t('Time period', 'కాలం', 'अवधि'),
      question: t(
        'For which time period do you want this information? For example, 2024 to 2025.',
        'ఏ కాలానికి సంబంధించిన సమాచారం కావాలి? ఉదాహరణకు, 2024 నుండి 2025.',
        'किस अवधि की सूचना चाहिए? जैसे, 2024 से 2025।',
      ),
    }),
  ],
  checklist: [
    t(
      'Application fee (usually Rs. 10; check the rule in your state)',
      'దరఖాస్తు రుసుము (సాధారణంగా రూ. 10; మీ రాష్ట్ర నిబంధన చూసుకోండి)',
      'आवेदन शुल्क (आमतौर पर ₹10; अपने राज्य का नियम देखें)',
    ),
    t(
      'Copy of BPL (white) ration card, if you do not have to pay the fee',
      'రుసుము మినహాయింపు ఉంటే, తెల్ల రేషన్ కార్డు (బీపీఎల్) కాపీ',
      'शुल्क से छूट हो तो बीपीएल राशन कार्ड की प्रति',
    ),
    t('Copy of any ID card', 'ఏదైనా గుర్తింపు కార్డు కాపీ', 'किसी पहचान पत्र की प्रति'),
  ],
  hints: {
    topic: /\brti\b|right to information|ఆర్టీఐ|సమాచార హక్కు|आरटीआई|सूचना का अधिकार/iu,
    details:
      /information|details|copy|copies|status|list|records|samacharam|jankari|సమాచారం|వివరాలు|కాపీ|జాబితా|स्थिति|जानकारी|सूचना|प्रति|सूची|ब्योरा/iu,
    yearDates: true,
  },
  letter: {
    en: {
      to: 'To: The Public Information Officer, {office}.',
      subject: 'Subject: Request for information under the Right to Information Act.',
      body: [
        RESIDENT.en,
        'I request the following information from your office: "{details}"',
        opt('This information is for the period {date}.'),
        'I am ready to pay the application fee as per the rules.',
        'I kindly request you to give me this information within the time allowed by the Act.',
      ],
    },
    te: {
      to: 'స్వీకర్త: పౌర సమాచార అధికారి, {office}.',
      subject: 'విషయం: సమాచార హక్కు చట్టం కింద సమాచారం కోసం దరఖాస్తు.',
      body: [
        RESIDENT.te,
        'మీ కార్యాలయం నుండి నాకు ఈ సమాచారం కావాలి: "{details}"',
        opt('ఈ సమాచారం {date} కాలానికి సంబంధించినది.'),
        'నిబంధనల ప్రకారం దరఖాస్తు రుసుము చెల్లించడానికి నేను సిద్ధంగా ఉన్నాను.',
        'చట్టం నిర్ణయించిన గడువులోగా ఈ సమాచారం అందించవలసిందిగా కోరుతున్నాను.',
      ],
    },
    hi: {
      to: 'सेवा में: लोक सूचना अधिकारी, {office}।',
      subject: 'विषय: सूचना का अधिकार अधिनियम के अंतर्गत सूचना हेतु आवेदन।',
      body: [
        RESIDENT.hi,
        'मुझे आपके कार्यालय से यह सूचना चाहिए: "{details}"',
        opt('यह सूचना {date} की अवधि की है।'),
        'मैं नियमों के अनुसार आवेदन शुल्क देने के लिए तैयार हूँ।',
        'कृपया अधिनियम में तय समय-सीमा के भीतर यह सूचना दें।',
      ],
    },
  },
};
