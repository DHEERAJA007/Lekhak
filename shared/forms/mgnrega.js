import { t, opt, field, ADDRESS_FIELDS, RESIDENT } from './common.js';

export default {
  id: 'mgnrega',
  icon: 'construction',
  title: t('MGNREGA wages not paid', 'ఉపాధి హామీ కూలి డబ్బులు అందలేదు', 'मनरेगा मज़दूरी नहीं मिली'),
  fields: [
    ...ADDRESS_FIELDS,
    field('office', true, {
      question: t(
        'Which office is this letter for? For example, the MPDO office.',
        'ఈ లేఖ ఏ కార్యాలయానికి? ఉదాహరణకు, ఎంపీడీఓ కార్యాలయం.',
        'यह पत्र किस कार्यालय के लिए है? जैसे, बीडीओ कार्यालय।',
      ),
    }),
    field('reference_number', true, {
      kind: 'number',
      label: t('Job card number', 'జాబ్ కార్డు నంబరు', 'जॉब कार्ड नंबर'),
      question: t('What is your job card number?', 'మీ జాబ్ కార్డు నంబరు ఏమిటి?', 'आपका जॉब कार्ड नंबर क्या है?'),
    }),
    field('date', true, {
      kind: 'date',
      label: t('Month of work', 'పని చేసిన నెల', 'काम का महीना'),
      question: t('In which month did you do the work?', 'మీరు ఏ నెలలో పని చేశారు?', 'आपने किस महीने में काम किया था?'),
    }),
    field('amount', false, {
      kind: 'amount',
      label: t('Wages due', 'రావలసిన కూలి', 'बकाया मज़दूरी'),
      question: t('How much money is due to you?', 'మీకు ఎంత డబ్బు రావాలి?', 'आपको कितने पैसे मिलने हैं?'),
    }),
    field('details', false),
  ],
  checklist: [
    t('Copy of job card', 'జాబ్ కార్డు కాపీ', 'जॉब कार्ड की प्रति'),
    t('Copy of Aadhaar card', 'ఆధార్ కార్డు కాపీ', 'आधार कार्ड की प्रति'),
    t('Copy of bank passbook first page', 'బ్యాంకు పాస్‌బుక్ మొదటి పేజీ కాపీ', 'बैंक पासबुक के पहले पन्ने की प्रति'),
  ],
  hints: {
    topic: /mgnrega|nrega|upadhi|job card|ఉపాధి హామీ|జాబ్ కార్డు|मनरेगा|जॉब कार्ड/iu,
    details: /not paid|not received|pending|wages|kooli|raaledu|కూలి|రాలేదు|అందలేదు|పెండింగ్|मज़दूरी|मजदूरी|नहीं मिल|बकाया/iu,
  },
  letter: {
    en: {
      subject: 'Subject: Request to pay my pending MGNREGA wages.',
      body: [
        RESIDENT.en,
        'My MGNREGA job card number is {reference_number}.',
        'I worked under MGNREGA in {date}, but I have not received my wages.',
        opt('The wages due to me are Rs. {amount}.'),
        opt('The problem in my own words: "{details}"'),
        'I kindly request you to look into this and pay my pending wages at the earliest.',
      ],
    },
    te: {
      subject: 'విషయం: పెండింగ్‌లో ఉన్న నా ఉపాధి హామీ కూలి చెల్లింపు కోసం విన్నపం.',
      body: [
        RESIDENT.te,
        'నా ఉపాధి హామీ జాబ్ కార్డు నంబరు {reference_number}.',
        'నేను {date} నెలలో ఉపాధి హామీ పని చేశాను, కానీ నాకు కూలి డబ్బులు అందలేదు.',
        opt('నాకు రావలసిన కూలి రూ. {amount}.'),
        opt('నా మాటల్లో సమస్య: "{details}"'),
        'దయచేసి ఈ విషయాన్ని పరిశీలించి, నా కూలి డబ్బులు త్వరగా చెల్లించవలసిందిగా కోరుతున్నాను.',
      ],
    },
    hi: {
      subject: 'विषय: बकाया मनरेगा मज़दूरी के भुगतान हेतु आवेदन।',
      body: [
        RESIDENT.hi,
        'मेरा मनरेगा जॉब कार्ड नंबर {reference_number} है।',
        'मैंने {date} में मनरेगा के अंतर्गत काम किया, पर मुझे मज़दूरी नहीं मिली है।',
        opt('मेरी बकाया मज़दूरी ₹ {amount} है।'),
        opt('मेरे शब्दों में समस्या: "{details}"'),
        'कृपया इस मामले की जाँच करके मेरी बकाया मज़दूरी शीघ्र दिलवाएँ।',
      ],
    },
  },
};
