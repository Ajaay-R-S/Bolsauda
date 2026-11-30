import { LanguageCode, LanguageInfo, DealFields } from '../types';

export const SUPPORTED_LANGUAGES: LanguageInfo[] = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    locale: 'en-IN',
    flag: '🇮🇳',
    greeting: 'Hello'
  },
  {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    locale: 'hi-IN',
    flag: '🇮🇳',
    greeting: 'नमस्ते'
  },
  {
    code: 'ta',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    locale: 'ta-IN',
    flag: '🇮🇳',
    greeting: 'வணக்கம்'
  },
  {
    code: 'te',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    locale: 'te-IN',
    flag: '🇮🇳',
    greeting: 'నమస్కారం'
  },
  // Kept in codebase but hidden from selectors per Step 2:
  {
    code: 'bn',
    name: 'Bengali',
    nativeName: 'বাংলা',
    locale: 'bn-IN',
    flag: '🇮🇳',
    greeting: 'নমস্কার'
  },
  {
    code: 'mr',
    name: 'Marathi',
    nativeName: 'मराठी',
    locale: 'mr-IN',
    flag: '🇮🇳',
    greeting: 'नमस्कार'
  }
];

// 4 active selectable languages for the UI & Party pickers
export const ACTIVE_SELECTABLE_LANGUAGES: LanguageInfo[] = SUPPORTED_LANGUAGES.filter(l =>
  ['en', 'hi', 'ta', 'te'].includes(l.code)
);

