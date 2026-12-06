export const STORIES = [
  {
    id: 'pension-1', form: 'pension', lang: 'en',
    text: 'Namaskaram sir. Naa peru Venkata Ramana. Maadi Ippaguda village, Shankarpalle mandal, Ranga Reddy district. Old age pension rendu nelaluga raavatledu, June 2025 nundi aagipoyindi. Pension ID 7781 2290 4416. Nelaku 2016 rupees vastayi. MPDO office ki letter kavali.',
    expect: { name: 'Venkata Ramana', village: 'Ippaguda', mandal: 'Shankarpalle', district: 'Ranga Reddy', office: ['MPDO office', 'MPDO'], reference_number: '7781 2290 4416', date: 'June 2025', amount: '2016', details: true },
  },
  {
    id: 'pension-2', form: 'pension', lang: 'te',
    text: 'నా పేరు సత్యవతి. నేను వితంతువును. మాది పెద్దాపురం గ్రామం, కాకినాడ జిల్లా, పెద్దాపురం మండలం. ఏప్రిల్ 2025 నుండి నాకు పింఛను రావడం లేదు. నా పింఛను ఐడి 1029 3847 56. ఎంపీడీఓ కార్యాలయానికి లేఖ రాయాలి.',
    expect: { name: 'సత్యవతి', village: 'పెద్దాపురం', mandal: 'పెద్దాపురం', district: 'కాకినాడ', office: ['ఎంపీడీఓ కార్యాలయం', 'ఎంపీడీఓ'], reference_number: '1029 3847 56', date: 'ఏప్రిల్ 2025', details: true },
  },
  {
    id: 'pension-3', form: 'pension', lang: 'hi',
    text: 'नमस्ते साहब। मेरा नाम रामवती है। मैं गाँव सिरसा, ब्लॉक खैरागढ़, ज़िला आगरा की रहने वाली हूँ। मेरी वृद्धावस्था पेंशन जनवरी 2025 से बंद है। हर महीने 1000 रुपये मिलते थे। पेंशन आईडी 5512 0098 7734 है। पत्र बीडीओ कार्यालय को लिखना है।',
    expect: { name: 'रामवती', village: 'सिरसा', mandal: 'खैरागढ़', district: 'आगरा', office: ['बीडीओ कार्यालय', 'बीडीओ'], reference_number: '5512 0098 7734', date: 'जनवरी 2025', amount: '1000', details: true },
  },
  {
    id: 'pension-4', form: 'pension', lang: 'en',
    text: 'Hello, my name is Mary Kumari. I live in Chinna Kodur village of Siddipet district, Chinna Kodur mandal. My disability pension has not come since February 2025. My pension ID number is 33019 88120. Please write to the MPDO office.',
    expect: { name: 'Mary Kumari', village: 'Chinna Kodur', mandal: 'Chinna Kodur', district: 'Siddipet', office: ['MPDO office', 'MPDO'], reference_number: '33019 88120', date: 'February 2025', details: true },
  },
  {
    id: 'pension-5', form: 'pension', lang: 'te',
    text: 'నా పేరు పోచయ్య. నా ఊరు మల్లారం, మండలం కాటారం, జిల్లా జయశంకర్ భూపాలపల్లి. మూడు నెలలుగా పింఛను రావడం లేదు. ఐడి కార్డు పోయింది, నంబరు గుర్తు లేదు.',
    expect: { name: 'పోచయ్య', village: 'మల్లారం', mandal: 'కాటారం', district: 'జయశంకర్ భూపాలపల్లి', details: true },
  },
  {
    id: 'pension-6', form: 'pension', lang: 'hi',
    text: 'मेरा नाम मोहन लाल है। गाँव बरौली, ब्लॉक सादाबाद, ज़िला हाथरस। मार्च 2025 से पेंशन नहीं मिली। पेंशन आईडी 4420 1187 है। महीने की पेंशन 1500 रुपये है। तहसीलदार कार्यालय को पत्र भेजना है।',
    expect: { name: 'मोहन लाल', village: 'बरौली', mandal: 'सादाबाद', district: 'हाथरस', office: ['तहसीलदार कार्यालय', 'तहसीलदार'], reference_number: '4420 1187', date: 'मार्च 2025', amount: '1500', details: true },
  },
  {
    id: 'pension-7', form: 'pension', lang: 'en',
    text: 'Sir naa peru Shaik Fatima. Pension raavatledu sir, last May 2025 nundi. Maadi Nandigama village. Nandigama mandal, NTR district. Amount 3000 rupees. ID 6670 4412 9081. MRO office ki raayandi.',
    expect: { name: 'Shaik Fatima', village: 'Nandigama', mandal: 'Nandigama', district: 'NTR', office: ['MRO office', 'MRO'], reference_number: '6670 4412 9081', date: 'May 2025', amount: '3000', details: true },
  },

  {
    id: 'ration-1', form: 'ration', lang: 'en',
    text: 'Naa peru Lakshmi Bai. Maadi Gudur village, Narayanpet mandal, Narayanpet district. Ration card lo naa peru spelling tappuga undi, Laxmi ani raasaru. Card number 2210 3345 6678. Tahsildar office ki letter.',
    expect: { name: 'Lakshmi Bai', village: 'Gudur', mandal: 'Narayanpet', district: 'Narayanpet', office: ['Tahsildar office', 'Tahsildar'], reference_number: '2210 3345 6678', details: true },
  },
  {
    id: 'ration-2', form: 'ration', lang: 'te',
    text: 'నా పేరు రమేష్. మా గ్రామం కోడూరు, మండలం కోడూరు, జిల్లా కృష్ణా. రేషన్ కార్డులో మా అమ్మాయి వయసు తప్పుగా ఉంది. రేషన్ కార్డు నంబరు 0412 7788 9900. తహసీల్దార్ కార్యాలయానికి రాయాలి.',
    expect: { name: 'రమేష్', village: 'కోడూరు', mandal: 'కోడూరు', district: 'కృష్ణా', office: ['తహసీల్దార్ కార్యాలయం', 'తహసీల్దార్'], reference_number: '0412 7788 9900', details: true },
  },
  {
    id: 'ration-3', form: 'ration', lang: 'hi',
    text: 'मेरा नाम गीता देवी है। मैं गाँव मझौली, ब्लॉक सिकंदरपुर, ज़िला बलिया से हूँ। राशन कार्ड में मेरे पति का नाम गलत लिखा है। राशन कार्ड नंबर 1088 2299 3311 है। पत्र तहसीलदार कार्यालय को।',
    expect: { name: 'गीता देवी', village: 'मझौली', mandal: 'सिकंदरपुर', district: 'बलिया', office: ['तहसीलदार कार्यालय', 'तहसीलदार'], reference_number: '1088 2299 3311', details: true },
  },
  {
    id: 'ration-4', form: 'ration', lang: 'en',
    text: "My name is Abdul Rahim. I am from Kosgi village, Kosgi mandal, Narayanpet district. My son's name is missing in the ration card. Ration card number is 7734 1120 0098. Please send it to the Civil Supplies office.",
    expect: { name: 'Abdul Rahim', village: 'Kosgi', mandal: 'Kosgi', district: 'Narayanpet', office: ['Civil Supplies office'], reference_number: '7734 1120 0098', details: true },
  },
  {
    id: 'ration-5', form: 'ration', lang: 'te',
    text: 'నా పేరు అనసూయ. ఊరు బొమ్మలరామారం, బొమ్మలరామారం మండలం, యాదాద్రి భువనగిరి జిల్లా. రేషన్ కార్డులో నా పేరు తప్పుగా ఉంది. కార్డు నంబరు ఇప్పుడు నా దగ్గర లేదు.',
    expect: { name: 'అనసూయ', village: 'బొమ్మలరామారం', mandal: 'బొమ్మలరామారం', district: 'యాదాద్రి భువనగిరి', details: true },
  },
  {
    id: 'ration-6', form: 'ration', lang: 'hi',
    text: 'मेरा नाम सलमा है। गाँव रसूलपुर, ब्लॉक फिरोज़ाबाद, ज़िला फिरोज़ाबाद। राशन कार्ड में पता गलत है। कार्ड नंबर 6612 0045 है। बीडीओ कार्यालय को लिखना है।',
    expect: { name: 'सलमा', village: 'रसूलपुर', mandal: 'फिरोज़ाबाद', district: 'फिरोज़ाबाद', office: ['बीडीओ कार्यालय', 'बीडीओ'], reference_number: '6612 0045', details: true },
  },

  {
    id: 'electricity-1', form: 'electricity', lang: 'en',
    text: 'Naa peru Srinivas. Maadi Alair village, Alair mandal, Yadadri district. Ee nela current bill 4850 rupees vachindi, mamulga 400 vastundi. Service number 1123 4456 78. October 2025 bill. Electricity AE office ki letter.',
    expect: { name: 'Srinivas', village: 'Alair', mandal: 'Alair', district: 'Yadadri', office: ['Electricity AE office', 'AE office'], reference_number: '1123 4456 78', date: 'October 2025', amount: '4850', details: true },
  },
  {
    id: 'electricity-2', form: 'electricity', lang: 'te',
    text: 'నా పేరు జయమ్మ. మా గ్రామం చిట్యాల, మండలం చిట్యాల, జిల్లా నల్గొండ. సెప్టెంబర్ 2025 బిల్లు చాలా ఎక్కువ వచ్చింది. బిల్లు 3200 రూపాయలు. సర్వీస్ కనెక్షన్ నంబరు 5566 7788 12. విద్యుత్ కార్యాలయానికి రాయాలి.',
    expect: { name: 'జయమ్మ', village: 'చిట్యాల', mandal: 'చిట్యాల', district: 'నల్గొండ', office: ['విద్యుత్ కార్యాలయం'], reference_number: '5566 7788 12', date: 'సెప్టెంబర్ 2025', amount: '3200', details: true },
  },
  {
    id: 'electricity-3', form: 'electricity', lang: 'hi',
    text: 'मेरा नाम राजेश कुमार है। गाँव पिपरिया, ब्लॉक सोहागपुर, ज़िला नर्मदापुरम। अगस्त 2025 का बिजली बिल 6000 रुपये आया है, जबकि घर में सिर्फ़ दो बल्ब हैं। कनेक्शन नंबर 9988 1122 है। बिजली कार्यालय को पत्र।',
    expect: { name: 'राजेश कुमार', village: 'पिपरिया', mandal: 'सोहागपुर', district: 'नर्मदापुरम', office: ['बिजली कार्यालय'], reference_number: '9988 1122', date: 'अगस्त 2025', amount: '6000', details: true },
  },
  {
    id: 'electricity-4', form: 'electricity', lang: 'en',
    text: 'I am Pradeep Reddy from Moinabad village, Moinabad mandal, Ranga Reddy district. The meter is faulty and my bill is too high. Bill amount Rs. 2750 for November 2025. Service connection number 4500 2311 87. Write to the Electricity office.',
    expect: { name: 'Pradeep Reddy', village: 'Moinabad', mandal: 'Moinabad', district: 'Ranga Reddy', office: ['Electricity office'], reference_number: '4500 2311 87', date: 'November 2025', amount: '2750', details: true },
  },
  {
    id: 'electricity-5', form: 'electricity', lang: 'te',
    text: 'నా పేరు బాలరాజు. కొండాపూర్ గ్రామం, మెదక్ మండలం, సంగారెడ్డి జిల్లా. కరెంట్ బిల్లు రెండు సార్లు వచ్చింది. సర్వీస్ నంబరు 3344 5566 01.',
    expect: { name: 'బాలరాజు', village: 'కొండాపూర్', mandal: 'మెదక్', district: 'సంగారెడ్డి', reference_number: '3344 5566 01', details: true },
  },
  {
    id: 'electricity-6', form: 'electricity', lang: 'hi',
    text: 'मेरा नाम कमला है। गाँव धनौरा, ब्लॉक धनौरा, ज़िला अमरोहा। मेरा मीटर जल गया था, फिर भी बिल 1800 रुपये आया। कनेक्शन नंबर 7720 3381 है। बिजली कार्यालय को लिखना है।',
    expect: { name: 'कमला', village: 'धनौरा', mandal: 'धनौरा', district: 'अमरोहा', office: ['बिजली कार्यालय'], reference_number: '7720 3381', amount: '1800', details: true },
  },

  {
    id: 'school-1', form: 'school', lang: 'en',
    text: 'Naa peru Narsimha. Maa abbayi peru Raju. Maadi Kondapur village, Medak mandal, Sangareddy district. Raju Zilla Parishad High School lo 2022 varaku chadivadu. Transfer certificate kavali, vere school lo cherchali.',
    expect: { name: 'Narsimha', student_name: 'Raju', village: 'Kondapur', mandal: 'Medak', district: 'Sangareddy', office: ['Zilla Parishad High School'], date: '2022', details: true },
  },
  {
    id: 'school-2', form: 'school', lang: 'te',
    text: 'నా పేరు సుజాత. మా అమ్మాయి పేరు దివ్య. మా ఊరు రామాపురం, మండలం రామాపురం, జిల్లా ఖమ్మం. దివ్య ప్రభుత్వ ఉన్నత పాఠశాలలో 2024 వరకు చదివింది. బోనఫైడ్ సర్టిఫికేట్ కావాలి. అడ్మిషన్ నంబరు 4521.',
    expect: { name: 'సుజాత', student_name: 'దివ్య', village: 'రామాపురం', mandal: 'రామాపురం', district: 'ఖమ్మం', office: ['ప్రభుత్వ ఉన్నత పాఠశాల'], reference_number: '4521', date: '2024', details: true },
  },
  {
    id: 'school-3', form: 'school', lang: 'hi',
    text: 'मेरा नाम सुरेश है। मेरे बेटे का नाम अमन है। गाँव कुरारा, ब्लॉक कुरारा, ज़िला हमीरपुर। अमन ने सरकारी विद्यालय कुरारा में 2023 तक पढ़ाई की। हमें स्थानांतरण प्रमाणपत्र चाहिए।',
    expect: { name: 'सुरेश', student_name: 'अमन', village: 'कुरारा', mandal: 'कुरारा', district: 'हमीरपुर', office: ['सरकारी विद्यालय कुरारा', 'सरकारी विद्यालय'], date: '2023', details: true },
  },
  {
    id: 'school-4', form: 'school', lang: 'en',
    text: "My name is Anitha. My daughter's name is Keerthi. We live in Shamshabad village, Shamshabad mandal, Ranga Reddy district. Keerthi studied at Sri Vidya High School until 2021. I need her study certificate for a scholarship. Admission number 1187.",
    expect: { name: 'Anitha', student_name: 'Keerthi', village: 'Shamshabad', mandal: 'Shamshabad', district: 'Ranga Reddy', office: ['Sri Vidya High School'], reference_number: '1187', date: '2021', details: true },
  },
  {
    id: 'school-5', form: 'school', lang: 'te',
    text: 'నా పేరు యాదగిరి. విద్యార్థి పేరు శ్రావణి. ఊరు జనగాం, జనగాం మండలం, జనగాం జిల్లా. జిల్లా పరిషత్ పాఠశాలలో చదివింది. టీసీ కావాలి.',
    expect: { name: 'యాదగిరి', student_name: 'శ్రావణి', village: 'జనగాం', mandal: 'జనగాం', district: 'జనగాం', office: ['జిల్లా పరిషత్ పాఠశాల'], details: true },
  },
  {
    id: 'school-6', form: 'school', lang: 'hi',
    text: 'मेरा नाम रीना है। विद्यार्थी का नाम सोनू है। गाँव भदोही, ब्लॉक भदोही, ज़िला भदोही। सोनू ने प्राथमिक विद्यालय भदोही में 2020 तक पढ़ाई की। जन्म प्रमाणपत्र के लिए स्कूल प्रमाणपत्र चाहिए। दाखिला संख्या 778 है।',
    expect: { name: 'रीना', student_name: 'सोनू', village: 'भदोही', mandal: 'भदोही', district: 'भदोही', office: ['प्राथमिक विद्यालय भदोही', 'प्राथमिक विद्यालय'], reference_number: '778', date: '2020', details: true },
  },

  {
    id: 'hospital-1', form: 'hospital', lang: 'en',
    text: 'My name is Ramulu. I am 62 years old. Kondapur village, Medak mandal, Sangareddy district. Going to Medak PHC. Chest pain and breathing problem since March 2026.',
    expect: { name: 'Ramulu', age: '62', village: 'Kondapur', mandal: 'Medak', district: 'Sangareddy', office: ['Medak PHC'], date: 'March 2026', details: true },
  },
  {
    id: 'hospital-2', form: 'hospital', lang: 'te',
    text: 'నా పేరు లక్ష్మమ్మ. నా వయసు 70. మాది తుర్కపల్లి గ్రామం, తుర్కపల్లి మండలం, యాదాద్రి జిల్లా. మోకాళ్ల నొప్పి, షుగర్ ఉంది. ఆరోగ్యశ్రీ కార్డు నంబరు 3301 2290 1187. భువనగిరి ప్రభుత్వ ఆసుపత్రికి వెళ్తున్నాను.',
    expect: { name: 'లక్ష్మమ్మ', age: '70', village: 'తుర్కపల్లి', mandal: 'తుర్కపల్లి', district: 'యాదాద్రి', office: ['భువనగిరి ప్రభుత్వ ఆసుపత్రి', 'ప్రభుత్వ ఆసుపత్రి'], reference_number: '3301 2290 1187', details: true },
  },
  {
    id: 'hospital-3', form: 'hospital', lang: 'hi',
    text: 'मेरा नाम शांति देवी है। उम्र 55 साल। गाँव सरैया, ब्लॉक सरैया, ज़िला मुज़फ़्फ़रपुर। दस दिन से बुखार और खाँसी है। सरैया सामुदायिक स्वास्थ्य केंद्र जाना है।',
    expect: { name: 'शांति देवी', age: '55', village: 'सरैया', mandal: 'सरैया', district: 'मुज़फ़्फ़रपुर', office: ['सरैया सामुदायिक स्वास्थ्य केंद्र', 'सामुदायिक स्वास्थ्य केंद्र'], date: ['दस दिन', 'दस दिन से'], details: true },
  },
  {
    id: 'hospital-4', form: 'hospital', lang: 'en',
    text: 'Naa peru Yellaiah, vayasu 48. Maadi Pargi village, Pargi mandal, Vikarabad district. Rendu rojula nundi kadupu noppi, vanthulu. Pargi Area Hospital ki veltunnanu.',
    expect: { name: 'Yellaiah', age: '48', village: 'Pargi', mandal: 'Pargi', district: 'Vikarabad', office: ['Pargi Area Hospital', 'Area Hospital'], date: ['Rendu rojula nundi', 'Rendu rojula'], details: true },
  },
  {
    id: 'hospital-5', form: 'hospital', lang: 'te',
    text: 'నా పేరు సరోజ. ఊరు కొత్తపల్లి, మండలం కొత్తపల్లి, జిల్లా కరీంనగర్. తలనొప్పి, కళ్ళు తిరుగుతున్నాయి. పీహెచ్‌సీ కి వెళ్ళాలి.',
    expect: { name: 'సరోజ', village: 'కొత్తపల్లి', mandal: 'కొత్తపల్లి', district: 'కరీంనగర్', office: ['పీహెచ్‌సీ'], details: true },
  },
  {
    id: 'hospital-6', form: 'hospital', lang: 'hi',
    text: 'मेरा नाम अर्जुन सिंह है, मेरी उम्र 35 वर्ष है। गाँव नगला, ब्लॉक एत्मादपुर, ज़िला आगरा। खेत में काम करते समय पैर में चोट लगी, सूजन है। आयुष्मान कार्ड नंबर 9012 3456 7788 है। आगरा ज़िला अस्पताल जाना है।',
    expect: { name: 'अर्जुन सिंह', age: '35', village: 'नगला', mandal: 'एत्मादपुर', district: 'आगरा', office: ['आगरा ज़िला अस्पताल', 'ज़िला अस्पताल'], reference_number: '9012 3456 7788', details: true },
  },
  {
    id: 'hospital-7', form: 'hospital', lang: 'en',
    text: 'I am Fathima, age 29. Village Kowkur, Mandal Medchal, District Medchal. I am pregnant, seven months, and I have high BP. Going to Medchal Government Hospital.',
    expect: { name: 'Fathima', age: '29', village: 'Kowkur', mandal: 'Medchal', district: 'Medchal', office: ['Medchal Government Hospital', 'Government Hospital'], details: true },
  },

  {
    id: 'rti-1', form: 'rti', lang: 'en',
    text: 'My name is Lakshmi Devi. Kondapur village, Medak mandal, Sangareddy district. I want the list of people who got houses in our village from 2023 to 2025. Letter to MPDO office.',
    expect: { name: 'Lakshmi Devi', village: 'Kondapur', mandal: 'Medak', district: 'Sangareddy', office: ['MPDO office', 'MPDO'], date: '2023 to 2025', details: true },
  },
  {
    id: 'rti-2', form: 'rti', lang: 'te',
    text: 'నా పేరు లక్ష్మి దేవి. మాది కొండాపూర్ గ్రామం, మెదక్ మండలం, సంగారెడ్డి జిల్లా. మా గ్రామంలో రోడ్డు పనికి ఖర్చు చేసిన డబ్బు వివరాలు కావాలి. ఎంపీడీఓ కార్యాలయానికి రాయాలి.',
    expect: { name: 'లక్ష్మి దేవి', village: 'కొండాపూర్', mandal: 'మెదక్', district: 'సంగారెడ్డి', office: ['ఎంపీడీఓ కార్యాలయం', 'ఎంపీడీఓ'], details: true },
  },
  {
    id: 'rti-3', form: 'rti', lang: 'hi',
    text: 'मेरा नाम विनोद है। गाँव बेलवा, ब्लॉक चौरी, ज़िला भदोही। मुझे जानकारी चाहिए कि 2024 में हमारे गाँव में हैंडपंप के लिए कितना पैसा आया। पंचायत कार्यालय को आवेदन।',
    expect: { name: 'विनोद', village: 'बेलवा', mandal: 'चौरी', district: 'भदोही', office: ['पंचायत कार्यालय'], date: '2024', details: true },
  },
  {
    id: 'rti-4', form: 'rti', lang: 'en',
    text: 'Naa peru Mallesh. Maadi Narsapur village, Narsapur mandal, Medak district. Naa ration card application status kavali, 2025 lo pettanu. Tahsildar office ki RTI.',
    expect: { name: 'Mallesh', village: 'Narsapur', mandal: 'Narsapur', district: 'Medak', office: ['Tahsildar office', 'Tahsildar'], date: '2025', details: true },
  },
  {
    id: 'rti-5', form: 'rti', lang: 'te',
    text: 'నా పేరు రాజేశ్వరి. గ్రామం వెలిచాల, మండలం రామడుగు, జిల్లా కరీంనగర్. మా పంచాయతీలో 2022 నుండి 2025 వరకు జరిగిన పనుల జాబితా కావాలి. గ్రామ పంచాయతీ కార్యాలయానికి.',
    expect: { name: 'రాజేశ్వరి', village: 'వెలిచాల', mandal: 'రామడుగు', district: 'కరీంనగర్', office: ['గ్రామ పంచాయతీ కార్యాలయం', 'పంచాయతీ కార్యాలయం', 'గ్రామ పంచాయతీ'], date: '2022 నుండి 2025', details: true },
  },
  {
    id: 'rti-6', form: 'rti', lang: 'hi',
    text: 'मेरा नाम फ़ातिमा बेगम है। गाँव खजूरी, ब्लॉक बहराइच, ज़िला बहराइच। मेरी विधवा पेंशन की फ़ाइल की प्रति चाहिए। समाज कल्याण कार्यालय को आवेदन।',
    expect: { name: 'फ़ातिमा बेगम', village: 'खजूरी', mandal: 'बहराइच', district: 'बहराइच', office: ['समाज कल्याण कार्यालय'], details: true },
  },

  {
    id: 'mgnrega-1', form: 'mgnrega', lang: 'en',
    text: 'Naa peru Venkatesh. Kondapur village, Medak mandal, Sangareddy district. Job card number 1234 5678. I worked in August 2025 but wages not paid. 4500 rupees pending. Letter to MPDO office.',
    expect: { name: 'Venkatesh', village: 'Kondapur', mandal: 'Medak', district: 'Sangareddy', office: ['MPDO office', 'MPDO'], reference_number: '1234 5678', date: 'August 2025', amount: '4500', details: true },
  },
  {
    id: 'mgnrega-2', form: 'mgnrega', lang: 'hi',
    text: 'मेरा नाम रामू है। रामपुर गाँव, बिचपुरी ब्लॉक, आगरा ज़िला। जॉब कार्ड नंबर 5566 7788 है। मैंने जुलाई 2025 में काम किया, मज़दूरी नहीं मिली। 3000 रुपये बकाया हैं। बीडीओ कार्यालय को पत्र।',
    expect: { name: 'रामू', village: 'रामपुर', mandal: 'बिचपुरी', district: 'आगरा', office: ['बीडीओ कार्यालय', 'बीडीओ'], reference_number: '5566 7788', date: 'जुलाई 2025', amount: '3000', details: true },
  },
  {
    id: 'mgnrega-3', form: 'mgnrega', lang: 'te',
    text: 'నా పేరు ఎల్లమ్మ. మా గ్రామం దోమ, మండలం దోమ, జిల్లా వికారాబాద్. జూలై 2025 లో ఉపాధి హామీ పని చేశాను. ఇంకా కూలి డబ్బులు రాలేదు. 5200 రూపాయలు రావాలి. జాబ్ కార్డు నంబరు 1405 0021 0034. ఎంపీడీఓ కార్యాలయానికి లేఖ.',
    expect: { name: 'ఎల్లమ్మ', village: 'దోమ', mandal: 'దోమ', district: 'వికారాబాద్', office: ['ఎంపీడీఓ కార్యాలయం', 'ఎంపీడీఓ'], reference_number: '1405 0021 0034', date: 'జూలై 2025', amount: '5200', details: true },
  },
  {
    id: 'mgnrega-4', form: 'mgnrega', lang: 'en',
    text: 'My name is Bheemaiah. I am from Amrabad village, Amrabad mandal, Nagarkurnool district. I did 40 days of road work in June 2025 but wages are pending. Job card 1508 7731 0042. Please write to the MPDO office.',
    expect: { name: 'Bheemaiah', village: 'Amrabad', mandal: 'Amrabad', district: 'Nagarkurnool', office: ['MPDO office', 'MPDO'], reference_number: '1508 7731 0042', date: 'June 2025', details: true },
  },
  {
    id: 'mgnrega-5', form: 'mgnrega', lang: 'hi',
    text: 'मेरा नाम सुखिया है। गाँव पटना कलाँ, ब्लॉक मानपुर, ज़िला गया। मार्च 2025 में तालाब खुदाई का काम किया, मज़दूरी नहीं मिली। बीडीओ कार्यालय को लिखना है।',
    expect: { name: 'सुखिया', village: 'पटना कलाँ', mandal: 'मानपुर', district: 'गया', office: ['बीडीओ कार्यालय', 'बीडीओ'], date: 'मार्च 2025', details: true },
  },
  {
    id: 'mgnrega-6', form: 'mgnrega', lang: 'te',
    text: 'నా పేరు గంగారాం. ఊరు ఇంద్రవెల్లి, మండలం ఇంద్రవెల్లి, జిల్లా ఆదిలాబాద్. ఆగస్టు 2025 పని డబ్బులు పెండింగ్ ఉన్నాయి. 3600 రూపాయలు. జాబ్ కార్డు 2201 4410 0087.',
    expect: { name: 'గంగారాం', village: 'ఇంద్రవెల్లి', mandal: 'ఇంద్రవెల్లి', district: 'ఆదిలాబాద్', reference_number: '2201 4410 0087', date: 'ఆగస్టు 2025', amount: '3600', details: true },
  },

  {
    id: 'bank-1', form: 'bank', lang: 'en',
    text: 'My name is Lakshmi Devi. Kondapur village, Medak mandal, Sangareddy district. My account in SBI Medak branch is blocked since October 2025. Account number 3021 4455 6677.',
    expect: { name: 'Lakshmi Devi', village: 'Kondapur', mandal: 'Medak', district: 'Sangareddy', office: ['SBI Medak branch'], reference_number: '3021 4455 6677', date: 'October 2025', details: true },
  },
  {
    id: 'bank-2', form: 'bank', lang: 'te',
    text: 'నా పేరు లక్ష్మి దేవి. మాది కొండాపూర్ గ్రామం, మెదక్ మండలం, సంగారెడ్డి జిల్లా. నా ఖాతా నంబరు 3021 4455 6677. మెదక్ బ్యాంకు లో నా ఖాతా బ్లాక్ అయింది.',
    expect: { name: 'లక్ష్మి దేవి', village: 'కొండాపూర్', mandal: 'మెదక్', district: 'సంగారెడ్డి', office: ['మెదక్ బ్యాంకు'], reference_number: '3021 4455 6677', details: true },
  },
  {
    id: 'bank-3', form: 'bank', lang: 'hi',
    text: 'मेरा नाम हरिराम है। गाँव कोटरा, ब्लॉक कोटरा, ज़िला जालौन। मेरे खाते से 2000 रुपये कट गए, पर मैंने पैसे नहीं निकाले। खाता संख्या 3345 6677 8899 है। पंजाब नेशनल बैंक कोटरा शाखा को पत्र।',
    expect: { name: 'हरिराम', village: 'कोटरा', mandal: 'कोटरा', district: 'जालौन', office: ['पंजाब नेशनल बैंक कोटरा शाखा', 'पंजाब नेशनल बैंक'], reference_number: '3345 6677 8899', amount: '2000', details: true },
  },
  {
    id: 'bank-4', form: 'bank', lang: 'en',
    text: 'Naa peru Saraswathi. Maadi Bhongir village, Bhongir mandal, Yadadri district. Naa account lo pension money credit avvatledu, KYC ani antunnaru. Account number 6201 3388 4410. Andhra Bank Bhongir branch ki.',
    expect: { name: 'Saraswathi', village: 'Bhongir', mandal: 'Bhongir', district: 'Yadadri', office: ['Andhra Bank Bhongir branch'], reference_number: '6201 3388 4410', details: true },
  },
  {
    id: 'bank-5', form: 'bank', lang: 'te',
    text: 'నా పేరు కృష్ణ. గ్రామం మద్దూరు, మండలం మద్దూరు, జిల్లా నారాయణపేట. నా ఏటీఎం కార్డు బ్లాక్ అయింది, డబ్బులు తీసుకోలేకపోతున్నాను. అక్టోబర్ 2025 నుండి ఈ సమస్య. ఎస్‌బీఐ మద్దూరు శాఖకు రాయాలి.',
    expect: { name: 'కృష్ణ', village: 'మద్దూరు', mandal: 'మద్దూరు', district: 'నారాయణపేట', office: ['ఎస్‌బీఐ మద్దూరు శాఖ'], date: 'అక్టోబర్ 2025', details: true },
  },
  {
    id: 'bank-6', form: 'bank', lang: 'hi',
    text: 'मेरा नाम मीना है। गाँव रामगढ़, ब्लॉक रामगढ़, ज़िला अलवर। नवंबर 2025 से मेरा खाता बंद है, बैंक वाले केवाईसी बोल रहे हैं। खाता संख्या 1100 2233 4455। एसबीआई रामगढ़ शाखा को आवेदन।',
    expect: { name: 'मीना', village: 'रामगढ़', mandal: 'रामगढ़', district: 'अलवर', office: ['एसबीआई रामगढ़ शाखा'], reference_number: '1100 2233 4455', date: 'नवंबर 2025', details: true },
  },
];
