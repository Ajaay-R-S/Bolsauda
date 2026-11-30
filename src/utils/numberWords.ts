/**
 * Spoken number word normalizer for Indian regional languages and Indian English.
 * Translates terms like "aath sau", "ettu nooru", "chhe sau pachas", "twelve hundred" into digits.
 */

interface NumberToken {
  patterns: RegExp[];
  value: number;
  isMultiplier?: boolean;
}

const NUMBER_DICTIONARY: Record<string, number> = {
  // Hindi & Urdu & Hinglish
  'ek': 1, 'do': 2, 'teen': 3, 'char': 4, 'chaar': 4, 'paanch': 5, 'panch': 5,
  'chhe': 6, 'che': 6, 'saat': 7, 'aath': 8, 'nau': 9, 'das': 10,
  'gyarah': 11, 'barah': 12, 'terah': 13, 'chaudah': 14, 'pandrah': 15,
  'solah': 16, 'satrah': 17, 'atharah': 18, 'unnees': 19, 'bees': 20,
  'pachees': 25, 'tees': 30, 'paintees': 35, 'chalis': 40, 'pachas': 50,
  'saath': 60, 'sattar': 70, 'assi': 80, 'nabbe': 90,
  'sau': 100, 'so': 100, 'sai': 100, 'dedh sau': 150, 'dhai sau': 250,
  'hazaar': 1000, 'hazar': 1000, 'lakh': 100000,

  // Devanagari Hindi
  'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पाँच': 5, 'पांच': 5,
  'छह': 6, 'सात': 7, 'आठ': 8, 'नौ': 9, 'दस': 10,
  'पचास': 50, 'सौ': 100, 'हज़ार': 1000, 'हजार': 1000,

  // Tamil & Tanglish
  'onnu': 1, 'rendu': 2, 'moonu': 3, 'naalu': 4, 'anju': 5,
  'aaru': 6, 'ezhu': 7, 'ettu': 8, 'ombodhu': 9, 'pathu': 10,
  'ambadhu': 50, 'nooru': 100, 'ainooru': 500, 'aarunooru': 600,
  'ezhunooru': 700, 'ettunooru': 800, 'aayiram': 1000, 'irandaayiram': 2000,

  // Telugu & Telugish
  'okati': 1, 'rendu_te': 2, 'moodu': 3, 'naalugu': 4, 'aidu': 5,
  'aaru_te': 6, 'yedu': 7, 'enimidi': 8, 'thommidi': 9, 'padi': 10,
  'yaabai': 50, 'vandha': 100, 'vandalu': 100, 'veyi': 1000,

  // Bengali
  'ek_bn': 1, 'dui': 2, 'teen_bn': 3, 'chaar_bn': 4, 'paanch_bn': 5,
  'chhoy': 6, 'shaat': 7, 'aat': 8, 'noy': 9, 'dosh': 10,
  'ponchash': 50, 'sho': 100, 'saw': 100, 'hajar_bn': 1000,

  // Marathi
  'don': 2, 'char_mr': 4, 'paach': 5, 'saha': 6, 'aath_mr': 8,
  'pannaas': 50, 'she': 100, 'aathshe': 800, 'saatshe': 700, 'paanchshe': 500,

  // English
  'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
  'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
  'eleven': 11, 'twelve': 12, 'twenty': 20, 'thirty': 30, 'forty': 40,
  'fifty': 50, 'sixty': 60, 'seventy': 70, 'eighty': 80, 'ninety': 90,
  'hundred': 100, 'thousand': 1000
};

/**
 * Convert spoken phrase containing numbers into digits
 * e.g., "aath sau rupaye" -> "800 rupaye"
 * e.g., "ettu nooru rupees" -> "800 rupees"
 * e.g., "twelve hundred advance" -> "1200 advance"
 */
