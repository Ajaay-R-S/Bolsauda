export type LanguageCode = 'hi' | 'ta' | 'te' | 'bn' | 'mr' | 'en';

export interface LanguageInfo {
  code: LanguageCode;
  name: string;
  nativeName: string;
  locale: string;
  scriptFont?: string;
  flag: string;
  greeting: string;
}

export type UserRole = 'customer' | 'provider';

export interface PartyState {
  name: string;
  language: LanguageCode;
  roleType?: string; // e.g. "Plumber", "Electrician", "Tailor", "Vendor", "Customer"
  confirmed: boolean;
  confirmedAt?: string;
}

export interface DealFields {
  work: string;
  price: number | null;
  materials: string; // "included" | "extra" | "customer supplies" | "provider supplies" | string
  deadline: string;
  paymentTerms: string; // "on completion, cash" | "advance 300, rest UPI" | string
  extraCharges: string;
}

export interface TranscriptItem {
  id: string;
  speaker: 'customer' | 'provider' | 'system';
  speakerName: string;
  text: string;
  timestamp: string;
  confidence?: number;
  isCodeMixed?: boolean;
}

export interface ClarificationQuestion {
  id: string;
  field: keyof DealFields | 'conflict';
  targetParty: 'customer' | 'provider' | 'both';
  questionEn: string;
  questionLocalized: Record<LanguageCode, string>;
  quickOptions: Record<LanguageCode, string[]>;
  isConflict?: boolean;
  conflictDetails?: {
    customerSays: string;
    providerSays: string;
  };
  answered?: boolean;
  answer?: string;
}

export interface DealVersionHistory {
  version: number;
  timestamp: string;
  fields: DealFields;
  customerConfirmedAt: string;
  providerConfirmedAt: string;
}

export interface DealRecord {
  id: string;
  version: number;
  status: 'setup' | 'conversation' | 'extracting' | 'clarifying' | 'readback' | 'confirmed' | 'updated';
  parties: {
    customer: PartyState;
    provider: PartyState;
  };
  fields: DealFields;
  transcript: TranscriptItem[];
  clarifications: ClarificationQuestion[];
  currentClarificationIndex: number;
  history: DealVersionHistory[];
  createdAt: string;
  updatedAt: string;
}

export type ScreenType = 
  | 'home' 
  | 'setup' 
  | 'conversation' 
  | 'clarification' 
  | 'readback' 
  | 'deal_card' 
  | 'history' 
  | 'demo_selector';
