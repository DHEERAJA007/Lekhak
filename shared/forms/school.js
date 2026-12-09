import { t, opt, field, RESIDENT } from './common.js';

export default {
  id: 'school',
  icon: 'school',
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
  hints: {
    topic: /school|certificate|\btc\b|పాఠశాల|స్కూల్|సర్టిఫికేట్|టీసీ|स्कूल|विद्यालय|प्रमाणपत्र|टीसी/iu,
    details: /certificate|\btc\b|టీసీ|टीसी|transfer|bonafide|study|సర్టిఫికేట్|సర్టిఫికెట్|ధ్రువ|प्रमाणपत्र|सर्टिफिकेट/iu,
    office: { latin: 'School|Vidyalaya|Vidyalayam', native: 'పాఠశాల|స్కూల్|स्कूल|विद्यालय' },
    yearDates: true,
  },
  letter: {
    en: {
      to: 'To: The Headmaster, {office}.',
      subject: 'Subject: Request for a school certificate.',
      body: [
        RESIDENT.en,
        'This request is for the student {student_name}, who studied in your school.',
        opt('The admission number is {reference_number}.'),
        opt('{student_name} studied in your school until {date}.'),
        'The certificate needed, in my own words: "{details}"',
        'I kindly request you to issue the certificate at the earliest.',
      ],
    },
    te: {
      to: 'స్వీకర్త: ప్రధానోపాధ్యాయులు, {office}.',
      subject: 'విషయం: పాఠశాల సర్టిఫికేట్ కోసం విన్నపం.',
      body: [
        RESIDENT.te,
        'ఈ విన్నపం మీ పాఠశాలలో చదివిన విద్యార్థి {student_name} కోసం.',
        opt('అడ్మిషన్ నంబరు {reference_number}.'),
        opt('{student_name} మీ పాఠశాలలో {date} వరకు చదివారు.'),
        'కావలసిన సర్టిఫికేట్, నా మాటల్లో: "{details}"',
        'దయచేసి ఆ సర్టిఫికేట్‌ను త్వరగా ఇవ్వవలసిందిగా కోరుతున్నాను.',
      ],
    },
    hi: {
      to: 'सेवा में: प्रधानाध्यापक, {office}।',
      subject: 'विषय: विद्यालय प्रमाणपत्र हेतु आवेदन।',
      body: [
        RESIDENT.hi,
        'यह आवेदन आपके विद्यालय में पढ़े विद्यार्थी {student_name} के लिए है।',
        opt('दाखिला संख्या {reference_number} है।'),
        opt('{student_name} ने आपके विद्यालय में {date} तक पढ़ाई की।'),
        'आवश्यक प्रमाणपत्र, मेरे शब्दों में: "{details}"',
        'कृपया यह प्रमाणपत्र शीघ्र जारी करें।',
      ],
    },
  },
};
