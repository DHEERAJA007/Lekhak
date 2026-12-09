export const FRESH = [
  {
    id: 'fresh-1', form: 'pension', lang: 'te', kind: 'fillers',
    text: 'అయ్యా, నా పేరు అంటే వెంకట లక్ష్మి అండి. మాది అంటే మల్లేపల్లి గ్రామం, నల్గొండ మండలం, నల్గొండ జిల్లా. ఏప్రిల్ 2025 నుండి పింఛను రావడం లేదు అండి. పింఛను ఐడి 3355 7799.',
    expect: { name: 'వెంకట లక్ష్మి', village: 'మల్లేపల్లి', mandal: 'నల్గొండ', district: 'నల్గొండ', reference_number: '3355 7799', date: 'ఏప్రిల్ 2025', details: true },
  },
  {
    id: 'fresh-2', form: 'ration', lang: 'hi', kind: 'fillers',
    text: 'जी देखिए, मेरा नाम जी सुनीता यादव है। गाँव पहाड़पुर, ब्लॉक सकलडीहा, ज़िला चंदौली। यानी राशन कार्ड में मेरी बेटी का नाम गलत लिखा है। कार्ड नंबर 4400 1188 2299 है।',
    expect: { name: 'सुनीता यादव', village: 'पहाड़पुर', mandal: 'सकलडीहा', district: 'चंदौली', reference_number: '4400 1188 2299', details: true },
  },
  {
    id: 'fresh-3', form: 'electricity', lang: 'en', kind: 'run-on',
    text: 'my name is lakshmi narayana gudur village nellore mandal nellore district my current bill came 3800 rupees this month meter is faulty service number 2211 4433 55',
    expect: { name: 'lakshmi narayana', village: 'gudur', mandal: 'nellore', district: 'nellore', reference_number: '2211 4433 55', amount: '3800', details: true },
  },
  {
    id: 'fresh-4', form: 'bank', lang: 'te', kind: 'run-on',
    text: 'నా పేరు రాజు యాదవ్ మాది కోహెడ గ్రామం కోహెడ మండలం సిద్దిపేట జిల్లా నా ఖాతా బ్లాక్ అయింది ఖాతా నంబరు 5544 3322 1100',
    expect: { name: 'రాజు యాదవ్', village: 'కోహెడ', mandal: 'కోహెడ', district: 'సిద్దిపేట', reference_number: '5544 3322 1100', details: true },
  },
  {
    id: 'fresh-5', form: 'pension', lang: 'en', kind: 'two offices',
    text: 'My name is Padma. Kothapet village, Medchal mandal, Medchal district. I went to the Tahsildar office twice, they said go to MPDO. So please write this letter to the MPDO office. Pension ID 1188 2266. Not received since May 2025.',
    expect: { name: 'Padma', village: 'Kothapet', mandal: 'Medchal', district: 'Medchal', office: ['MPDO office', 'MPDO'], reference_number: '1188 2266', date: 'May 2025', details: true },
  },
  {
    id: 'fresh-6', form: 'electricity', lang: 'hi', kind: 'two offices',
    text: 'मेरा नाम गोपाल है। गाँव धौलपुर, ब्लॉक बाड़ी, ज़िला धौलपुर। मैं तहसील कार्यालय गया था, उन्होंने कहा बिजली कार्यालय जाओ। यह पत्र बिजली कार्यालय के लिए है। बिल 5200 रुपये आया, कनेक्शन नंबर 7788 3311 है।',
    expect: { name: 'गोपाल', village: 'धौलपुर', mandal: 'बाड़ी', district: 'धौलपुर', office: ['बिजली कार्यालय'], reference_number: '7788 3311', amount: '5200', details: true },
  },
  {
    id: 'fresh-7', form: 'hospital', lang: 'te', kind: 'for someone else',
    text: 'నా పేరు శ్రీనివాస్. మా అమ్మ సరోజమ్మ కోసం మాట్లాడుతున్నాను. ఆమె వయసు 72. మాది జనగాం గ్రామం, జనగాం మండలం, జనగాం జిల్లా. మూడు రోజులుగా జ్వరం, దగ్గు. జనగాం ప్రభుత్వ ఆసుపత్రికి వెళ్తున్నాం.',
    expect: { name: 'సరోజమ్మ', age: '72', village: 'జనగాం', mandal: 'జనగాం', district: 'జనగాం', office: ['జనగాం ప్రభుత్వ ఆసుపత్రి', 'ప్రభుత్వ ఆసుపత్రి'], date: ['మూడు రోజులుగా', 'మూడు రోజులు'], details: true },
  },
  {
    id: 'fresh-8', form: 'pension', lang: 'en', kind: 'for someone else',
    text: 'I am Kiran, calling for my father Ramaiah. His old age pension stopped in June 2025. Pension ID 6611 2244. We are from Alair village, Alair mandal, Yadadri district. Please write to the MPDO office.',
    expect: { name: 'Ramaiah', village: 'Alair', mandal: 'Alair', district: 'Yadadri', office: ['MPDO office', 'MPDO'], reference_number: '6611 2244', date: 'June 2025', details: true },
  },
  {
    id: 'fresh-9', form: 'pension', lang: 'hi', kind: 'day in words',
    text: 'मेरा नाम कमलेश है। बीस अगस्त 2025 से पेंशन नहीं मिली। गाँव सोरांव, ब्लॉक सोरांव, ज़िला प्रयागराज। पेंशन आईडी 2233 6677 है।',
    expect: { name: 'कमलेश', village: 'सोरांव', mandal: 'सोरांव', district: 'प्रयागराज', reference_number: '2233 6677', date: ['बीस अगस्त 2025', '20 अगस्त 2025'], details: true },
  },
  {
    id: 'fresh-10', form: 'mgnrega', lang: 'te', kind: 'day in words',
    text: 'నా పేరు బాలమ్మ. మాది ధర్మపురి గ్రామం, ధర్మపురి మండలం, జగిత్యాల జిల్లా. పది సెప్టెంబర్ 2025 నుండి ఉపాధి హామీ కూలి రాలేదు. జాబ్ కార్డు నంబరు 1300 2200 4400.',
    expect: { name: 'బాలమ్మ', village: 'ధర్మపురి', mandal: 'ధర్మపురి', district: 'జగిత్యాల', reference_number: '1300 2200 4400', date: ['పది సెప్టెంబర్ 2025', '10 సెప్టెంబర్ 2025'], details: true },
  },
  {
    id: 'fresh-11', form: 'rti', lang: 'en', kind: 'normal',
    text: 'My name is Imran Khan. Nawabpet village, Nawabpet mandal, Vikarabad district. I want the list of houses given under the housing scheme in our village in 2024. Letter to the MPDO office.',
    expect: { name: 'Imran Khan', village: 'Nawabpet', mandal: 'Nawabpet', district: 'Vikarabad', office: ['MPDO office', 'MPDO'], date: '2024', details: true },
  },
  {
    id: 'fresh-12', form: 'school', lang: 'hi', kind: 'normal',
    text: 'मेरा नाम ओमप्रकाश है। मेरी बेटी का नाम पूजा है। गाँव बिसवां, ब्लॉक बिसवां, ज़िला सीतापुर। पूजा ने सरकारी विद्यालय बिसवां में 2024 तक पढ़ाई की। उसे स्थानांतरण प्रमाणपत्र चाहिए।',
    expect: { name: 'ओमप्रकाश', student_name: 'पूजा', village: 'बिसवां', mandal: 'बिसवां', district: 'सीतापुर', office: ['सरकारी विद्यालय बिसवां', 'सरकारी विद्यालय'], date: '2024', details: true },
  },
];
