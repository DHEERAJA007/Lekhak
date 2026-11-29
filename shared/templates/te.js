// Draft Telugu text: must be proofread by a native Telugu speaker before real use.
import { opt } from './opt.js';

const resident = 'నేను, {name}, {mandal} మండలం, {village} గ్రామ నివాసిని.';

export default {
  common: {
    from: 'పంపువారు: {name},',
    address: '{village} గ్రామం, {mandal} మండలం, {district} జిల్లా.',
    to: 'స్వీకర్త: {office} వారికి.',
    date: 'తేదీ: {letter_date}',
    salutation: 'అయ్యా/అమ్మా,',
    closing: 'ధన్యవాదాలతో,',
    signoff: 'మీ విధేయులు,',
    signature: '{name}',
  },
  types: {
    pension: {
      subject: 'విషయం: నిలిచిపోయిన నా పింఛను విడుదల కోసం విన్నపం.',
      body: [
        resident,
        'నా పింఛను ఐడి నంబరు {reference_number}.',
        '{date} నుండి నాకు పింఛను అందలేదు.',
        opt('నా నెలవారీ పింఛను రూ. {amount}.'),
        opt('నా మాటల్లో సమస్య: "{details}"'),
        'దయచేసి ఈ విషయాన్ని పరిశీలించి, నా పింఛనును త్వరగా విడుదల చేయవలసిందిగా కోరుతున్నాను.',
      ],
    },
    ration: {
      subject: 'విషయం: నా రేషన్ కార్డులో సవరణ కోసం విన్నపం.',
      body: [
        resident,
        'నా రేషన్ కార్డు నంబరు {reference_number}.',
        'నా రేషన్ కార్డులో ఈ తప్పు ఉంది: "{details}"',
        'దయచేసి నా రేషన్ కార్డును త్వరగా సవరించవలసిందిగా కోరుతున్నాను.',
      ],
    },
    electricity: {
      subject: 'విషయం: నా విద్యుత్ బిల్లుపై ఫిర్యాదు.',
      body: [
        resident,
        'నా సర్వీస్ కనెక్షన్ నంబరు {reference_number}.',
        opt('ఈ ఫిర్యాదు {date} బిల్లు గురించి.'),
        opt('బిల్లు మొత్తం రూ. {amount}.'),
        'నా మాటల్లో సమస్య: "{details}"',
        'దయచేసి నా బిల్లును పరిశీలించి సరిచేయవలసిందిగా కోరుతున్నాను.',
      ],
    },
    school: {
      to: 'స్వీకర్త: ప్రధానోపాధ్యాయులు, {office}.',
      subject: 'విషయం: పాఠశాల సర్టిఫికేట్ కోసం విన్నపం.',
      body: [
        resident,
        'ఈ విన్నపం మీ పాఠశాలలో చదివిన విద్యార్థి {student_name} కోసం.',
        opt('అడ్మిషన్ నంబరు {reference_number}.'),
        opt('{student_name} మీ పాఠశాలలో {date} వరకు చదివారు.'),
        'కావలసిన సర్టిఫికేట్, నా మాటల్లో: "{details}"',
        'దయచేసి ఆ సర్టిఫికేట్‌ను త్వరగా ఇవ్వవలసిందిగా కోరుతున్నాను.',
      ],
    },
  },
};
