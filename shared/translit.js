import { toAsciiDigits } from './text.js';

const TELUGU = /[ఀ-౿]/u;
const DEVANAGARI = /[ऀ-ॿ]/u;
const KANNADA = /[ಀ-೿]/u;
const SHIFT = 0x0300;
const KN_SHIFT = 0x0080;

export function scriptOf(text) {
  if (KANNADA.test(text)) return 'kn';
  if (TELUGU.test(text)) return 'te';
  if (DEVANAGARI.test(text)) return 'hi';
  return 'en';
}

const NUKTA_BASE = { 0x0958: 0x0915, 0x0959: 0x0916, 0x095a: 0x0917, 0x095b: 0x091c, 0x095c: 0x0921, 0x095d: 0x0922, 0x095e: 0x092b, 0x095f: 0x092f };

const TO_HINDI_VOWEL = { 0x0c0e: 0x090f, 0x0c12: 0x0913, 0x0c46: 0x0947, 0x0c4a: 0x094b };

export function teluguToDevanagari(text) {
  return [...String(text)]
    .map((ch) => {
      const c = ch.codePointAt(0);
      if (TO_HINDI_VOWEL[c]) return String.fromCodePoint(TO_HINDI_VOWEL[c]);
      return c >= 0x0c00 && c <= 0x0c7f ? String.fromCodePoint(c - SHIFT) : ch;
    })
    .join('');
}

export function kannadaToTelugu(text) {
  return [...String(text)]
    .map((ch) => {
      const c = ch.codePointAt(0);
      return c >= 0x0c80 && c <= 0x0cff ? String.fromCodePoint(c - KN_SHIFT) : ch;
    })
    .join('');
}

export function teluguToKannada(text) {
  return [...String(text)]
    .map((ch) => {
      const c = ch.codePointAt(0);
      return c >= 0x0c00 && c <= 0x0c7f ? String.fromCodePoint(c + KN_SHIFT) : ch;
    })
    .join('');
}

function teluguWordToHindi(word) {
  const out = teluguToDevanagari(word);
  return TELUGU.test(word) && /[क-ह]$/u.test(out) ? `${out}ा` : out;
}

export function devanagariToTelugu(text) {
  return [...String(text).normalize('NFC')]
    .filter((ch) => ch !== '़')
    .map((ch) => {
      let c = ch.codePointAt(0);
      if (NUKTA_BASE[c]) c = NUKTA_BASE[c];
      return c >= 0x0900 && c <= 0x097f && c !== 0x0964 && c !== 0x0965 ? String.fromCodePoint(c + SHIFT) : ch;
    })
    .join('');
}

const VOWELS = {
  0x05: 'a', 0x06: 'a', 0x07: 'i', 0x08: 'i', 0x09: 'u', 0x0a: 'u', 0x0b: 'ru', 0x0e: 'e', 0x0f: 'e', 0x10: 'ai', 0x11: 'o', 0x12: 'o', 0x13: 'o', 0x14: 'au',
};
const SIGNS = {
  0x3e: 'a', 0x3f: 'i', 0x40: 'i', 0x41: 'u', 0x42: 'u', 0x43: 'ru', 0x46: 'e', 0x47: 'e', 0x48: 'ai', 0x49: 'o', 0x4a: 'o', 0x4b: 'o', 0x4c: 'au',
};
const CONSONANTS = {
  0x15: 'k', 0x16: 'kh', 0x17: 'g', 0x18: 'gh', 0x19: 'n', 0x1a: 'ch', 0x1b: 'chh', 0x1c: 'j', 0x1d: 'jh', 0x1e: 'ny',
  0x1f: 't', 0x20: 'th', 0x21: 'd', 0x22: 'dh', 0x23: 'n', 0x24: 't', 0x25: 'th', 0x26: 'd', 0x27: 'dh', 0x28: 'n',
  0x2a: 'p', 0x2b: 'ph', 0x2c: 'b', 0x2d: 'bh', 0x2e: 'm', 0x2f: 'y', 0x30: 'r', 0x31: 'r', 0x32: 'l', 0x33: 'l',
  0x35: 'v', 0x36: 'sh', 0x37: 'sh', 0x38: 's', 0x39: 'h',
};
const NUKTA_SOUND = { j: 'z', ph: 'f', k: 'q', d: 'r', dh: 'rh' };
const VIRAMA = 0x4d;
const LIPS = new Set(['p', 'ph', 'b', 'bh', 'm']);

