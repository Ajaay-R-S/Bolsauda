import { DealFields, TranscriptItem, ClarificationQuestion, LanguageCode, PartyState } from '../types';
import { normalizeSpokenNumbers, extractPriceNumbers } from './numberWords';

export interface ExtractionResult {
  fields: DealFields;
  clarifications: ClarificationQuestion[];
  conflicts: boolean;
}

/**
 * Intelligent client-side NLP extractor and normalizer.
 * Processes code-mixed transcripts (Hinglish, Tanglish, etc.), extracts English JSON fields,
 * detects conflicts (e.g., Customer says 700, Provider says 800), and generates localized clarification questions.
 */
export function extractDealFromTranscript(
  transcript: TranscriptItem[],
  customer: PartyState,
  provider: PartyState
): ExtractionResult {
  const fields: DealFields = {
    work: '',
    price: null,
    materials: '',
    deadline: '',
    paymentTerms: '',
    extraCharges: 'None'
  };

  const clarifications: ClarificationQuestion[] = [];

  // Group transcripts by speaker
  const customerStatements = transcript
    .filter(t => t.speaker === 'customer')
    .map(t => normalizeSpokenNumbers(t.text));
  const providerStatements = transcript
    .filter(t => t.speaker === 'provider')
    .map(t => normalizeSpokenNumbers(t.text));
  const fullText = transcript
    .map(t => normalizeSpokenNumbers(t.text))
    .join(' ');

  // 1. WORK EXTRACTION
  const workKeywords = [
    // Plumbing / Home repair
    { regex: /tap\s*(?:repair|fix|leaking|leakage|change)|नल\s*(?:ठीक|बदल)/i, text: 'Tap repair & pipe leak fix' },
    { regex: /pipe\s*(?:leak|fitting|joint)|पाइप/i, text: 'Pipe plumbing & leakage fix' },
    { regex: /geyser|switchboard|wiring|electric|wiring/i, text: 'Electrical wiring & appliance installation' },
    // Tailoring
    { regex: /blouse\s*(?:stitch|stitching|silai)|ब्लाउज/i, text: 'Blouse tailoring with custom design' },
    { regex: /suit\s*(?:stitch|silai)|pant|shirt/i, text: 'Garment stitching & alterations' },
    // Vegetable & Grocery
    { regex: /vegetable|onion|potato|aloo|pyaz|sabzi|सब्ज़ी|आलू|प्याज/i, text: 'Bulk vegetable supply (Onions, Potatoes, Greens)' },
    { regex: /painting|colour|putty/i, text: 'Room wall painting & putty work' },
    { regex: /carpenter|furniture|door|lock/i, text: 'Carpentry door & lock repair' }
  ];

  for (const item of workKeywords) {
    if (item.regex.test(fullText)) {
      fields.work = item.text;
      break;
    }
  }

  if (!fields.work) {
    // Fallback: derive from first meaningful sentence
    const firstNonEmpty = transcript.find(t => t.text.trim().length > 5);
    if (firstNonEmpty) {
      fields.work = firstNonEmpty.text.slice(0, 60);
    } else {
      fields.work = 'Home service / General deal';
    }
  }

  // 2. PRICE & CONFLICT DETECTION
  const customerPrices = customerStatements.flatMap(s => extractPriceNumbers(s));
  const providerPrices = providerStatements.flatMap(s => extractPriceNumbers(s));
  const allPrices = extractPriceNumbers(fullText);

  let priceConflict = false;
  if (customerPrices.length > 0 && providerPrices.length > 0) {
    const custP = customerPrices[customerPrices.length - 1];
    const provP = providerPrices[providerPrices.length - 1];
    if (custP !== provP) {
      priceConflict = true;
      // Conflicting statements! Never pick one.
      clarifications.push({
        id: 'conflict-price',
        field: 'conflict',
        targetParty: 'both',
        isConflict: true,
        conflictDetails: {
          customerSays: `₹${custP}`,
          providerSays: `₹${provP}`
        },
        questionEn: `Customer said ₹${custP}, Provider said ₹${provP}. What is final?`,
        questionLocalized: {
          hi: `ग्राहक ने ₹${custP} कहा और कारीगर ने ₹${provP}। अंतिम कीमत क्या तय हुई?`,
          ta: `வாடிக்கையாளர் ₹${custP} என்றார், வழங்குநர் ₹${provP} என்றார். இறுதி விலை என்ன?`,
          te: `కస్టమర్ ₹${custP} అన్నారు, ప్రొవైడర్ ₹${provP} అన్నారు. ఫైనల్ ధర ఎంత?`,
          bn: `গ্রাহক বলেছেন ₹${custP}, কারিগর বলেছেন ₹${provP}। চূড়ান্ত দাম কত?`,
          mr: `ग्राहकांनी ₹${custP} सांगितले आणि कारागिरांनी ₹${provP}। अंतिम रक्कम कोणती?`,
          en: `Customer said ₹${custP}, Provider said ₹${provP}. What is the agreed final price?`
        },
        quickOptions: {
          hi: [`₹${custP}`, `₹${provP}`, `₹${Math.round((custP + provP) / 2)}`],
          ta: [`₹${custP}`, `₹${provP}`, `₹${Math.round((custP + provP) / 2)}`],
          te: [`₹${custP}`, `₹${provP}`, `₹${Math.round((custP + provP) / 2)}`],
          bn: [`₹${custP}`, `₹${provP}`, `₹${Math.round((custP + provP) / 2)}`],
          mr: [`₹${custP}`, `₹${provP}`, `₹${Math.round((custP + provP) / 2)}`],
          en: [`₹${custP}`, `₹${provP}`, `₹${Math.round((custP + provP) / 2)}`]
        }
      });
    } else {
      fields.price = custP;
    }
  } else if (allPrices.length > 0) {
    fields.price = allPrices[allPrices.length - 1];
  } else {
    // Missing price - No auto-fill! Leave blank and ask.
    clarifications.push({
      id: 'missing-price',
      field: 'price',
      targetParty: 'both',
      questionEn: 'What is the agreed total price in rupees?',
      questionLocalized: {
        hi: 'तय हुई कुल कीमत कितने रुपये है?',
        ta: 'ஒப்புக்கொள்ளப்பட்ட மொத்த விலை எத்தனை ரூபாய்?',
        te: 'కుదిరిన మొత్తం ధర ఎన్ని రూపాయలు?',
        bn: 'নির্ধারিত মোট মূল্য কত টাকা?',
        mr: 'ठरलेली एकूण रक्कम किती रुपये आहे?',
        en: 'What is the total agreed price in rupees?'
      },
      quickOptions: {
        hi: ['₹500', '₹800', '₹1000', '₹1500'],
        ta: ['₹500', '₹800', '₹1000', '₹1500'],
        te: ['₹500', '₹800', '₹1000', '₹1500'],
        bn: ['₹500', '₹800', '₹1000', '₹1500'],
        mr: ['₹500', '₹800', '₹1000', '₹1500'],
        en: ['₹500', '₹800', '₹1000', '₹1500']
      }
    });
  }

  // 3. MATERIALS EXTRACTION
  if (/(?:saaman|materials?|parts?|samagri)\s*(?:included|shamil|kooda|ullathey|sahitham)/i.test(fullText) ||
      /saaman\s*(?:mera|apna|humara)\s*rahega/i.test(providerStatements.join(' '))) {
    fields.materials = 'Included in price (Provider supplies)';
  } else if (/(?:saaman|materials?|parts?)\s*(?:alag|extra|thani|separately|add)/i.test(fullText)) {
    fields.materials = 'Extra charge (Not included)';
  } else if (/(?:saaman|materials?|parts?)\s*(?:hum\s*denge|customer\s*will\s*give|naanga\s*tharom)/i.test(fullText)) {
    fields.materials = 'Customer supplies materials';
  } else {
    // Ambiguous materials: prompt clarification (Max 3 questions)
    if (clarifications.length < 3) {
      clarifications.push({
        id: 'materials-clarification',
        field: 'materials',
        targetParty: 'provider',
        questionEn: `Are materials included in ${fields.price ? '₹' + fields.price : 'the price'}, or charged extra?`,
        questionLocalized: {
          hi: `सामान ${fields.price ? '₹' + fields.price + ' में' : ''} शामिल है या अलग से लगेगा?`,
          ta: `பொருட்கள் ${fields.price ? '₹' + fields.price + 'இல்' : ''} அடங்குமா அல்லது தனிக் கட்டணமா?`,
          te: `సామగ్రి ధరలో కలిసి ఉందా లేదా విడిగా చెల్లించాలా?`,
          bn: `মালামাল কি নির্ধারিত মূল্যের অন্তর্ভুক্ত নাকি আলাদা চার্জ?`,
          mr: `साहित्य ठरलेल्या रकमेत समाविष्ट आहे की वेगळे लागेल?`,
          en: `Are materials included in the price, or charged separately?`
        },
        quickOptions: {
          hi: ['शामिल है (Included)', 'अलग से लगेगा (Extra)', 'ग्राहक देगा (Customer gives)'],
          ta: ['உள்ளடக்கியது (Included)', 'தனிக் கட்டணம் (Extra)', 'வாடிக்கையாளர் தருவார்'],
          te: ['కలిసి ఉంది (Included)', 'విడిగా (Extra)', 'కస్టమర్ ఇస్తారు'],
          bn: ['অন্তর্ভুক্ত (Included)', 'আলাদা লাগবে (Extra)', 'গ্রাহক দেবেন'],
          mr: ['समाविष्ट आहे (Included)', 'वेगळे लागेल (Extra)', 'ग्राहक देतील'],
          en: ['Included', 'Charged Extra', 'Customer Supplies']
        }
      });
    }
    fields.materials = 'To be clarified';
  }

  // 4. DEADLINE EXTRACTION
  if (/tomorrow\s*(?:morning|evening|11\s*am|5\s*pm)?/i.test(fullText) || /kal\s*(?:subah|shaam|dopahar|11\s*baje)/i.test(fullText)) {
    if (/11/i.test(fullText)) {
      fields.deadline = 'Tomorrow by 11:00 AM';
    } else if (/shaam|evening/i.test(fullText)) {
      fields.deadline = 'Tomorrow evening';
    } else {
      fields.deadline = 'Tomorrow';
    }
  } else if (/today\s*(?:evening|6\s*pm)?|aaj\s*(?:shaam|6\s*baje)/i.test(fullText)) {
    fields.deadline = 'Today by 6:00 PM';
  } else if (/friday|shukrawar|velli/i.test(fullText)) {
    fields.deadline = 'Friday evening';
  } else if (/2\s*days|do\s*din|irandu\s*naal/i.test(fullText)) {
    fields.deadline = 'Within 2 days';
  } else {
    if (clarifications.length < 3) {
      clarifications.push({
        id: 'deadline-clarification',
        field: 'deadline',
        targetParty: 'both',
        questionEn: 'When should this work be completed?',
        questionLocalized: {
          hi: 'यह काम कब तक पूरा होना चाहिए?',
          ta: 'இந்த வேலை எப்போது முடிக்கப்பட வேண்டும்?',
          te: 'ఈ పని ఎప్పటికి పూర్తి కావాలి?',
          bn: 'এই কাজটি কখন সম্পন্ন হবে?',
          mr: 'हे काम कधीपर्यंत पूर्ण व्हायला हवे?',
          en: 'When should this work be completed?'
        },
        quickOptions: {
          hi: ['आज शाम तक (Today evening)', 'कल सुबह 11 बजे (Tomorrow 11 AM)', 'शुक्रवार तक (By Friday)'],
          ta: ['இன்று மாலைக்குள்', 'நாளை காலை 11 மணி', 'வெள்ளிக்கிழமைக்குள்'],
          te: ['ఈరోజు సాయంత్రం', 'రేపు ఉదయం 11 గంటలకు', 'శుక్రవారం నాటికి'],
          bn: ['আজ সন্ধ্যার মধ্যে', 'কাল সকাল ১১টা', 'শুক্রবার নাগাদ'],
          mr: ['आज संध्याकाळपर्यंत', 'उद्या सकाळी ११ वाजता', 'शुक्रवारपर्यंत'],
          en: ['Today evening', 'Tomorrow 11 AM', 'Within 2 days']
        }
      });
    }
    fields.deadline = 'Tomorrow';
  }

  // 5. PAYMENT TERMS
  if (/advance\s*(?:300|500|\d+)/i.test(fullText)) {
    const advMatch = fullText.match(/advance\s*(\d+)/i);
    const advAmount = advMatch ? advMatch[1] : '300';
    fields.paymentTerms = `₹${advAmount} advance, rest on completion via UPI`;
  } else if (/on\s*completion.*cash|kaam\s*khatam.*cash|kaam\s*ke\s*baad\s*cash|mudicha\s*udane\s*cash/i.test(fullText)) {
    fields.paymentTerms = 'On completion, Cash';
  } else if (/upi|gpay|phonepe|online/i.test(fullText)) {
    fields.paymentTerms = 'On completion, UPI';
  } else {
    fields.paymentTerms = 'On completion, Cash or UPI';
  }

  // 6. EXTRA CHARGES
  if (/lining\s*(?:extra\s*)?100|100.*lining/i.test(fullText)) {
    fields.extraCharges = '₹100 for lining cloth';
  } else if (/conveyance|travel|auto/i.test(fullText)) {
    fields.extraCharges = '₹50 travel allowance';
  } else {
    fields.extraCharges = 'None (All-inclusive)';
  }

  return {
    fields,
    clarifications: clarifications.slice(0, 3), // Max 3 questions as required!
    conflicts: priceConflict
  };
}