export const UI_STRINGS: Record<LanguageCode, {
  appName: string;
  tagline: string;
  customer: string;
  provider: string;
  startDeal: string;
  holdToSpeak: string;
  listening: string;
  tapDone: string;
  finishConversation: string;
  tooNoisy: string;
  didNotCatch: string;
  silencePrompt: string;
  welcomePrompt: (name: string) => string;
  readbackIntro: string;
  playAgain: string;
  confirmYes: string;
  confirmNo: string;
  dealConfirmedBoth: string;
  waitingFor: (name: string) => string;
  confirmedBadge: string;
  draftBadge: string;
  updateDeal: string;
  shareWhatsApp: string;
  viewHistory: string;
  fields: {
    work: string;
    price: string;
    materials: string;
    deadline: string;
    paymentTerms: string;
    extraCharges: string;
  };
  yesVariants: string[];
  noVariants: string[];
  spokenConfirmationAsk: (name: string) => string;
  digitVerification: (amount: number) => string;
}> = {
  en: {
    appName: 'BolSauda',
    tagline: 'Voice-to-Digital Agreement for Every Deal',
    customer: 'Customer',
    provider: 'Provider',
    startDeal: 'Start Deal',
    holdToSpeak: 'Hold to speak',
    listening: 'Listening...',
    tapDone: 'Done Speaking',
    finishConversation: 'Extract Agreement',
    tooNoisy: 'Too noisy, hold the phone closer.',
    didNotCatch: "Sorry, I didn't catch that. Please say it again.",
    silencePrompt: 'Do you want to add anything?',
    welcomePrompt: (name) => `Welcome ${name}! Tap Start Deal when ready.`,
    readbackIntro: 'Please listen to the full deal summary:',
    playAgain: 'Play Again',
    confirmYes: 'Yes, Confirm',
    confirmNo: 'No, Change',
    dealConfirmedBoth: 'Deal confirmed by both parties!',
    waitingFor: (name) => `Waiting for ${name}'s confirmation`,
    confirmedBadge: 'Confirmed',
    draftBadge: 'Draft',
    updateDeal: 'Update Deal',
    shareWhatsApp: 'Share on WhatsApp',
    viewHistory: 'Deal History',
    fields: {
      work: 'Work / Service',
      price: 'Price',
      materials: 'Materials',
      deadline: 'Deadline',
      paymentTerms: 'Payment Terms',
      extraCharges: 'Extra Charges'
    },
    yesVariants: ['yes', 'confirm', 'correct', 'right', 'ok', 'sure', 'fine', 'done', 'haan', 'sahi hai'],
    noVariants: ['no', 'wrong', 'change', 'incorrect', 'nahi', 'cancel', 'edit'],
    spokenConfirmationAsk: (name) => `${name}, do you confirm this deal? Please say Yes or No.`,
    digitVerification: (amount) => `${amount} rupees, correct?`
  },
  hi: {
    appName: 'BolSauda',
    tagline: 'आवाज़ से पक्का डिजिटल सौदा',
    customer: 'ग्राहक',
    provider: 'कारीगर',
    startDeal: 'सौदा शुरू करें',
    holdToSpeak: 'बोलने के लिए दबाकर रखें',
    listening: 'सुन रहे हैं...',
    tapDone: 'बातचीत पूरी हुई',
    finishConversation: 'सौदा निकालें',
    tooNoisy: 'बहुत शोर है, फ़ोन थोड़ा पास लाएं।',
    didNotCatch: 'माफ़ कीजिए, सुन नहीं पाया। कृपया दोबारा बोलिए।',
    silencePrompt: 'क्या आप कुछ कहना चाहते हैं?',
    welcomePrompt: (name) => `नमस्ते ${name}! तैयार होने पर सौदा शुरू करें।`,
    readbackIntro: 'सौदा का पूरा ब्योरा ध्यान से सुनिए:',
    playAgain: 'दोबारा सुनें',
    confirmYes: 'हाँ, पक्का करें',
    confirmNo: 'नहीं, बदलाव चाहिए',
    dealConfirmedBoth: 'सौदा दोनों पक्षों द्वारा पक्का हो गया है!',
    waitingFor: (name) => `${name} की पुष्टि बाकी है`,
    confirmedBadge: 'सौदा पक्का',
    draftBadge: 'कच्चा मसौदा',
    updateDeal: 'सौदा अपडेट करें',
    shareWhatsApp: 'व्हाट्सएप पर भेजें',
    viewHistory: 'सौदा इतिहास',
    fields: {
      work: 'काम / सेवा',
      price: 'कीमत',
      materials: 'सामान',
      deadline: 'समय-सीमा',
      paymentTerms: 'भुगतान',
      extraCharges: 'अतिरिक्त शुल्क'
    },
    yesVariants: ['haan', 'sahi hai', 'ha', 'yes', 'confirm', 'theek hai', 'manzoor', 'done', 'pakka'],
    noVariants: ['nahi', 'galat', 'change', 'badlo', 'na', 'no', 'galat hai'],
    spokenConfirmationAsk: (name) => `${name} जी, क्या आपको यह सौदा मंज़ूर है? हाँ या नहीं बोलें।`,
    digitVerification: (amount) => `${amount} रुपये, सही है ना?`
  },
  ta: {
    appName: 'BolSauda',
    tagline: 'குரல் வழி டிஜிட்டல் ஒப்பந்தம்',
    customer: 'வாடிக்கையாளர்',
    provider: 'சேவை வழங்குபவர்',
    startDeal: 'ஒப்பந்தம் தொடங்கு',
    holdToSpeak: 'பேச அழுத்தவும்',
    listening: 'கேட்கிறது...',
    tapDone: 'பேசி முடிந்தது',
    finishConversation: 'ஒப்பந்தத்தை எடு',
    tooNoisy: 'அதிக சத்தம்! போனை அருகில் வைக்கவும்.',
    didNotCatch: 'மன்னிக்கவும், சரியாக கேட்கவில்லை. மீண்டும் சொல்லுங்கள்.',
    silencePrompt: 'நீங்கள் ஏதும் சொல்ல விரும்புகிறீர்களா?',
    welcomePrompt: (name) => `வணக்கம் ${name}! தயாரானதும் ஒப்பந்தம் தொடங்குங்கள்.`,
    readbackIntro: 'ஒப்பந்த விவரங்களை கவனமாக கேளுங்கள்:',
    playAgain: 'மீண்டும் கேள்',
    confirmYes: 'ஆம், உறுதி செய்',
    confirmNo: 'இல்லை, மாற்ற வேண்டும்',
    dealConfirmedBoth: 'இருவரும் ஒப்பந்தத்தை உறுதி செய்தனர்!',
    waitingFor: (name) => `${name} உறுதிப்படுத்தல் தேவை`,
    confirmedBadge: 'உறுதி செய்யப்பட்டது',
    draftBadge: 'வரைவு',
    updateDeal: 'ஒப்பந்தத்தை புதுப்பி',
    shareWhatsApp: 'வாட்ஸ்அப் பகிர்',
    viewHistory: 'வரலாறு பார்',
    fields: {
      work: 'வேலை / சேவை',
      price: 'விலை',
      materials: 'பொருட்கள்',
      deadline: 'காலக்கெடு',
      paymentTerms: 'பணம் செலுத்துதல்',
      extraCharges: 'கூடுதல் கட்டணம்'
    },
    yesVariants: ['aam', 'sari', 'yes', 'confirm', 'correct', 'pakka', 'ok'],
    noVariants: ['illai', 'thavaru', 'change', 'no', 'maathu'],
    spokenConfirmationAsk: (name) => `${name}, இந்த ஒப்பந்தம் உங்களுக்கு சம்மதமா? ஆம் அல்லது இல்லை என்று சொல்லுங்கள்.`,
    digitVerification: (amount) => `${amount} ரூபாய், சரியா?`
  },
  te: {
    appName: 'BolSauda',
    tagline: 'వాయిస్ తో డిజిటల్ ఒప్పందం',
    customer: 'కస్టమర్',
    provider: 'సేవ అందించేవారు',
    startDeal: 'ఒప్పందం ప్రారంభించండి',
    holdToSpeak: 'మాట్లాడటానికి నొక్కి పట్టుకోండి',
    listening: 'వింటున్నాము...',
    tapDone: 'మాట ముగిసింది',
    finishConversation: 'వివరాలు పొందండి',
    tooNoisy: 'చాలా శబ్దంగా ఉంది, ఫోన్ దగ్గరగా పెట్టండి.',
    didNotCatch: 'క్షమించండి, వినపడలేదు. దయచేసి మళ్లీ చెప్పండి.',
    silencePrompt: 'మీరు ఏదైనా మాట్లాడాలనుకుంటున్నారా?',
    welcomePrompt: (name) => `నమస్కారం ${name}! సిద్ధంగా ఉన్నప్పుడు ఒప్పందం ప్రారంభించండి.`,
    readbackIntro: 'ఒప్పందం వివరాలను జాగ్రత్తగా వినండి:',
    playAgain: 'మళ్లీ వినండి',
    confirmYes: 'అవును, నిర్ధారించండి',
    confirmNo: 'కాదు, మార్చాలి',
    dealConfirmedBoth: 'ఇద్దరూ ఒప్పందాన్ని నిర్ధారించారు!',
    waitingFor: (name) => `${name} నిర్ధారణ కోసం వేచి ఉంది`,
    confirmedBadge: 'ఒప్పందం ఖరారైంది',
    draftBadge: 'చిత్తు ప్రతి',
    updateDeal: 'ఒప్పందాన్ని అప్‌డేట్ చేయండి',
    shareWhatsApp: 'వాట్సాప్‌లో షేర్ చేయండి',
    viewHistory: 'చరిత్రను చూడండి',
    fields: {
      work: 'పని / సేవ',
      price: 'ధర',
      materials: 'సామగ్రి',
      deadline: 'గడువు',
      paymentTerms: 'చెల్లింపు',
      extraCharges: 'అదనపు ఛార్జీలు'
    },
    yesVariants: ['avunu', 'sare', 'yes', 'confirm', 'correct', 'sari', 'pakka'],
    noVariants: ['kadu', 'ledu', 'thappu', 'change', 'no'],
    spokenConfirmationAsk: (name) => `${name} గారు, ఈ ఒప్పందం మీకు సమ్మతమేనా? అవును లేదా కాదు అని చెప్పండి.`,
    digitVerification: (amount) => `${amount} రూపాయలు, సరియైనదేనా?`
  },
  bn: {
    appName: 'BolSauda',
    tagline: 'মুখে মুখে পাকা ডিজিটাল চুক্তি',
    customer: 'গ্রাহক',
    provider: 'কারিগর',
    startDeal: 'চুক্তি শুরু করুন',
    holdToSpeak: 'কথা বলতে চেপে ধরে রাখুন',
    listening: 'শুনছি...',
    tapDone: 'কথা শেষ হয়েছে',
    finishConversation: 'চুক্তির বিবরণ তৈরি করুন',
    tooNoisy: 'অনেক শব্দ হচ্ছে, ফোনটি কাছে আনুন।',
    didNotCatch: 'দুঃখিত, শুনতে পাইনি। অনুগ্রহ করে আবার বলুন।',
    silencePrompt: 'আপনি কি কিছু বলতে চান?',
    welcomePrompt: (name) => `নমস্কার ${name}! প্রস্তুত হলে চুক্তি শুরু করুন।`,
    readbackIntro: 'চুক্তির পুরো বিবরণ শুনুন:',
    playAgain: 'আবার শুনুন',
    confirmYes: 'হ্যাঁ, ঠিক আছে',
    confirmNo: 'না, বদলাতে হবে',
    dealConfirmedBoth: 'উভয় পক্ষই চুক্তি নিশ্চিত করেছে!',
    waitingFor: (name) => `${name}-এর সম্মতির অপেক্ষা`,
    confirmedBadge: 'নিশ্চিত চুক্তি',
    draftBadge: 'খসড়া',
    updateDeal: 'চুক্তি আপডেট করুন',
    shareWhatsApp: 'হোয়াটসঅ্যাপে পাঠান',
    viewHistory: 'ইতিহাস দেখুন',
    fields: {
      work: 'কাজ / সেবা',
      price: 'দাম',
      materials: 'মালামাল',
      deadline: 'কাজের সময়সীমা',
      paymentTerms: 'টাকা পরিশোধের শর্ত',
      extraCharges: 'অতিরিক্ত চার্জ'
    },
    yesVariants: ['haan', 'thik ache', 'yes', 'confirm', 'shotti', 'done'],
    noVariants: ['na', 'vul', 'change', 'no', 'bodlan'],
    spokenConfirmationAsk: (name) => `${name} বাবু, এই চুক্তি কি আপনার পছন্দ? হ্যাঁ বা না বলুন।`,
    digitVerification: (amount) => `${amount} টাকা, ঠিক আছে তো?`
  },
  mr: {
    appName: 'BolSauda',
    tagline: 'आवाजाने पक्का होणारा डिजिटल व्यवहार',
    customer: 'ग्राहक',
    provider: 'कारागीर',
    startDeal: 'सौदा सुरू करा',
    holdToSpeak: 'बोलण्यासाठी दाबून ठेवा',
    listening: 'ऐकत आहे...',
    tapDone: 'बोलणे पूर्ण झाले',
    finishConversation: 'तपशील काढा',
    tooNoisy: 'खूप आवाज आहे, फोन जवळ धरा.',
    didNotCatch: 'माफ करा, ऐकू आले नाही. कृपया पुन्हा बोला.',
    silencePrompt: 'तुम्हाला काही बोलायचे आहे का?',
    welcomePrompt: (name) => `नमस्कार ${name}! तयार झाल्यावर सौदा सुरू करा.`,
    readbackIntro: 'सौद्याचा संपूर्ण तपशील ऐका:',
    playAgain: 'पुन्हा ऐका',
    confirmYes: 'होय, मान्य आहे',
    confirmNo: 'नाही, बदल हवा आहे',
    dealConfirmedBoth: 'दोन्ही पक्षांनी सौदा पक्का केला!',
    waitingFor: (name) => `${name} यांची संमती बाकी`,
    confirmedBadge: 'पक्का सौदा',
    draftBadge: 'कच्चा मसुदा',
    updateDeal: 'सौदा अपडेट करा',
    shareWhatsApp: 'व्हॉट्सॲपवर पाठवा',
    viewHistory: 'इतिहास पहा',
    fields: {
      work: 'काम / सेवा',
      price: 'किंमत',
      materials: 'साहित्य',
      deadline: 'वेळ',
      paymentTerms: 'पैसे देण्याची अट',
      extraCharges: 'अतिरिक्त शुल्क'
    },
    yesVariants: ['hoy', 'barobar', 'yes', 'confirm', 'manjoor', 'done', 'ha'],
    noVariants: ['nahi', 'chook', 'change', 'badla', 'no'],
    spokenConfirmationAsk: (name) => `${name}, हा सौदा तुम्हाला मंजूर आहे का? हो किंवा नाही बोला.`,
    digitVerification: (amount) => `${amount} रुपये, बरोबर आहे ना?`
  }
};