function wordToLatin(word, dropSchwa) {
  const units = [];
  const chars = [...teluguToDevanagari(word).normalize('NFC')].map((ch) => {
    const c = ch.codePointAt(0);
    if (NUKTA_BASE[c]) return [NUKTA_BASE[c], '़'];
    return [c];
  }).flat().map((c) => (typeof c === 'string' ? c.codePointAt(0) : c));

  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    const off = c - 0x0900;
    if (c < 0x0900 || c > 0x097f) {
      units.push({ raw: String.fromCodePoint(c) });
      continue;
    }
    if (CONSONANTS[off] !== undefined) {
      let cons = CONSONANTS[off];
      if (chars[i + 1] === 0x093c) {
        cons = NUKTA_SOUND[cons] || cons;
        i += 1;
      }
      const next = chars[i + 1] - 0x0900;
      if (next === VIRAMA) {
        units.push({ cons, vowel: '' });
        i += 1;
      } else if (SIGNS[next] !== undefined) {
        units.push({ cons, vowel: SIGNS[next] });
        i += 1;
      } else {
        units.push({ cons, vowel: 'a', schwa: true });
      }
    } else if (VOWELS[off] !== undefined) {
      units.push({ vowel: VOWELS[off] });
    } else if (off === 0x02 || off === 0x01) {
      units.push({ nasal: true });
    } else if (off === 0x03) {
      units.push({ raw: 'h' });
    }
  }

  if (dropSchwa) {
    const last = [...units].reverse().find((u) => u.cons);
    if (last && last.schwa && units.length > 1) last.vowel = '';
    for (let i = 1; i < units.length - 1; i++) {
      const u = units[i];
      const prev = units[i - 1];
      const next = units[i + 1];
      if (u.schwa && u.vowel && prev.vowel && next.cons && next.vowel) u.vowel = '';
    }
  }

  return units
    .map((u, i) => {
      if (u.raw) return u.raw;
      if (u.nasal) {
        const next = units[i + 1];
        return next && LIPS.has(next.cons) ? 'm' : 'n';
      }
      return `${u.cons || ''}${u.vowel}`;
    })
    .join('');
}

export function toLatin(text) {
  const source = scriptOf(text);
  if (source === 'en') return text;
  return String(text)
    .split(/(\s+)/u)
    .map((part) => (/\s/u.test(part) || !part ? part : wordToLatin(kannadaToTelugu(part), source === 'hi')))
    .join('');
}

