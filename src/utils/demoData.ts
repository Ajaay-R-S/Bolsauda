import { DealRecord } from '../types';
import { en } from '../i18n/en';
import { hi } from '../i18n/hi';
import { ta } from '../i18n/ta';
import { te } from '../i18n/te';
import { UILanguage } from '../i18n';

const DEMO_TRANSLATIONS: Record<UILanguage, typeof en.demoDeals> = {
  en: en.demoDeals,
  hi: hi.demoDeals,
  ta: ta.demoDeals,
  te: te.demoDeals
};

export const DEMO_DEALS: DealRecord[] = [
  {
    id: 'BS-2026-PLUM',
    version: 1,
    status: 'confirmed',
    parties: {
      customer: {
        name: 'Sunita Sharma',
        language: 'hi',
        roleType: 'Customer',
        confirmed: true,
        confirmedAt: '2026-11-30 11:15 AM'
      },
      provider: {
        name: 'Ramesh Kumar',
        language: 'hi',
        roleType: 'Plumber',
        confirmed: true,
        confirmedAt: '2026-11-30 11:16 AM'
      }
    },
    fields: {
      work: 'Kitchen tap repair & bathroom pipe leakage fix',
      price: 800,
      materials: 'Included in price (Washer & Teflon tape)',
      deadline: 'Tomorrow by 11:00 AM',
      paymentTerms: 'On completion, Cash',
      extraCharges: 'None'
    },
    transcript: [
      {
        id: 't-1',
        speaker: 'customer',
        speakerName: 'Sunita Sharma',
        text: 'Bhaiya, kitchen ka tap fix kar do aur bathroom pipe leak ho raha hai.',
        timestamp: '11:12:05'
      },
      {
        id: 't-2',
        speaker: 'provider',
        speakerName: 'Ramesh Kumar',
        text: 'Haan behenji dekh liya. Aath sau (800) rupaye lagega total.',
        timestamp: '11:12:30'
      },
      {
        id: 't-3',
        speaker: 'customer',
        speakerName: 'Sunita Sharma',
        text: 'Saaman aap laoge ya hume lana padega?',
        timestamp: '11:13:00'
      },
      {
        id: 't-4',
        speaker: 'provider',
        speakerName: 'Ramesh Kumar',
        text: 'Saaman 800 mein included hai. Kal subah 11 baje tak complete kar dunga.',
        timestamp: '11:13:40'
      },
      {
        id: 't-5',
        speaker: 'customer',
        speakerName: 'Sunita Sharma',
        text: 'Theek hai, kaam hone ke baad cash de dungi.',
        timestamp: '11:14:10'
      }
    ],
    clarifications: [],
    currentClarificationIndex: 0,
    history: [],
    createdAt: '2026-11-30 11:10 AM',
    updatedAt: '2026-11-30 11:16 AM'
  },
  {
    id: 'BS-2026-TAIL',
    version: 1,
    status: 'confirmed',
    parties: {
      customer: {
        name: 'Priya Raman',
        language: 'ta',
        roleType: 'Customer',
        confirmed: true,
        confirmedAt: '2026-11-30 02:40 PM'
      },
      provider: {
        name: 'Salim Master',
        language: 'ta',
        roleType: 'Tailor',
        confirmed: true,
        confirmedAt: '2026-11-30 02:41 PM'
      }
    },
    fields: {
      work: 'Designer blouse stitching with custom neck pattern',
      price: 650,
      materials: 'Lining cloth extra ₹100',
      deadline: 'Friday evening',
      paymentTerms: 'On completion, UPI / GPay',
      extraCharges: '₹100 for lining cloth'
    },
    transcript: [
      {
        id: 't-21',
        speaker: 'customer',
        speakerName: 'Priya Raman',
        text: 'Master ji, oru designer blouse stitch pannanum.',
        timestamp: '02:35:10'
      },
      {
        id: 't-22',
        speaker: 'provider',
        speakerName: 'Salim Master',
        text: 'Kandippa ma, stitching charges 650 rupees aagum.',
        timestamp: '02:35:45'
      },
      {
        id: 't-23',
        speaker: 'customer',
        speakerName: 'Priya Raman',
        text: 'Lining cloth included-ah illaya?',
        timestamp: '02:36:20'
      },
      {
        id: 't-24',
        speaker: 'provider',
        speakerName: 'Salim Master',
        text: 'Lining extra 100 rupees. Friday evening ready aaidum.',
        timestamp: '02:37:05'
      },
      {
        id: 't-25',
        speaker: 'customer',
        speakerName: 'Priya Raman',
        text: 'Sari, blouse receive pannitu UPI pannidaren.',
        timestamp: '02:37:35'
      }
    ],
    clarifications: [],
    currentClarificationIndex: 0,
    history: [],
    createdAt: '2026-11-30 02:30 PM',
    updatedAt: '2026-11-30 02:41 PM'
  },
  {
    id: 'BS-2026-VEND',
    version: 1,
    status: 'confirmed',
    parties: {
      customer: {
        name: 'Sharma Ji',
        language: 'hi',
        roleType: 'Customer',
        confirmed: true,
        confirmedAt: '2026-11-30 04:20 PM'
      },
      provider: {
        name: 'Babu Sabziwala',
        language: 'hi',
        roleType: 'Vegetable Vendor',
        confirmed: true,
        confirmedAt: '2026-11-30 04:21 PM'
      }
    },
    fields: {
      work: 'Bulk vegetable supply: 10kg Onions, 10kg Potatoes, 5kg Tomatoes',
      price: 1200,
      materials: 'All fresh Grade-A vegetables supplied by vendor',
      deadline: 'Today by 6:00 PM',
      paymentTerms: '₹300 advance cash, rest ₹900 on evening delivery',
      extraCharges: 'Free doorstep cart delivery'
    },
    transcript: [
      {
        id: 't-31',
        speaker: 'customer',
        speakerName: 'Sharma Ji',
        text: 'Babu, dawat ke liye 10kg pyaz, 10kg aloo aur 5kg tamatar bhej dena.',
        timestamp: '04:15:10'
      },
      {
        id: 't-32',
        speaker: 'provider',
        speakerName: 'Babu Sabziwala',
        text: 'Theek hai Sharma ji, ekdum fresh maal aayega. Barah sau (1200) rupaye honge.',
        timestamp: '04:15:55'
      },
      {
        id: 't-33',
        speaker: 'customer',
        speakerName: 'Sharma Ji',
        text: 'Teen sau (300) rupaye abhi advance cash rakh lo, baaki shaam ko 6 baje delivery pe le lena.',
        timestamp: '04:16:40'
      },
      {
        id: 't-34',
        speaker: 'provider',
        speakerName: 'Babu Sabziwala',
        text: 'Manzoor hai babuji, theek 6 baje saara saaman pahuncha dunga.',
        timestamp: '04:17:15'
      }
    ],
    clarifications: [],
    currentClarificationIndex: 0,
    history: [],
    createdAt: '2026-11-30 04:10 PM',
    updatedAt: '2026-11-30 04:21 PM'
  }
];

