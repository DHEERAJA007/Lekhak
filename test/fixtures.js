import { fact } from '../shared/facts.js';

export const TRANSCRIPT =
  'Namaskaram, naa peru Lakshmi Devi. Maadi Kondapur village, Medak mandal, Sangareddy district. ' +
  'Naaku pension March 2025 nundi raaledu. My pension ID is 4471 2290. ' +
  'Monthly 2016 rupees vastundi. I am writing to the MPDO office.';

export function pensionFacts() {
  return {
    name: fact('Lakshmi Devi', 'naa peru Lakshmi Devi'),
    village: fact('Kondapur', 'Maadi Kondapur village'),
    mandal: fact('Medak', 'Medak mandal'),
    district: fact('Sangareddy', 'Sangareddy district'),
    office: fact('MPDO office', 'the MPDO office'),
    reference_number: fact('4471 2290', 'My pension ID is 4471 2290'),
    date: fact('March 2025', 'pension March 2025 nundi raaledu'),
    amount: fact('2016', 'Monthly 2016 rupees vastundi'),
    details: null,
    letter_date: fact('29/11/2026', null, 'system'),
  };
}