const WORDS = {
  'ఎంపీడీఓ': 'MPDO', 'ఎంపీడీవో': 'MPDO', 'ఎంపిడిఓ': 'MPDO', 'ఎమ్మార్వో': 'MRO', 'ఎంఆర్ఓ': 'MRO', 'తహసీల్దార్': 'Tahsildar',
  'కలెక్టర్': 'Collector', 'పంచాయతీ': 'Panchayat', 'విద్యుత్': 'Electricity', 'కరెంట్': 'Electricity',
  'కార్యాలయం': 'office', 'కార్యాలయానికి': 'office', 'కార్యాలయంలో': 'office', 'ఆఫీసు': 'office', 'ఆఫీస్': 'office', 'ఆఫీసుకి': 'office',
  'పాఠశాల': 'School', 'స్కూల్': 'School', 'ఆసుపత్రి': 'Hospital', 'ఆస్పత్రి': 'Hospital', 'హాస్పిటల్': 'Hospital',
  'పీహెచ్‌సీ': 'PHC', 'బ్యాంకు': 'Bank', 'బ్యాంక్': 'Bank', 'శాఖ': 'Branch', 'ఎస్‌బీఐ': 'SBI', 'ఎస్బీఐ': 'SBI', 'ప్రభుత్వ': 'Government', 'ఉన్నత': 'High',
  'बीडीओ': 'BDO', 'एमपीडीओ': 'MPDO', 'तहसीलदार': 'Tahsildar', 'तहसील': 'Tehsil', 'कलेक्टर': 'Collector', 'पंचायत': 'Panchayat',
  'बिजली': 'Electricity', 'कार्यालय': 'office', 'दफ्तर': 'office', 'दफ़्तर': 'office', 'ऑफिस': 'office',
  'विद्यालय': 'School', 'स्कूल': 'School', 'सरकारी': 'Government', 'अस्पताल': 'Hospital', 'हॉस्पिटल': 'Hospital',
  'पीएचसी': 'PHC', 'बैंक': 'Bank', 'शाखा': 'Branch', 'एसबीआई': 'SBI',
  'జనవరి': 'January', 'ఫిబ్రవరి': 'February', 'మార్చి': 'March', 'ఏప్రిల్': 'April', 'మే': 'May', 'జూన్': 'June',
  'జూలై': 'July', 'జులై': 'July', 'ఆగస్టు': 'August', 'ఆగస్ట్': 'August', 'సెప్టెంబర్': 'September', 'సెప్టెంబరు': 'September',
  'అక్టోబర్': 'October', 'అక్టోబరు': 'October', 'నవంబర్': 'November', 'నవంబరు': 'November', 'డిసెంబర్': 'December', 'డిసెంబరు': 'December',
  'जनवरी': 'January', 'फरवरी': 'February', 'फ़रवरी': 'February', 'मार्च': 'March', 'अप्रैल': 'April', 'मई': 'May', 'जून': 'June',
  'जुलाई': 'July', 'अगस्त': 'August', 'सितंबर': 'September', 'सितम्बर': 'September', 'अक्टूबर': 'October', 'अक्तूबर': 'October',
  'नवंबर': 'November', 'नवम्बर': 'November', 'दिसंबर': 'December', 'दिसम्बर': 'December',
  'ఆదిలాబాద్': 'Adilabad', 'భద్రాద్రి': 'Bhadradri', 'కొత్తగూడెం': 'Kothagudem', 'హనుమకొండ': 'Hanumakonda', 'హైదరాబాద్': 'Hyderabad',
  'జగిత్యాల': 'Jagtial', 'జనగాం': 'Jangaon', 'జయశంకర్': 'Jayashankar', 'భూపాలపల్లి': 'Bhupalpally', 'జోగులాంబ': 'Jogulamba', 'గద్వాల': 'Gadwal',
  'కామారెడ్డి': 'Kamareddy', 'కరీంనగర్': 'Karimnagar', 'ఖమ్మం': 'Khammam', 'కుమురం': 'Kumuram', 'భీమ్': 'Bheem', 'ఆసిఫాబాద్': 'Asifabad',
  'మహబూబాబాద్': 'Mahabubabad', 'మహబూబ్‌నగర్': 'Mahabubnagar', 'మంచిర్యాల': 'Mancherial', 'మెదక్': 'Medak', 'మేడ్చల్': 'Medchal',
  'మల్కాజ్‌గిరి': 'Malkajgiri', 'ములుగు': 'Mulugu', 'నాగర్‌కర్నూల్': 'Nagarkurnool', 'నల్గొండ': 'Nalgonda', 'నారాయణపేట': 'Narayanpet',
  'నిర్మల్': 'Nirmal', 'నిజామాబాద్': 'Nizamabad', 'పెద్దపల్లి': 'Peddapalli', 'రాజన్న': 'Rajanna', 'సిరిసిల్ల': 'Sircilla', 'రంగారెడ్డి': 'Rangareddy',
  'సంగారెడ్డి': 'Sangareddy', 'సిద్దిపేట': 'Siddipet', 'సూర్యాపేట': 'Suryapet', 'వికారాబాద్': 'Vikarabad', 'వనపర్తి': 'Wanaparthy',
  'వరంగల్': 'Warangal', 'యాదాద్రి': 'Yadadri', 'భువనగిరి': 'Bhuvanagiri',
  'శ్రీకాకుళం': 'Srikakulam', 'విజయనగరం': 'Vizianagaram', 'విశాఖపట్నం': 'Visakhapatnam', 'అనకాపల్లి': 'Anakapalli', 'కాకినాడ': 'Kakinada',
  'కోనసీమ': 'Konaseema', 'తూర్పు': 'East', 'పశ్చిమ': 'West', 'గోదావరి': 'Godavari', 'ఏలూరు': 'Eluru', 'కృష్ణా': 'Krishna', 'గుంటూరు': 'Guntur',
  'పల్నాడు': 'Palnadu', 'బాపట్ల': 'Bapatla', 'ప్రకాశం': 'Prakasam', 'నెల్లూరు': 'Nellore', 'కర్నూలు': 'Kurnool', 'నంద్యాల': 'Nandyal',
  'అనంతపురం': 'Anantapur', 'చిత్తూరు': 'Chittoor', 'తిరుపతి': 'Tirupati', 'కడప': 'Kadapa', 'అన్నమయ్య': 'Annamayya',
  'కి': '', 'కు': '', 'లో': '', 'కోసం': '', 'को': '', 'के': '', 'में': '', 'लिए': '',
  'ಕಚೇರಿ': 'office', 'ಕಚೇರಿಗೆ': 'office', 'ಕಚೇರಿಯ': 'office', 'ಆಫೀಸ್': 'office', 'ತಹಶೀಲ್ದಾರ್': 'Tahsildar', 'ಪಂಚಾಯಿತಿ': 'Panchayat', 'ಪಂಚಾಯತ್': 'Panchayat',
  'ಗ್ರಾಮ': 'Gram', 'ತಾಲ್ಲೂಕು': 'Taluk', 'ತಾಲೂಕು': 'Taluk', 'ಜಿಲ್ಲಾಧಿಕಾರಿ': 'Deputy Commissioner', 'ಪಿಡಿಒ': 'PDO', 'ಎಇ': 'AE', 'ಬೆಸ್ಕಾಂ': 'BESCOM',
  'ವಿದ್ಯುತ್': 'Electricity', 'ಕರೆಂಟ್': 'Electricity', 'ಶಾಲೆ': 'School', 'ಸರ್ಕಾರಿ': 'Government', 'ಪ್ರಾಥಮಿಕ': 'Primary', 'ಹಿರಿಯ': 'Higher',
  'ಆಸ್ಪತ್ರೆ': 'Hospital', 'ಆರೋಗ್ಯ': 'Health', 'ಕೇಂದ್ರ': 'Centre', 'ಬ್ಯಾಂಕ್': 'Bank', 'ಶಾಖೆ': 'Branch', 'ಎಸ್‌ಬಿಐ': 'SBI', 'ಕೆನರಾ': 'Canara',
  'ಜನವರಿ': 'January', 'ಫೆಬ್ರವರಿ': 'February', 'ಮಾರ್ಚ್': 'March', 'ಏಪ್ರಿಲ್': 'April', 'ಮೇ': 'May', 'ಜೂನ್': 'June', 'ಜುಲೈ': 'July',
  'ಆಗಸ್ಟ್': 'August', 'ಸೆಪ್ಟೆಂಬರ್': 'September', 'ಅಕ್ಟೋಬರ್': 'October', 'ನವೆಂಬರ್': 'November', 'ಡಿಸೆಂಬರ್': 'December',
  'ಬಾಗಲಕೋಟೆ': 'Bagalkot', 'ಬಳ್ಳಾರಿ': 'Ballari', 'ಬೆಳಗಾವಿ': 'Belagavi', 'ಬೆಂಗಳೂರು': 'Bengaluru', 'ಬೀದರ್': 'Bidar', 'ಚಾಮರಾಜನಗರ': 'Chamarajanagar',
  'ಚಿಕ್ಕಬಳ್ಳಾಪುರ': 'Chikkaballapur', 'ಚಿಕ್ಕಮಗಳೂರು': 'Chikkamagaluru', 'ಚಿತ್ರದುರ್ಗ': 'Chitradurga', 'ದಕ್ಷಿಣ': 'Dakshina', 'ಕನ್ನಡ': 'Kannada',
  'ದಾವಣಗೆರೆ': 'Davanagere', 'ಧಾರವಾಡ': 'Dharwad', 'ಗದಗ': 'Gadag', 'ಹಾಸನ': 'Hassan', 'ಹಾವೇರಿ': 'Haveri', 'ಕಲಬುರಗಿ': 'Kalaburagi', 'ಕೊಡಗು': 'Kodagu',
  'ಕೋಲಾರ': 'Kolar', 'ಕೊಪ್ಪಳ': 'Koppal', 'ಮಂಡ್ಯ': 'Mandya', 'ಮೈಸೂರು': 'Mysuru', 'ರಾಯಚೂರು': 'Raichur', 'ರಾಮನಗರ': 'Ramanagara',
  'ಶಿವಮೊಗ್ಗ': 'Shivamogga', 'ತುಮಕೂರು': 'Tumakuru', 'ಉಡುಪಿ': 'Udupi', 'ಉತ್ತರ': 'Uttara', 'ವಿಜಯಪುರ': 'Vijayapura', 'ಯಾದಗಿರಿ': 'Yadgir',
  'ವಿಜಯನಗರ': 'Vijayanagara', 'ಗ್ರಾಮಾಂತರ': 'Rural', 'ಗೆ': '', 'ಕ್ಕೆ': '',
  'రోజులు': 'days', 'రోజు': 'day', 'రోజులుగా': 'days', 'రోజుల': 'days', 'వారాలు': 'weeks', 'వారం': 'week', 'వారాలుగా': 'weeks', 'వారాల': 'weeks',
  'నెలలు': 'months', 'నెల': 'month', 'నెలలుగా': 'months', 'నెలల': 'months', 'సంవత్సరాలు': 'years', 'సంవత్సరం': 'year', 'సంవత్సరాలుగా': 'years', 'ఏళ్లుగా': 'years',
  'दिन': 'days', 'दिनों': 'days', 'हफ़्ते': 'weeks', 'हफ्ते': 'weeks', 'हफ़्तों': 'weeks', 'हफ्तों': 'weeks', 'सप्ताह': 'weeks',
  'महीने': 'months', 'महीनों': 'months', 'महीना': 'month', 'साल': 'years', 'सालों': 'years', 'वर्ष': 'years',
  'ದಿನಗಳು': 'days', 'ದಿನ': 'day', 'ದಿನಗಳಿಂದ': 'days', 'ದಿನದಿಂದ': 'days', 'ವಾರಗಳು': 'weeks', 'ವಾರ': 'week', 'ವಾರಗಳಿಂದ': 'weeks', 'ವಾರದಿಂದ': 'weeks',
  'ತಿಂಗಳುಗಳು': 'months', 'ತಿಂಗಳು': 'month', 'ತಿಂಗಳಿಂದ': 'months', 'ತಿಂಗಳುಗಳಿಂದ': 'months', 'ವರ್ಷಗಳು': 'years', 'ವರ್ಷ': 'year', 'ವರ್ಷಗಳಿಂದ': 'years', 'ವರ್ಷದಿಂದ': 'years',
};
const DICT = new Map(Object.entries(WORDS).map(([k, v]) => [k.normalize('NFC'), v]));

