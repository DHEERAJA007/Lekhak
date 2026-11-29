// Draft Hindi text: must be proofread by a native Hindi speaker before real use.
import { opt } from './opt.js';

const resident = 'मैं, {name}, मंडल {mandal} के ग्राम {village} का/की निवासी हूँ।';

export default {
  common: {
    from: 'प्रेषक: {name},',
    address: 'ग्राम {village}, मंडल {mandal}, ज़िला {district}।',
    to: 'सेवा में: {office}।',
    date: 'दिनांक: {letter_date}',
    salutation: 'महोदय/महोदया,',
    closing: 'धन्यवाद सहित,',
    signoff: 'भवदीय/भवदीया,',
    signature: '{name}',
  },
  types: {
    pension: {
      subject: 'विषय: रुकी हुई पेंशन जारी करने हेतु आवेदन।',
      body: [
        resident,
        'मेरी पेंशन आईडी संख्या {reference_number} है।',
        'मुझे {date} से पेंशन नहीं मिली है।',
        opt('मेरी मासिक पेंशन राशि ₹ {amount} है।'),
        opt('मेरे शब्दों में समस्या: "{details}"'),
        'कृपया इस मामले की जाँच करके मेरी रुकी हुई पेंशन शीघ्र जारी करें।',
      ],
    },
    ration: {
      subject: 'विषय: राशन कार्ड में सुधार हेतु आवेदन।',
      body: [
        resident,
        'मेरा राशन कार्ड नंबर {reference_number} है।',
        'मेरे राशन कार्ड में यह गलती है: "{details}"',
        'कृपया मेरे राशन कार्ड में शीघ्र सुधार करें।',
      ],
    },
    electricity: {
      subject: 'विषय: बिजली बिल के संबंध में शिकायत।',
      body: [
        resident,
        'मेरा सर्विस कनेक्शन नंबर {reference_number} है।',
        opt('यह शिकायत {date} के बिल के बारे में है।'),
        opt('बिल की राशि ₹ {amount} है।'),
        'मेरे शब्दों में समस्या: "{details}"',
        'कृपया मेरे बिल की जाँच करके उसे ठीक करें।',
      ],
    },
    school: {
      to: 'सेवा में: प्रधानाध्यापक, {office}।',
      subject: 'विषय: विद्यालय प्रमाणपत्र हेतु आवेदन।',
      body: [
        resident,
        'यह आवेदन आपके विद्यालय में पढ़े विद्यार्थी {student_name} के लिए है।',
        opt('दाखिला संख्या {reference_number} है।'),
        opt('{student_name} ने आपके विद्यालय में {date} तक पढ़ाई की।'),
        'आवश्यक प्रमाणपत्र, मेरे शब्दों में: "{details}"',
        'कृपया यह प्रमाणपत्र शीघ्र जारी करें।',
      ],
    },
  },
};
