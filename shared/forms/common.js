// Telugu and Hindi text must be proofread by a native speaker before real use.

export const t = (en, te, hi) => ({ en, te, hi });

export const opt = (text) => ({ text, optional: true });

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
  office: {
    kind: 'office',
    label: t('Office', 'కార్యాలయం', 'कार्यालय'),
  },
  details: {
    kind: 'text',
    label: t('Problem', 'సమస్య', 'समस्या'),
    question: t('Please tell the problem in your own words.', 'సమస్య ఏమిటో మీ మాటల్లో చెప్పండి.', 'अपने शब्दों में समस्या बताइए।'),
  },
};

export function field(key, required, overrides = {}) {
  return { key, required, ...BASE_FIELDS[key], ...overrides };
}

export const ADDRESS_FIELDS = [field('name', true), field('village', true), field('mandal', true), field('district', true)];

export const RESIDENT = t(
  'I, {name}, am a resident of {village} village in {mandal} mandal.',
  'నేను, {name}, {mandal} మండలం, {village} గ్రామ నివాసిని.',
  'मैं, {name}, मंडल {mandal} के ग्राम {village} का/की निवासी हूँ।',
);

export const LETTER_PARTS = {
  en: {
    from: 'From: {name},',
    address: '{village} village, {mandal} mandal, {district} district.',
    to: 'To: The {office}.',
    date: 'Date: {letter_date}',
    salutation: 'Respected Sir/Madam,',
    closing: 'Thanking you,',
    signoff: 'Yours faithfully,',
    signature: '{name}',
  },
  te: {
    from: 'పంపువారు: {name},',
    address: '{village} గ్రామం, {mandal} మండలం, {district} జిల్లా.',
    to: 'స్వీకర్త: {office} వారికి.',
    date: 'తేదీ: {letter_date}',
    salutation: 'అయ్యా/అమ్మా,',
    closing: 'ధన్యవాదాలతో,',
    signoff: 'మీ విధేయులు,',
    signature: '{name}',
  },
  hi: {
    from: 'प्रेषक: {name},',
    address: 'ग्राम {village}, मंडल {mandal}, ज़िला {district}।',
    to: 'सेवा में: {office}।',
    date: 'दिनांक: {letter_date}',
    salutation: 'महोदय/महोदया,',
    closing: 'धन्यवाद सहित,',
    signoff: 'भवदीय/भवदीया,',
    signature: '{name}',
  },
};

export const SYSTEM_FACTS = ['letter_date'];