/**
 * Format readback spoken sentence for a party in their chosen language
 * Respectful wording under 15 words.
 */
export function buildSpokenReadback(fields: DealFields, lang: LanguageCode): string {
  const priceVal = fields.price || 0;
  
  switch (lang) {
    case 'hi':
      return `काम: ${fields.work}। कीमत: ${priceVal} रुपये। सामान: ${fields.materials}। समय: ${fields.deadline}। भुगतान: ${fields.paymentTerms}।`;
    case 'ta':
      return `வேலை: ${fields.work}. விலை: ${priceVal} ரூபாய். பொருட்கள்: ${fields.materials}. காலக்கெடு: ${fields.deadline}. செலுத்துதல்: ${fields.paymentTerms}.`;
    case 'te':
      return `పని: ${fields.work}. ధర: ${priceVal} రూపాయలు. సామగ్రి: ${fields.materials}. గడువు: ${fields.deadline}. చెల్లింపు: ${fields.paymentTerms}.`;
    case 'bn':
      return `কাজ: ${fields.work}। মূল্য: ${priceVal} টাকা। মালামাল: ${fields.materials}। সময়: ${fields.deadline}। পরিশোধ: ${fields.paymentTerms}।`;
    case 'mr':
      return `काम: ${fields.work}. किंमत: ${priceVal} रुपये. साहित्य: ${fields.materials}. वेळ: ${fields.deadline}. देयक: ${fields.paymentTerms}.`;
    case 'en':
    default:
      return `Work: ${fields.work}. Price: ${priceVal} rupees, ${fields.materials}. Deadline: ${fields.deadline}. Payment: ${fields.paymentTerms}.`;
  }
}