export function getLocalizedDemoDeal(deal: DealRecord, lang: UILanguage): DealRecord {
  const t = DEMO_TRANSLATIONS[lang] || DEMO_TRANSLATIONS['en'];
  let dealKey: 'plumber' | 'tailor' | 'vendor' | null = null;
  if (deal.id.includes('PLUM')) dealKey = 'plumber';
  else if (deal.id.includes('TAIL')) dealKey = 'tailor';
  else if (deal.id.includes('VEND')) dealKey = 'vendor';

  if (!dealKey) return deal;

  const loc = t[dealKey];
  return {
    ...deal,
    parties: {
      ...deal.parties,
      provider: {
        ...deal.parties.provider,
        roleType: loc.role
      }
    },
    fields: {
      ...deal.fields,
      work: loc.work,
      materials: loc.materials,
      deadline: loc.deadline,
      paymentTerms: loc.payment,
      extraCharges: loc.extra
    }
  };
}

export const DEMO_SCRIPTS = [
  {
    title: 'Plumbing Deal (Hindi/Hinglish)',
    role: 'Plumber & Customer',
    defaultCustomer: { name: 'Sunita Sharma', lang: 'hi' as const },
    defaultProvider: { name: 'Ramesh Plumber', lang: 'hi' as const },
    steps: [
      { speaker: 'customer' as const, text: 'Bhaiya kitchen ka tap leak kar raha hai aur bathroom flush bhi check karna hai.' },
      { speaker: 'provider' as const, text: 'Haan behenji dekh liya. Aath sau (800) rupaye lagenge total.' },
      { speaker: 'customer' as const, text: 'Saaman 800 mein included hai ya alag se lagega?' },
      { speaker: 'provider' as const, text: 'Saaman 800 mein included hai. Kal subah 11 baje tak kaam poora ho jayega.' },
      { speaker: 'customer' as const, text: 'Theek hai, kaam hone ke baad cash de dungi.' }
    ]
  },
  {
    title: 'Tailoring Deal (Tamil/Tanglish)',
    role: 'Tailor & Customer',
    defaultCustomer: { name: 'Priya Raman', lang: 'ta' as const },
    defaultProvider: { name: 'Salim Master', lang: 'ta' as const },
    steps: [
      { speaker: 'customer' as const, text: 'Master ji, oru designer blouse stitch pannanum.' },
      { speaker: 'provider' as const, text: 'Sari ma, stitching charges 650 rupees aagum.' },
      { speaker: 'customer' as const, text: 'Lining materials included-ah illaya?' },
      { speaker: 'provider' as const, text: 'Lining extra 100 rupees. Friday evening ready aaidum.' },
      { speaker: 'customer' as const, text: 'Sari, complete aana udane UPI pannidaren.' }
    ]
  },
  {
    title: 'Vegetable Bulk Order (Hindi)',
    role: 'Vegetable Vendor & Customer',
    defaultCustomer: { name: 'Sharma Ji', lang: 'hi' as const },
    defaultProvider: { name: 'Babu Sabziwala', lang: 'hi' as const },
    steps: [
      { speaker: 'customer' as const, text: 'Babu, 10kg pyaz, 10kg aloo aur 5kg tamatar chahiye fresh.' },
      { speaker: 'provider' as const, text: 'Theek hai Sharma ji, 1200 rupaye honge total.' },
      { speaker: 'customer' as const, text: 'Teen sau (300) rupaye advance cash rakh lo, baaki delivery pe.' },
      { speaker: 'provider' as const, text: 'Aaj shaam 6 baje tak ghar pe delivery mil jayegi.' }
    ]
  },
  {
    title: 'Price Conflict Scenario (Demonstrating Conflict Handling)',
    role: 'Carpenter & Customer',
    defaultCustomer: { name: 'Vikas', lang: 'hi' as const },
    defaultProvider: { name: 'Mohan Mistri', lang: 'hi' as const },
    steps: [
      { speaker: 'customer' as const, text: 'Darwaze ka lock theek karna hai, 700 rupaye dunga.' },
      { speaker: 'provider' as const, text: 'Nahi saab, door fitting me mehnat hai, 800 rupaye se kam nahi hoga.' },
      { speaker: 'customer' as const, text: 'Kal dopahar tak complete chahiye.' }
    ]
  }
];
