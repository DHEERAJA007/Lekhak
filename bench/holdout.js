export const HOLDOUT = [
  {
    id: 'h-pension-1', form: 'pension', lang: 'te',
    text: 'అయ్యా, నా పేరు కనకయ్య. మేము వెల్దుర్తి గ్రామంలో ఉంటాము, వెల్దుర్తి మండలం, మెదక్ జిల్లా. జూలై 2025 నుండి వృద్ధాప్య పింఛను ఆగిపోయింది. పింఛను నంబరు 2290 1133 7. నెలకు 2016 రూపాయలు వచ్చేది.',
    expect: { name: 'కనకయ్య', village: 'వెల్దుర్తి', mandal: 'వెల్దుర్తి', district: 'మెదక్', reference_number: '2290 1133 7', date: 'జూలై 2025', amount: '2016', details: true },
  },
  {
    id: 'h-pension-2', form: 'pension', lang: 'en',
    text: 'Good morning. This is Rukmini speaking, from Tandur. Tandur village, Tandur mandal, Vikarabad district. For the last four months, since August 2025, my widow pension is not credited. ID is 88120 3344. Kindly address it to MPDO Tandur.',
    expect: { name: 'Rukmini', village: 'Tandur', mandal: 'Tandur', district: 'Vikarabad', office: ['MPDO Tandur', 'MPDO'], reference_number: '88120 3344', date: 'August 2025', details: true },
  },
  {
    id: 'h-ration-1', form: 'ration', lang: 'hi',
    text: 'जी, मेरा नाम रामप्रसाद है। हमारा गाँव लखनपुर है, ब्लॉक मलिहाबाद, ज़िला लखनऊ। राशन कार्ड में मेरी बहू का नाम नहीं जुड़ा है, गलती से छूट गया। कार्ड संख्या 0921 4455 1200 है।',
    expect: { name: 'रामप्रसाद', village: 'लखनपुर', mandal: 'मलिहाबाद', district: 'लखनऊ', reference_number: '0921 4455 1200', details: true },
  },
  {
    id: 'h-ration-2', form: 'ration', lang: 'en',
    text: 'Naa peru Swaroopa. Ration card lo maa ayana peru tappu ga print ayyindi, Suresh badulu Sures ani. Maadi Gajwel village, Gajwel mandal, Siddipet district. Card number 6123 0045 9987. Tahsildar office ki ivvali.',
    expect: { name: 'Swaroopa', village: 'Gajwel', mandal: 'Gajwel', district: 'Siddipet', office: ['Tahsildar office', 'Tahsildar'], reference_number: '6123 0045 9987', details: true },
  },
  {
    id: 'h-electricity-1', form: 'electricity', lang: 'hi',
    text: 'मेरा नाम दिनेश यादव है। गाँव कुसुमी, ब्लॉक सिरसी, ज़िला सीधी। हमारे घर का बिजली बिल दिसंबर 2025 में 9200 रुपये आया, मीटर खराब है। कनेक्शन नंबर 2005 6610 34 है।',
    expect: { name: 'दिनेश यादव', village: 'कुसुमी', mandal: 'सिरसी', district: 'सीधी', reference_number: '2005 6610 34', date: 'दिसंबर 2025', amount: '9200', details: true },
  },
  {
    id: 'h-electricity-2', form: 'electricity', lang: 'te',
    text: 'నా పేరు రాజమ్మ. మేము గుర్రంపోడు గ్రామం, గుర్రంపోడు మండలం, నల్గొండ జిల్లా. మా ఇంట్లో రెండు బల్బులే ఉన్నాయి, కానీ బిల్లు 2800 రూపాయలు వచ్చింది. సర్వీస్ నంబరు 1209 8877 65. విద్యుత్ ఏఈ కార్యాలయానికి ఫిర్యాదు.',
    expect: { name: 'రాజమ్మ', village: 'గుర్రంపోడు', mandal: 'గుర్రంపోడు', district: 'నల్గొండ', office: ['విద్యుత్ ఏఈ కార్యాలయం', 'విద్యుత్ కార్యాలయం'], reference_number: '1209 8877 65', amount: '2800', details: true },
  },
  {
    id: 'h-school-1', form: 'school', lang: 'te',
    text: 'నా పేరు శంకర్. మా అబ్బాయి పేరు వినయ్. మాది ఇబ్రహీంపట్నం గ్రామం, ఇబ్రహీంపట్నం మండలం, రంగారెడ్డి జిల్లా. వినయ్ ప్రభుత్వ ఉన్నత పాఠశాలలో 2023 వరకు చదివాడు. ఇంటర్ అడ్మిషన్ కోసం టీసీ కావాలి.',
    expect: { name: 'శంకర్', student_name: 'వినయ్', village: 'ఇబ్రహీంపట్నం', mandal: 'ఇబ్రహీంపట్నం', district: 'రంగారెడ్డి', office: ['ప్రభుత్వ ఉన్నత పాఠశాల'], date: '2023', details: true },
  },
  {
    id: 'h-school-2', form: 'school', lang: 'hi',
    text: 'मेरा नाम ममता है। मेरी बेटी का नाम प्रिया है। गाँव टांडा, ब्लॉक टांडा, ज़िला अंबेडकर नगर। प्रिया ने कस्तूरबा गांधी विद्यालय में 2022 तक पढ़ाई की। उसे चरित्र प्रमाणपत्र चाहिए।',
    expect: { name: 'ममता', student_name: 'प्रिया', village: 'टांडा', mandal: 'टांडा', district: 'अंबेडकर नगर', office: ['कस्तूरबा गांधी विद्यालय', 'गांधी विद्यालय'], date: '2022', details: true },
  },
  {
    id: 'h-hospital-1', form: 'hospital', lang: 'en',
    text: 'Myself Narayana, 71 years old. Village Peddapur, Mandal Choutuppal, District Yadadri. Doctor garu, I have sugar and leg swelling for one month. Going to Choutuppal CHC.',
    expect: { name: 'Narayana', age: '71', village: 'Peddapur', mandal: 'Choutuppal', district: 'Yadadri', office: ['Choutuppal CHC', 'CHC'], date: ['one month', 'for one month'], details: true },
  },
  {
    id: 'h-hospital-2', form: 'hospital', lang: 'hi',
    text: 'मेरा नाम गुड्डी है, उम्र 40 साल। गाँव बिलारी, ब्लॉक बिलारी, ज़िला मुरादाबाद। मुझे एक हफ़्ते से तेज़ बुखार और सिर दर्द है। ज़िला अस्पताल मुरादाबाद जाना है।',
    expect: { name: 'गुड्डी', age: '40', village: 'बिलारी', mandal: 'बिलारी', district: 'मुरादाबाद', office: ['ज़िला अस्पताल मुरादाबाद', 'ज़िला अस्पताल'], date: ['एक हफ़्ते से', 'एक हफ़्ते'], details: true },
  },
  {
    id: 'h-rti-1', form: 'rti', lang: 'en',
    text: 'My name is Joseph. I stay in Kollur village, Ramachandrapuram mandal, Sangareddy district. I want copies of the bills for the drainage work done in our colony. Send this to Gram Panchayat office.',
    expect: { name: 'Joseph', village: 'Kollur', mandal: 'Ramachandrapuram', district: 'Sangareddy', office: ['Gram Panchayat office', 'Gram Panchayat'], details: true },
  },
  {
    id: 'h-rti-2', form: 'rti', lang: 'te',
    text: 'నా పేరు పద్మ. గ్రామం చెన్నూరు, మండలం చెన్నూరు, జిల్లా మంచిర్యాల. ఇందిరమ్మ ఇళ్ల జాబితా కావాలి, 2024 నుండి 2025 వరకు. ఎంపీడీఓ కార్యాలయానికి దరఖాస్తు.',
    expect: { name: 'పద్మ', village: 'చెన్నూరు', mandal: 'చెన్నూరు', district: 'మంచిర్యాల', office: ['ఎంపీడీఓ కార్యాలయం', 'ఎంపీడీఓ'], date: ['2024 నుండి 2025', '2024 నుండి 2025 వరకు'], details: true },
  },
  {
    id: 'h-mgnrega-1', form: 'mgnrega', lang: 'te',
    text: 'నా పేరు మల్లయ్య. మాది నర్సాపూర్ గ్రామం, నర్సాపూర్ మండలం, మెదక్ జిల్లా. మే 2025 లో కాలువ పని చేశాను. ఇప్పటికీ కూలి రాలేదు. రావలసినది 6300 రూపాయలు. జాబ్ కార్డు నంబరు 1402 0098 0021.',
    expect: { name: 'మల్లయ్య', village: 'నర్సాపూర్', mandal: 'నర్సాపూర్', district: 'మెదక్', reference_number: '1402 0098 0021', date: 'మే 2025', amount: '6300', details: true },
  },
  {
    id: 'h-mgnrega-2', form: 'mgnrega', lang: 'hi',
    text: 'मेरा नाम बुधिया है। गाँव जमुआ, ब्लॉक जमुआ, ज़िला गिरिडीह। हमने अक्टूबर 2025 में सड़क का काम किया, मज़दूरी अब तक नहीं मिली। जॉब कार्ड 3311 2200 5566। बीडीओ कार्यालय को आवेदन।',
    expect: { name: 'बुधिया', village: 'जमुआ', mandal: 'जमुआ', district: 'गिरिडीह', office: ['बीडीओ कार्यालय', 'बीडीओ'], reference_number: '3311 2200 5566', date: 'अक्टूबर 2025', details: true },
  },
  {
    id: 'h-bank-1', form: 'bank', lang: 'hi',
    text: 'मेरा नाम शबनम है। गाँव कैराना, ब्लॉक कैराना, ज़िला शामली। मेरे खाते में अगस्त 2025 से गैस सब्सिडी जमा नहीं हुई। खाता संख्या 5021 7788 0034। बैंक ऑफ़ बड़ौदा कैराना शाखा को पत्र।',
    expect: { name: 'शबनम', village: 'कैराना', mandal: 'कैराना', district: 'शामली', office: ['बैंक ऑफ़ बड़ौदा कैराना शाखा', 'कैराना शाखा'], reference_number: '5021 7788 0034', date: 'अगस्त 2025', details: true },
  },
  {
    id: 'h-bank-2', form: 'bank', lang: 'en',
    text: 'I am Venkat Rao from Chevella village, Chevella mandal, Ranga Reddy district. 1500 rupees were cut from my account for an SMS charge, but I never got any SMS. Account number 7781 0023 4567. Please write to Union Bank Chevella branch.',
    expect: { name: 'Venkat Rao', village: 'Chevella', mandal: 'Chevella', district: 'Ranga Reddy', office: ['Union Bank Chevella branch'], reference_number: '7781 0023 4567', amount: '1500', details: true },
  },
];