const capitalize = (w) => (w ? w[0].toUpperCase() + w.slice(1) : w);

export function toEnglishValue(value) {
  return String(value)
    .split(/(\s+)/u)
    .map((part) => {
      if (!part || /\s/u.test(part)) return part;
      const word = part.normalize('NFC');
      if (DICT.has(word)) return DICT.get(word);
      const ascii = toAsciiDigits(word);
      if (scriptOf(ascii) === 'en') return ascii;
      return capitalize(toLatin(ascii));
    })
    .join('')
    .replace(/\s{2,}/gu, ' ')
    .trim();
}

export function skeleton(text) {
  return toLatin(toAsciiDigits(String(text)))
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .replace(/w/g, 'v')
    .replace(/[aeiouyh]/g, '')
    .replace(/(.)\1+/g, '$1');
}

function distance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = temp;
    }
  }
  return row[b.length];
}

export function soundsSame(original, candidate) {
  const a = skeleton(original);
  const b = skeleton(candidate);
  if (!a || !b) return false;
  if (a.length < 3 || b.length < 3) return a === b;
  return 1 - distance(a, b) / Math.max(a.length, b.length) >= 0.6;
}

const TE_HI = {
  'ఎంపీడీవో': 'एमपीडीओ', 'ఎంపీడీఓ': 'एमपीडीओ', 'ఎంపిడిఓ': 'एमपीडीओ', 'ఎమ్మార్వో': 'एमआरओ', 'ఎంఆర్ఓ': 'एमआरओ',
  'ఏఈ': 'एई', 'తహసీల్దార్': 'तहसीलदार', 'కలెక్టర్': 'कलेक्टर', 'పంచాయతీ': 'पंचायत',
  'ప్రభుత్వ': 'सरकारी', 'ఉన్నత': 'उच्च', 'ప్రాథమిక': 'प्राथमिक', 'పాఠశాల': 'विद्यालय', 'స్కూల్': 'स्कूल',
  'ఆసుపత్రి': 'अस्पताल', 'ఆస్పత్రి': 'अस्पताल', 'పీహెచ్‌సీ': 'पीएचसी', 'బ్యాంకు': 'बैंक', 'బ్యాంక్': 'बैंक', 'శాఖ': 'शाखा', 'ఎస్‌బీఐ': 'एसबीआई',
  'కార్యాలయం': 'कार्यालय', 'ఆఫీసు': 'कार्यालय', 'ఆఫీస్': 'कार्यालय', 'విద్యుత్': 'बिजली', 'కరెంట్': 'बिजली',
  'జిల్లా': 'ज़िला', 'మండలం': 'मंडल', 'గ్రామం': 'ग्राम',
  'జనవరి': 'जनवरी', 'ఫిబ్రవరి': 'फ़रवरी', 'మార్చి': 'मार्च', 'ఏప్రిల్': 'अप्रैल', 'మే': 'मई', 'జూన్': 'जून', 'జూలై': 'जुलाई',
  'జులై': 'जुलाई', 'ఆగస్టు': 'अगस्त', 'ఆగస్ట్': 'अगस्त', 'సెప్టెంబర్': 'सितंबर', 'అక్టోబర్': 'अक्टूबर', 'నవంబర్': 'नवंबर',
  'డిసెంబర్': 'दिसंबर', 'ఇంటర్': 'इंटर', 'పదవ': 'दसवीं', 'తరగతి': 'कक्षा',
};
const HI_TE = {
  'सरकारी': 'ప్రభుత్వ', 'उच्च': 'ఉన్నత', 'प्राथमिक': 'ప్రాథమిక', 'विद्यालय': 'పాఠశాల', 'स्कूल': 'స్కూల్',
  'अस्पताल': 'ఆసుపత్రి', 'पीएचसी': 'పీహెచ్‌సీ', 'बैंक': 'బ్యాంకు', 'शाखा': 'శాఖ', 'एसबीआई': 'ఎస్‌బీఐ',
  'कार्यालय': 'కార్యాలయం', 'दफ्तर': 'కార్యాలయం', 'दफ़्तर': 'కార్యాలయం', 'ऑफिस': 'ఆఫీసు', 'बिजली': 'విద్యుత్',
  'जनवरी': 'జనవరి', 'फरवरी': 'ఫిబ్రవరి', 'फ़रवरी': 'ఫిబ్రవరి', 'मार्च': 'మార్చి', 'अप्रैल': 'ఏప్రిల్', 'मई': 'మే', 'जून': 'జూన్',
  'जुलाई': 'జూలై', 'अगस्त': 'ఆగస్టు', 'सितंबर': 'సెప్టెంబర్', 'सितम्बर': 'సెప్టెంబర్', 'अक्टूबर': 'అక్టోబర్', 'नवंबर': 'నవంబర్',
  'नवम्बर': 'నవంబర్', 'दिसंबर': 'డిసెంబర్', 'दिसम्बर': 'డిసెంబర్',
};
const toMap = (o) => new Map(Object.entries(o).map(([k, v]) => [k.normalize('NFC'), v]));
const TE_HI_MAP = toMap(TE_HI);
const HI_TE_MAP = toMap(HI_TE);