export function normalizeSpokenNumbers(text: string): string {
  if (!text) return text;
  
  let normalized = text.toLowerCase();

  // Common Indian multi-word number phrases:
  const compoundReplacements: [RegExp, string][] = [
    [/\baath\s+(?:sau|so|sho)\b/gi, '800'],
    [/\bettu\s+nooru\b/gi, '800'],
    [/\bettunooru\b/gi, '800'],
    [/\benimidi\s+vandalu\b/gi, '800'],
    [/\baat\s+sho\b/gi, '800'],
    [/\baathshe\b/gi, '800'],
    [/\beight\s+hundred\b/gi, '800'],

    [/\bsaat\s+(?:sau|so|sho)\b/gi, '700'],
    [/\bezhu\s+nooru\b/gi, '700'],
    [/\byedu\s+vandalu\b/gi, '700'],
    [/\bshaat\s+sho\b/gi, '700'],
    [/\bsaatshe\b/gi, '700'],
    [/\bseven\s+hundred\b/gi, '700'],

    [/\bchhe\s+(?:sau|so)\b/gi, '600'],
    [/\bche\s+(?:sau|so)\b/gi, '600'],
    [/\baarunooru\b/gi, '600'],
    [/\baaru\s+nooru\b/gi, '600'],
    [/\bsix\s+hundred\b/gi, '600'],
    [/\bsix\s+fifty\b/gi, '650'],
    [/\bchhe\s+sau\s+pachas\b/gi, '650'],

    [/\bpaanch\s+(?:sau|so)\b/gi, '500'],
    [/\bpanch\s+(?:sau|so)\b/gi, '500'],
    [/\bainooru\b/gi, '500'],
    [/\bpaanchshe\b/gi, '500'],
    [/\bfive\s+hundred\b/gi, '500'],

    [/\bchaar\s+(?:sau|so)\b/gi, '400'],
    [/\bchar\s+(?:sau|so)\b/gi, '400'],
    [/\bfour\s+hundred\b/gi, '400'],

    [/\bteen\s+(?:sau|so)\b/gi, '300'],
    [/\bthree\s+hundred\b/gi, '300'],

    [/\bdo\s+(?:sau|so)\b/gi, '200'],
    [/\btwo\s+hundred\b/gi, '200'],

    [/\bek\s+(?:hazaar|hazar|aayiram|veyi)\b/gi, '1000'],
    [/\bone\s+thousand\b/gi, '1000'],
    [/\bdo\s+(?:hazaar|hazar)\b/gi, '2000'],
    [/\btwo\s+thousand\b/gi, '2000'],
    [/\btwelve\s+hundred\b/gi, '1200'],
    [/\bfifteen\s+hundred\b/gi, '1500'],
    [/\bbarah\s+sau\b/gi, '1200'],
    [/\bpandrah\s+sau\b/gi, '1500'],

    [/\bdedh\s+sau\b/gi, '150'],
    [/\bdhai\s+sau\b/gi, '250'],

    // Devanagari script compounds
    [/आठ\s*सौ/g, '800'],
    [/सात\s*सौ/g, '700'],
    [/छह\s*सौ/g, '600'],
    [/पांच\s*सौ/g, '500'],
    [/पाँच\s*सौ/g, '500'],
    [/चार\s*सौ/g, '400'],
    [/तीन\s*सौ/g, '300'],
    [/दो\s*सौ/g, '200'],
    [/एक\s*हज़ार/g, '1000'],
    [/एक\s*हजार/g, '1000'],
    [/दो\s*हज़ार/g, '2000']
  ];

  for (const [pattern, replacement] of compoundReplacements) {
    normalized = normalized.replace(pattern, replacement);
  }

  return normalized;
}

/**
 * Extracts all currency numbers from text, e.g. "800", "₹800", "Rs 800", "800 rupaye"
 */
export function extractPriceNumbers(text: string): number[] {
  const norm = normalizeSpokenNumbers(text);
  const regex = /(?:₹|rs\.?|inr|rupees?|rupaye?|roopayi)?\s*(\b\d{2,6}\b)\s*(?:₹|rs\.?|inr|rupees?|rupaye?|roopayi)?/gi;
  const matches: number[] = [];
  let match;
  while ((match = regex.exec(norm)) !== null) {
    const val = parseInt(match[1], 10);
    // filter realistic deal prices (e.g. ₹50 to ₹500,000)
    if (val >= 50 && val <= 500000) {
      matches.push(val);
    }
  }
  return matches;
}