/**
 * Update field after user answers clarification question
 */
export function applyClarificationAnswer(
  fields: DealFields,
  question: ClarificationQuestion,
  rawAnswer: string
): DealFields {
  const updated = { ...fields };
  const norm = normalizeSpokenNumbers(rawAnswer);

  if (question.field === 'price' || question.field === 'conflict') {
    const prices = extractPriceNumbers(norm);
    if (prices.length > 0) {
      updated.price = prices[0];
    } else {
      const parsed = parseInt(rawAnswer.replace(/\D/g, ''), 10);
      if (!isNaN(parsed) && parsed > 0) {
        updated.price = parsed;
      }
    }
  } else if (question.field === 'materials') {
    if (/included|शामिल|உள்ளடக்கியது|కలిసి/i.test(rawAnswer)) {
      updated.materials = 'Included in price';
    } else if (/extra|अलग|தனி|విడిగా/i.test(rawAnswer)) {
      updated.materials = 'Extra charge (Not included)';
    } else if (/customer|ग्राहक|வாடிக்கையாளர்/i.test(rawAnswer)) {
      updated.materials = 'Customer supplies materials';
    } else {
      updated.materials = rawAnswer;
    }
  } else if (question.field === 'deadline') {
    updated.deadline = rawAnswer;
  } else if (question.field === 'paymentTerms') {
    updated.paymentTerms = rawAnswer;
  }

  return updated;
}