function convertWords(value, dict, convert) {
  return String(value)
    .split(/(\s+)/u)
    .map((part) => {
      if (!part || /\s/u.test(part)) return part;
      const word = part.normalize('NFC');
      return dict.has(word) ? dict.get(word) : convert(word);
    })
    .join('');
}

const PARTICLES = new Set(['కి', 'కు', 'కోసం', 'को', 'के', 'लिए', 'में', 'to', 'ki', 'ku', 'ಗೆ', 'ಕ್ಕೆ'].map((w) => w.normalize('NFC')));
const OFFICE_ENDINGS = [
  [/కార్యాలయా?ని?కి$|కార్యాలయానికీ$|కార్యాలయంకి$|కార్యాలయంలో$/u, 'కార్యాలయం'],
  [/ఆఫీసు?(?:కి|కు|లో)$|ఆఫీస్(?:కి|కు|లో)$/u, 'ఆఫీసు'],
  [/ఆసుపత్రి(?:కి|కు|లో)$/u, 'ఆసుపత్రి'],
  [/పాఠశాల(?:కి|కు|లో)$/u, 'పాఠశాల'],
  [/శాఖ(?:కి|కు|లో)$/u, 'శాఖ'],
  [/బ్యాంకు?(?:కి|కు|లో)$/u, 'బ్యాంకు'],
  [/ಕಚೇರಿ(?:ಗೆ|ಯಲ್ಲಿ|ಯ)$/u, 'ಕಚೇರಿ'],
  [/ಆಸ್ಪತ್ರೆ(?:ಗೆ|ಯಲ್ಲಿ)$/u, 'ಆಸ್ಪತ್ರೆ'],
  [/ಶಾಲೆ(?:ಗೆ|ಯಲ್ಲಿ)$/u, 'ಶಾಲೆ'],
  [/ಶಾಖೆ(?:ಗೆ|ಯಲ್ಲಿ)$/u, 'ಶಾಖೆ'],
  [/ಬ್ಯಾಂಕ್‌?(?:ಗೆ|ನಲ್ಲಿ)$/u, 'ಬ್ಯಾಂಕ್'],
];

