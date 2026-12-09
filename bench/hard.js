export const HARD = [
  {
    id: 'hard-correct-1', form: 'pension', lang: 'en', kind: 'self-correction',
    text: 'Naa peru Suresh. Pension ID 5566 7788, sorry, 5566 7789. Maadi Kodangal village, Kodangal mandal, Vikarabad district. June 2025 nundi pension raavatledu. MPDO office ki.',
    expect: { name: 'Suresh', village: 'Kodangal', mandal: 'Kodangal', district: 'Vikarabad', office: ['MPDO office', 'MPDO'], reference_number: '5566 7789', date: 'June 2025', details: true },
  },
  {
    id: 'hard-correct-2', form: 'electricity', lang: 'te', kind: 'self-correction',
    text: 'నా పేరు శ్రీదేవి. మా గ్రామం ఆలేరు, మండలం ఆలేరు, జిల్లా యాదాద్రి. బిల్లు 3400 రూపాయలు వచ్చింది. సర్వీస్ నంబరు 4455 6677 88, కాదు కాదు, 4455 6677 89. బిల్లు చాలా ఎక్కువ వచ్చింది.',
    expect: { name: 'శ్రీదేవి', village: 'ఆలేరు', mandal: 'ఆలేరు', district: 'యాదాద్రి', reference_number: '4455 6677 89', amount: '3400', details: true },
  },
  {
    id: 'hard-correct-3', form: 'bank', lang: 'hi', kind: 'self-correction',
    text: 'मेरा नाम अनीता है। गाँव पिपरी, ब्लॉक पिपरी, ज़िला सोनभद्र। खाता संख्या 2211 3344 5566, माफ़ कीजिए, 2211 3344 5567 है। मेरे खाते से 500 रुपये कट गए। एसबीआई पिपरी शाखा को पत्र।',
    expect: { name: 'अनीता', village: 'पिपरी', mandal: 'पिपरी', district: 'सोनभद्र', office: ['एसबीआई पिपरी शाखा'], reference_number: '2211 3344 5567', amount: '500', details: true },
  },
  {
    id: 'hard-negation-1', form: 'pension', lang: 'en', kind: 'negation',
    text: 'My name is Kavitha. Not Medak district, I am from Siddipet district. Ramayampet village, Ramayampet mandal. Pension stopped since April 2025. ID 9988 7766.',
    expect: { name: 'Kavitha', village: 'Ramayampet', mandal: 'Ramayampet', district: 'Siddipet', reference_number: '9988 7766', date: 'April 2025', details: true },
  },
  {
    id: 'hard-negation-2', form: 'ration', lang: 'te', kind: 'negation',
    text: 'నా పేరు రాధ. మాది తాండూర్ గ్రామం. తాండూర్ మండలం కాదు, బషీరాబాద్ మండలం. వికారాబాద్ జిల్లా. రేషన్ కార్డులో నా పేరు తప్పుగా ఉంది. కార్డు నంబరు 7700 1122 3344.',
    expect: { name: 'రాధ', village: 'తాండూర్', mandal: 'బషీరాబాద్', district: 'వికారాబాద్', reference_number: '7700 1122 3344', details: true },
  },
  {
    id: 'hard-words-1', form: 'pension', lang: 'te', kind: 'number words',
    text: 'నా పేరు ఎల్లయ్య. మాది మల్లాపూర్ గ్రామం, మెట్‌పల్లి మండలం, జగిత్యాల జిల్లా. నెలకు రెండు వేల పదహారు రూపాయలు పింఛను వచ్చేది, మార్చి 2025 నుండి రావడం లేదు. పింఛను ఐడి 3344 5566.',
    expect: { name: 'ఎల్లయ్య', village: 'మల్లాపూర్', mandal: 'మెట్‌పల్లి', district: 'జగిత్యాల', reference_number: '3344 5566', date: 'మార్చి 2025', amount: '2016', details: true },
  },
  {
    id: 'hard-words-2', form: 'pension', lang: 'hi', kind: 'number words',
    text: 'मेरा नाम रामदेव है। गाँव बड़ागाँव, ब्लॉक बड़ागाँव, ज़िला वाराणसी। हर महीने पंद्रह सौ रुपये पेंशन मिलती थी, जनवरी 2025 से बंद है। पेंशन आईडी 6677 8899 है।',
    expect: { name: 'रामदेव', village: 'बड़ागाँव', mandal: 'बड़ागाँव', district: 'वाराणसी', reference_number: '6677 8899', date: 'जनवरी 2025', amount: '1500', details: true },
  },
  {
    id: 'hard-words-3', form: 'electricity', lang: 'en', kind: 'number words',
    text: 'My name is Joseph. The bill came two thousand five hundred rupees for September 2025. Service connection number 1100 2200 33. Kollur village, Ramachandrapuram mandal, Sangareddy district. The meter is faulty.',
    expect: { name: 'Joseph', village: 'Kollur', mandal: 'Ramachandrapuram', district: 'Sangareddy', reference_number: '1100 2200 33', date: 'September 2025', amount: '2500', details: true },
  },
  {
    id: 'hard-words-4', form: 'mgnrega', lang: 'en', kind: 'number words',
    text: 'Naa peru Lakshmi. Job card number four four seven one two two nine zero. Kondapur village, Medak mandal, Sangareddy district. August 2025 lo pani chesanu, wages not paid.',
    expect: { name: 'Lakshmi', village: 'Kondapur', mandal: 'Medak', district: 'Sangareddy', reference_number: '44712290', date: 'August 2025', details: true },
  },
  {
    id: 'hard-date-1', form: 'pension', lang: 'te', kind: 'date in words',
    text: 'నా పేరు సుమలత. పదిహేను మార్చి 2025 నుండి పింఛను రావడం లేదు. మాది నర్సాపూర్ గ్రామం, నర్సాపూర్ మండలం, మెదక్ జిల్లా. పింఛను ఐడి 1234 9876.',
    expect: { name: 'సుమలత', village: 'నర్సాపూర్', mandal: 'నర్సాపూర్', district: 'మెదక్', reference_number: '1234 9876', date: ['పదిహేను మార్చి 2025', '15 మార్చి 2025'], details: true },
  },
  {
    id: 'hard-date-2', form: 'pension', lang: 'hi', kind: 'date in words',
    text: 'मेरा नाम सरला है। दस जनवरी 2025 से पेंशन नहीं मिली। गाँव खेड़ा, ब्लॉक खेड़ा, ज़िला अलीगढ़। पेंशन आईडी 4321 8765 है।',
    expect: { name: 'सरला', village: 'खेड़ा', mandal: 'खेड़ा', district: 'अलीगढ़', reference_number: '4321 8765', date: ['दस जनवरी 2025', '10 जनवरी 2025'], details: true },
  },
  {
    id: 'hard-people-1', form: 'school', lang: 'te', kind: 'two people',
    text: 'నా పేరు వెంకటేష్. మా అమ్మాయి పేరు స్వప్న. స్వప్న స్నేహితురాలు రమ్య కూడా అక్కడే చదివింది. మాది చేవెళ్ల గ్రామం, చేవెళ్ల మండలం, రంగారెడ్డి జిల్లా. ప్రభుత్వ ఉన్నత పాఠశాలలో 2023 వరకు చదివింది. టీసీ కావాలి.',
    expect: { name: 'వెంకటేష్', student_name: 'స్వప్న', village: 'చేవెళ్ల', mandal: 'చేవెళ్ల', district: 'రంగారెడ్డి', office: ['ప్రభుత్వ ఉన్నత పాఠశాల'], date: '2023', details: true },
  },
  {
    id: 'hard-people-2', form: 'hospital', lang: 'hi', kind: 'two people',
    text: 'मेरा नाम मोहन है, मैं अपनी माँ कमला देवी के लिए बोल रहा हूँ। उम्र 68 साल। गाँव टिकरी, ब्लॉक टिकरी, ज़िला बागपत। उन्हें तीन दिन से तेज़ बुखार है। बागपत ज़िला अस्पताल जाना है।',
    expect: { name: 'कमला देवी', age: '68', village: 'टिकरी', mandal: 'टिकरी', district: 'बागपत', office: ['बागपत ज़िला अस्पताल', 'ज़िला अस्पताल'], date: ['तीन दिन', 'तीन दिन से'], details: true },
  },
  {
    id: 'hard-nopunct-1', form: 'pension', lang: 'en', kind: 'no punctuation',
    text: 'my name is ravi kumar kondapur village medak mandal sangareddy district pension not coming since may 2025 pension id 4455 6677 please write to mpdo office',
    expect: { name: 'ravi kumar', village: 'kondapur', mandal: 'medak', district: 'sangareddy', office: ['mpdo office', 'mpdo'], reference_number: '4455 6677', date: 'may 2025', details: true },
  },
  {
    id: 'hard-nopunct-2', form: 'pension', lang: 'te', kind: 'no punctuation',
    text: 'నా పేరు గంగమ్మ మాది ఆలేరు గ్రామం ఆలేరు మండలం యాదాద్రి జిల్లా నాకు జూలై 2025 నుండి పింఛను రావడం లేదు పింఛను ఐడి 7788 9900',
    expect: { name: 'గంగమ్మ', village: 'ఆలేరు', mandal: 'ఆలేరు', district: 'యాదాద్రి', reference_number: '7788 9900', date: 'జూలై 2025', details: true },
  },
  {
    id: 'hard-nopunct-3', form: 'electricity', lang: 'hi', kind: 'no punctuation',
    text: 'मेरा नाम शिव कुमार गाँव रसूलपुर ब्लॉक मलिहाबाद ज़िला लखनऊ अगस्त 2025 से बिजली बिल 4200 रुपये आया मीटर खराब है कनेक्शन नंबर 3322 1100',
    expect: { name: 'शिव कुमार', village: 'रसूलपुर', mandal: 'मलिहाबाद', district: 'लखनऊ', reference_number: '3322 1100', date: 'अगस्त 2025', amount: '4200', details: true },
  },
  {
    id: 'hard-filler-1', form: 'ration', lang: 'te', kind: 'fillers',
    text: 'అంటే నా పేరు అంటే సావిత్రి అండి. మాది అంటే బొమ్మలరామారం గ్రామం, బొమ్మలరామారం మండలం, యాదాద్రి జిల్లా. అంటే రేషన్ కార్డులో మా అబ్బాయి పేరు తప్పుగా ఉంది అండి. కార్డు నంబరు 5566 1100 2233.',
    expect: { name: 'సావిత్రి', village: 'బొమ్మలరామారం', mandal: 'బొమ్మలరామారం', district: 'యాదాద్రి', reference_number: '5566 1100 2233', details: true },
  },
  {
    id: 'hard-filler-2', form: 'mgnrega', lang: 'hi', kind: 'fillers',
    text: 'देखिए मतलब मेरा नाम मतलब रामकली है। गाँव चिनहट, ब्लॉक चिनहट, ज़िला लखनऊ। मतलब मनरेगा में अक्टूबर 2025 में काम किया था, मज़दूरी नहीं मिली। जॉब कार्ड 1212 3434 5656।',
    expect: { name: 'रामकली', village: 'चिनहट', mandal: 'चिनहट', district: 'लखनऊ', reference_number: '1212 3434 5656', date: 'अक्टूबर 2025', details: true },
  },
  {
    id: 'hard-twice-1', form: 'pension', lang: 'en', kind: 'said twice',
    text: 'My name is Anil. Kondapur village, Medak mandal, Sangareddy district. I went to the Collector office but they sent me to the MPDO office. Please write to the MPDO office. Pension ID 2468 1357. Not received since February 2025.',
    expect: { name: 'Anil', village: 'Kondapur', mandal: 'Medak', district: 'Sangareddy', office: ['MPDO office'], reference_number: '2468 1357', date: 'February 2025', details: true },
  },
  {
    id: 'hard-twice-2', form: 'pension', lang: 'hi', kind: 'said twice',
    text: 'मेरा नाम सीता है। गाँव भरथना, ब्लॉक भरथना, ज़िला इटावा। मार्च 2024 में पेंशन शुरू हुई थी, लेकिन अक्टूबर 2025 से बंद है। पेंशन आईडी 1357 2468 है।',
    expect: { name: 'सीता', village: 'भरथना', mandal: 'भरथना', district: 'इटावा', reference_number: '1357 2468', date: 'अक्टूबर 2025', details: true },
  },
];