const DATE_EDGES = /^(?:since|from)\s+|\s+(?:nundi|nunchi|se|నుండి|నుంచి|से|तक|ರಿಂದ|ಇಂದ|ನಿಂದ|ವರೆಗೆ|ರವರೆಗೆ)$|(?<=[0-9೦-೯])(?:ರಿಂದ|ರವರೆಗೆ|ರಲ್ಲಿ)$/iu;

export function tidyForLetter(key, value) {
  let v = String(value).trim();
  if (key === 'date') {
    const trimmed = v.normalize('NFC').replace(DATE_EDGES, '').trim();
    return trimmed || v;
  }
  if (key === 'amount' || key === 'reference_number') {
    const m = /\d[\d ,-]*\d|\d/.exec(toAsciiDigits(v));
    return m ? v.slice(m.index, m.index + m[0].length).replace(/[ ,-]+$/u, '') : v;
  }
  if (key === 'office') {
    const words = v.normalize('NFC').split(/\s+/u);
    while (words.length > 1 && PARTICLES.has(words[words.length - 1])) words.pop();
    let last = words[words.length - 1];
    for (const [re, to] of OFFICE_ENDINGS) last = last.replace(re, to);
    words[words.length - 1] = last;
    v = words.join(' ');
  }
  return v;
}

export function knownWords(value, lang) {
  const dict = lang === 'en' ? DICT : lang === 'hi' ? TE_HI_MAP : HI_TE_MAP;
  const words = String(value).normalize('NFC').split(/\s+/u).filter(Boolean);
  const viaEnglish = (w) => lang !== 'en' && DICT.has(w) && EN_TO[lang].has(DICT.get(w).toLowerCase());
  return words.length > 0 && words.every((w) => dict.has(w) || viaEnglish(w) || /^[0-9]+$/.test(w) || scriptOf(w) === lang || (lang !== 'en' && fromEnglish(w, lang)));
}

const EN_TO = { te: new Map(), hi: new Map(), kn: new Map() };
for (const [k, v] of Object.entries(WORDS)) {
  const lang = scriptOf(k);
  if (v && EN_TO[lang] && !EN_TO[lang].has(v.toLowerCase())) EN_TO[lang].set(v.toLowerCase(), k.normalize('NFC'));
}

function fromEnglish(word, lang) {
  return EN_TO[lang].get(word.toLowerCase().replace(/[.,]+$/u, '')) || null;
}

export function valueForLetter(value, lang) {
  const from = scriptOf(value);
  if (from === 'en' && lang !== 'en') {
    return String(value)
      .split(/(\s+)/u)
      .map((w) => (/\s/u.test(w) || !w ? w : fromEnglish(w, lang) || w))
      .join('');
  }
  if (from === lang || from === 'en') return lang === 'en' ? toAsciiDigits(value) : value;
  if (lang === 'en') return toEnglishValue(value);
  if (from === 'kn' || lang === 'kn') return convertWords(value, new Map(), (w) => throughEnglish(w, lang) ?? KN_CONVERT[`${from}-${lang}`](w));
  if (lang === 'hi') return convertWords(value, TE_HI_MAP, (w) => throughEnglish(w, lang) ?? teluguWordToHindi(w));
  return convertWords(value, HI_TE_MAP, (w) => throughEnglish(w, lang) ?? devanagariToTelugu(w));
}

function throughEnglish(word, lang) {
  if (!DICT.has(word)) return null;
  const en = DICT.get(word);
  return en ? EN_TO[lang].get(en.toLowerCase()) || null : '';
}

const KN_CONVERT = {
  'kn-te': kannadaToTelugu,
  'kn-hi': (w) => teluguWordToHindi(kannadaToTelugu(w)),
  'te-kn': teluguToKannada,
  'hi-kn': (w) => teluguToKannada(devanagariToTelugu(w)),
};
