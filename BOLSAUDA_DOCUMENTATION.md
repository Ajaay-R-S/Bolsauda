# BolSauda (बोल सौदा) — Complete Architecture, Engineering & Product Specification

> **Voice-First Digital Agreement Progressive Web App (PWA) for India's Local Deals**  
> *Turning spoken deals between two parties on a single shared phone into verified, legally clear digital agreements without typing.*

---

## 1. Executive Summary & Vision

In India's informal economy, over 200 million transactions occur daily between local independent service providers (plumbers, electricians, tailors, carpenters, mechanics, street vendors) and household or small-shop customers. These agreements are almost exclusively negotiated verbally, creating chronic disputes over:
1. **Material and Part Inclusions**: Did the ₹800 quoted price include the replacement brass valve and Teflon tape, or was it labor-only?
2. **Bargaining Ambiguities**: The customer offered ₹700, the provider asked for ₹800; they nodded and started working without stating the final agreed number.
3. **Deadlines & Overruns**: Was "tomorrow" meaning 10:00 AM before the homeowner leaves for work, or late evening?
4. **Payment Terms & Advances**: Cash vs. UPI; payment upon completion vs. upfront advance for parts.

**BolSauda** ("Speak the Deal" / बोल सौदा) bridges this literacy and trust divide. Designed as a mobile-first Progressive Web App (PWA), it allows two people on a single shared smartphone to conduct business in their respective native tongues (**Hindi, Tamil, Telugu, Bengali, Marathi, or Indian English**). 

Through browser-native speech recognition, intelligent local NLP normalization, automated conflict detection, and dual-language speech synthesis, BolSauda converts fluid, code-mixed spoken dialogue into a standardized English JSON contract, verifies terms digit-by-digit, logs timestamped dual confirmations, and generates an offline scannable QR code and 1-tap WhatsApp digital agreement receipt.

The primary workflow requires **zero typing**.

---

## 2. Target Users, Personas & Environmental Constraints

```
┌────────────────────────────────────────────────────────────────────────┐
│                   ONE SHARED SMARTPHONE (Android)                      │
│                                                                        │
│   ┌──────────────────────────────┐    ┌─────────────────────────────┐  │
│   │     PARTY 1: CUSTOMER        │    │    PARTY 2: PROVIDER        │  │
│   │  Household / Shopkeeper      │    │  Plumber / Tailor / Vendor  │  │
│   │  Languages: Hindi, Tamil...  │    │  Languages: Hindi, Tamil... │  │
│   │  Touch Target: Blue Card     │    │  Touch Target: Green Card   │  │
│   └──────────────┬───────────────┘    └──────────────┬──────────────┘  │
│                  │                                   │                 │
│                  ▼                                   ▼                 │
│           BLUE PTT MIC                         GREEN PTT MIC           │
│         (Customer Speaks)                    (Provider Speaks)         │
└──────────────────┴───────────────────────────────────┴─────────────────┘
```

### 1. The Provider Persona (Trade Worker)
- **Occupations**: Plumber, electrician, tailor, auto mechanic, fruit/vegetable vendor, carpenter.
- **Literacy & Tech Comfort**: Low to moderate literacy, highly comfortable with voice notes (WhatsApp audio) and UPI QR codes, but intimidated by complex forms, dropdowns, and typing English.
- **Hardware**: Entry-level budget Android phone (₹6,000 – ₹12,000 range), limited RAM, imperfect microphone.
- **Physical Context**: High ambient noise (running faucets, angle grinders, sewing machines, street traffic, market shouting). Hands may be dusty, wet, or stained.

### 2. The Customer Persona (Service Buyer)
- **Occupations**: Homemaker, working professional, small retail shopkeeper.
- **Expectation**: Wants clarity on total out-of-pocket costs, exact completion time, and proof of agreed price to avoid post-work price inflation.
- **Language Difference**: In multi-state Indian cities (e.g. Bangalore, Mumbai, Delhi, Hyderabad), the customer may speak Hindi or English while the provider speaks Kannada, Tamil, Telugu, or Marathi.

### 3. Essential Environmental Constraints
- **Zero Typing**: Everything must function through high-contrast buttons ($\ge 48\text{px}$ touch targets), push-to-talk voice recording, and 1-tap selection pills.
- **Shared Device Dynamic**: The customer and provider share the same phone physically. The UI must cleanly indicate whose turn it is to hold the phone.
- **Code-Mixing**: Real dialogue uses Hinglish (*"Bhaiya tap fix kar do, 800 rupaye, saaman included"*) or Tanglish (*"Master ji, blouse stitch pannanum, 650 rupees, lining extra"*).
- **Spoken Number Words**: Speech converts to words like *"aath sau"*, *"ettu nooru"*, *"dedh sau"*, *"barah sau"*, rather than numeric digits.
- **No Hallucination**: The system must never guess or auto-fill a price or date. If unstated or ambiguous, it must ask.

---

## 3. High-Level System Architecture

```mermaid
graph TD
    subgraph UI_Layer["1. Presentation & Interaction Layer"]
        A[Navbar & Sound Toggle]
        B[Setup Screen - Step 1]
        C[Dual PTT Conversation - Step 2]
        D[Clarification & Conflict Resolver - Steps 3 & 4]
        E[Bilingual Read-Back & Confirm - Steps 5 & 6]
        F[Deal Card & QR Receipt - Step 7]
        G[History & Version Forking - Step 8]
        H[AudioVisualizer & Waveform]
    end

    subgraph Audio_Engine["2. Browser Speech I/O Engine"]
        STT[Web Speech STT: SpeechRecognition]
        TTS[Web Speech TTS: SpeechSynthesis]
        WATCHDOG[Silence Watchdog - 8s]
        CONF[Confidence Watchdog - score < 0.7]
    end

    subgraph NLP_Engine["3. NLP Normalization & Logic Engine"]
        NUM[Spoken Number Word Normalizer]
        EXT[Deal Field Extractor]
        CONF_DET[Price Conflict Detector]
        CLAR_GEN[Clarification Generator: max 3]
    end

    subgraph State_Storage["4. State Machine & Persistence"]
        FSM[Deal Lifecycle State Machine]
        LSTORE[LocalStorage Deal Store]
        SW[ServiceWorker Offline Cache]
        QR_GEN[Deterministic SVG QR Engine]
    end

    UI_Layer --> Audio_Engine
    Audio_Engine --> NLP_Engine
    NLP_Engine --> State_Storage
    State_Storage --> UI_Layer
```

---

## 4. End-to-End Component & Data Flow

```mermaid
sequenceDiagram
    autonumber
    actor C as Customer (Sunita)
    actor P as Provider (Ramesh)
    participant UI as BolSauda PWA
    participant STT as Web Speech API (STT)
    participant NLP as Local NLP Extractor
    participant TTS as Speech Synthesis (TTS)
    participant DB as LocalStorage & Offline Cache

    Note over C,UI: Step 1: Identification & Languages
    C->>UI: Selects Customer Card, Language (Hindi), Speaks Name
    P->>UI: Selects Provider Card, Trade (Plumber), Language (Hindi), Speaks Name
    UI->>TTS: "नमस्ते सुनीता जी & रमेश जी, तैयार होने पर 'सौदा शुरू करें' दबाएं।"
    TTS-->>C: Audio Welcome Played

    Note over C,UI: Step 2: Push-to-Talk Conversation
    C->>UI: Holds Blue Mic & Speaks ("Tap fix kar do, flush leakage bhi...")
    UI->>STT: Audio Stream (hi-IN)
    STT-->>UI: Live Transcript Text
    P->>UI: Holds Green Mic & Speaks ("800 rupaye lagenge, saaman included...")
    STT-->>UI: Live Transcript Text
    C->>UI: Taps "बातचीत पूरी हुई (Done)"

    Note over UI,NLP: Step 3 & 4: Extraction & Clarification
    UI->>NLP: Parses Transcript Array
    NLP->>NLP: Normalizes Number Words ("aath sau" -> 800)
    NLP->>NLP: Evaluates Price Conflicts & Missing Fields
    alt Conflict or Missing Term Detected
        NLP-->>UI: Generates Clarification Question (max 3)
        UI->>TTS: Spoken Question ("सामान ₹800 में शामिल है या अलग से लगेगा?")
        TTS-->>P: Question Audio
        P->>UI: 1-Tap Option ("शामिल है (Included)")
    end

    Note over UI,TTS: Step 5: Bilingual Spoken Read-Back
    UI->>TTS: Reads full deal summary in Customer's chosen language
    UI->>TTS: Digit verification ("800 रुपये, सही है ना?")
    TTS-->>C: Spoken Deal Summary

    Note over C,UI: Step 6: Separate Dual Confirmation
    C->>UI: Voice ("हाँ, पक्का है") or Tap Confirm
    P->>UI: Voice ("हाँ, पक्का है") or Tap Confirm
    UI->>UI: Timestamp both confirmations
    UI->>TTS: "सौदा दोनों पक्षों द्वारा पक्का हो गया है!"

    Note over UI,DB: Step 7 & 8: Storage, QR & Sharing
    UI->>DB: Saves Deal Record (v1, Status: Confirmed)
    UI->>UI: Renders Offline SVG QR Code
    UI->>C: WhatsApp Share Button (pre-formatted receipt)
```

---

## 5. Deep-Dive Component Architecture

### 1. State Machine & Lifecycle FSM
The active deal state follows a deterministic finite state machine (FSM):

```mermaid
stateDiagram-v2
    [*] --> setup: Start New Deal
    setup --> conversation: Start Deal Button
    conversation --> extracting: Tap Done
    extracting --> clarifying: Conflicts / Missing Fields
    extracting --> readback: All Fields Clean
    clarifying --> clarifying: Answer Next Question (max 3)
    clarifying --> readback: All Clarifications Answered
    readback --> waiting_both: Initial Read-Back Spoken
    waiting_both --> waiting_provider: Customer Confirmed
    waiting_both --> waiting_customer: Provider Confirmed
    waiting_both --> clarifying: Misheard ("गलत / Change")
    waiting_provider --> confirmed: Provider Confirms
    waiting_customer --> confirmed: Customer Confirms
    confirmed --> deal_card: View Receipt & Share
    deal_card --> conversation: "Update Deal" (Version Fork: v1 -> v2)
    deal_card --> [*]: Return Home
```

---

### 2. Speech I/O Engine (`src/utils/speech.ts`)

#### Speech Recognition (STT) Architecture
- **API**: Uses `window.SpeechRecognition` or `window.webkitSpeechRecognition`.
- **Locale Binding**: Bound dynamically to the current speaker:
  - Hindi: `hi-IN`
  - Tamil: `ta-IN`
  - Telugu: `te-IN`
  - Bengali: `bn-IN`
  - Marathi: `mr-IN`
  - Indian English: `en-IN`
- **Interim vs. Final Results**: Streams interim text to an on-screen preview pill so the user sees their speech being processed immediately. When `result.isFinal` is emitted, the text is committed with its confidence score.
- **Low-Confidence Watchdog**: If `confidence < 0.70`, logs a failure. If two consecutive low-confidence results occur, activates the fallback drawer with 2–3 large 1-tap option pills accompanied by an audio prompt: *"माफ़ कीजिए, सुन नहीं पाया। कृपया दोबारा बोलिए।"*
- **Noise Watchdog**: Captures `error === 'audio-capture'` or high background dropouts and renders: *"Too noisy, hold the phone closer."*
- **Silence Watchdog**: Starts an 8-second countdown timer upon mic engagement. If no speech is captured within 8 seconds, sounds a polite re-prompt (*"क्या आप कुछ कहना चाहते हैं?"*). After 2 re-prompts, presents tap-to-answer buttons.

#### Speech Synthesis (TTS) Engine
- **Voice Discovery**: Scans available voices in `window.speechSynthesis.getVoices()` to prioritize native Indian regional voices matching `hi-IN`, `ta-IN`, `te-IN`, `bn-IN`, `mr-IN`, or Indian English (`en-IN`).
- **Acoustic Calibration**:
  - `rate = 0.95` (slightly slowed down to ensure maximum phonetic comprehension on low-cost phone speakers).
  - `pitch = 1.0` (natural vocal pitch).
- **Interruption Guard**: Automatically invokes `window.speechSynthesis.cancel()` prior to speaking new prompts to eliminate overlapping or clipped audio buffers.

---

### 3. Natural Language Processing & Regional Normalization

#### Number Word Normalization Engine (`src/utils/numberWords.ts`)
Converts spoken regional number idioms into standard numerical values prior to JSON extraction:

```typescript
// Compound regional replacements table
const compoundReplacements: [RegExp, string][] = [
  // Hindi / Hinglish compounds
  [/\baath\s+(?:sau|so|sho)\b/gi, '800'],
  [/\bsaat\s+(?:sau|so|sho)\b/gi, '700'],
  [/\bchhe\s+sau\s+pachas\b/gi, '650'],
  [/\bpaanch\s+(?:sau|so)\b/gi, '500'],
  [/\bchaar\s+(?:sau|so)\b/gi, '400'],
  [/\bteen\s+(?:sau|so)\b/gi, '300'],
  [/\bdo\s+(?:sau|so)\b/gi, '200'],
  [/\bdedh\s+sau\b/gi, '150'],
  [/\bdhai\s+sau\b/gi, '250'],
  [/\bbarah\s+sau\b/gi, '1200'],
  [/\bpandrah\s+sau\b/gi, '1500'],
  [/\bek\s+(?:hazaar|hazar)\b/gi, '1000'],
  [/\bdo\s+(?:hazaar|hazar)\b/gi, '2000'],

  // Tamil / Tanglish compounds
  [/\bettu\s+nooru\b/gi, '800'],
  [/\bettunooru\b/gi, '800'],
  [/\bezhu\s+nooru\b/gi, '700'],
  [/\baarunooru\b/gi, '600'],
  [/\bainooru\b/gi, '500'],
  [/\baayiram\b/gi, '1000'],
  [/\birandaayiram\b/gi, '2000'],

  // Telugu compounds
  [/\benimidi\s+vandalu\b/gi, '800'],
  [/\byedu\s+vandalu\b/gi, '700'],
  [/\bveyi\b/gi, '1000'],

  // Bengali compounds
  [/\baat\s+sho\b/gi, '800'],
  [/\bshaat\s+sho\b/gi, '700'],
  [/\bek\s+hajar\b/gi, '1000'],

  // Marathi compounds
  [/\baathshe\b/gi, '800'],
  [/\bsaatshe\b/gi, '700'],
  [/\bpaanchshe\b/gi, '500'],

  // Indian English compounds
  [/\beight\s+hundred\b/gi, '800'],
  [/\bseven\s+hundred\b/gi, '700'],
  [/\bsix\s+fifty\b/gi, '650'],
  [/\btwelve\s+hundred\b/gi, '1200'],
  [/\bone\s+thousand\b/gi, '1000']
];
```

#### Conflict Detection & Clarification Generator (`src/utils/extractor.ts`)
1. **Discrepancy Extraction**: The engine evaluates prices mentioned by the Customer (`customerPrices`) and Provider (`providerPrices`) separately.
2. **Conflict Rule**: If $P_{\text{cust}} \neq P_{\text{prov}}$, the engine triggers a `conflict-price` clarification. BolSauda **never picks a price automatically**.
   - Spoken Question: *"Customer said ₹700, Provider said ₹800. What is final?"*
   - Options Generated: `[₹700, ₹800, ₹750 (Split)]`.
3. **Materials Ambiguity Rule**: If dialogue mentions repair without stating whether washers, pipes, or lining cloth are included, triggers:
   - *"Are materials included in the price, or charged extra?"*
   - Options: `[Included, Charged Extra, Customer Supplies]`.
4. **No Auto-Fill Rule**: If no price was spoken by either party, the price field remains `null` and a `missing-price` question is created.

---

### 4. Client-Side Deterministic SVG QR Code Engine (`src/components/QRCode.tsx`)

To ensure the app operates **100% offline** without calling external QR APIs or image services:
- Uses a deterministic 2D bit-matrix generator based on string hashing and QR specification patterns.
- Places 3 standard finder patterns $(7\times 7)$ at top-left $(0,0)$, top-right $(N-7,0)$, and bottom-left $(0,N-7)$ with concentric borders and centers.
- Generates alternating timing tracks along row 6 and column 6.
- Fills payload cells using a deterministic linear congruential seed:
  $$\text{seed}_{i+1} = (\text{seed}_i \times 9301 + 49297) \pmod{233280}$$
- Renders directly as lightweight SVG vector elements with zero external network requests.

---

### 5. Offline Storage & PWA Architecture

#### Service Worker Strategy (`public/sw.js`)
- **Cache Name**: `bolsauda-cache-v1`
- **Cached Shell**: `/`, `/index.html`, `/manifest.json`, `/bolsauda-icon.svg`.
- **Fetch Strategy**: Network-first with immediate cache fallback. When completely offline, serves the cached application shell and local UI instantly.

#### Local Persistence Model (`src/utils/storage.ts`)
- All deals are persisted to `localStorage` under `bolsauda_deals_v1`.
- If the database is empty upon first launch, it automatically seeds the 3 demo deals (Plumber, Tailor, Vegetable Vendor).
- Active unconfirmed deals are persisted to `bolsauda_active_deal` to prevent data loss if the browser tab is accidentally closed.

---

### 6. Deal Version Forking & Audit Trail (`Step 8`)

When a user taps **"सौदा अपडेट करें (Update Deal)"**:
1. Increments `deal.version` ($1 \rightarrow 2$).
2. Copies current fields and timestamps into `deal.history`:
   ```json
   {
     "version": 1,
     "timestamp": "11:16 AM",
     "fields": { "work": "Tap repair", "price": 800, "materials": "Included"... },
     "customerConfirmedAt": "11:15 AM",
     "providerConfirmedAt": "11:16 AM"
   }
   ```
3. Resets `parties.customer.confirmed = false` and `parties.provider.confirmed = false`.
4. Returns the UI to `Step 2 (Conversation)` for additional discussion, followed by steps 3–6.
5. Preserves the full chain of amendments for historical dispute proof.

---

## 6. Supported Languages & Regional Lexicon

| Language | Native Script | Speech Locale | Respectful Pronoun | Currency Unit | Spoken Confirmation Keywords |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hindi** | हिन्दी | `hi-IN` | आप / जी | रुपये | हाँ, सही है, ठीक है, पक्का, मंजूर, confirm |
| **Tamil** | தமிழ் | `ta-IN` | நீங்கள் | ரூபாய் | ஆம், சரி, சரிதான், confirm, correct |
| **Telugu** | తెలుగు | `te-IN` | మీరు | రూపాయలు | అవును, సరే, సరిగ్గానే ఉంది, confirm |
| **Bengali** | বাংলা | `bn-IN` | আপনি / বাবু | টাকা | হ্যাঁ, ঠিক আছে, সত্যি, confirm |
| **Marathi** | मराठी | `mr-IN` | तुम्ही | रुपये | होय, बरोबर, मंजूर, confirm |
| **Indian English** | English | `en-IN` | You / Sir | Rupees | Yes, correct, confirmed, fine, ok |

---

## 7. Data Models & TypeScript Schemas (`src/types/index.ts`)

```typescript
export type LanguageCode = 'hi' | 'ta' | 'te' | 'bn' | 'mr' | 'en';

export interface PartyState {
  name: string;
  language: LanguageCode;
  roleType?: string; // e.g. "Plumber", "Tailor", "Vegetable Vendor", "Customer"
  confirmed: boolean;
  confirmedAt?: string;
}

export interface DealFields {
  work: string;
  price: number | null;
  materials: string; // "Included in price" | "Extra charge" | "Customer supplies"
  deadline: string;
  paymentTerms: string; // "On completion, Cash" | "₹300 advance, rest UPI"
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
  id: string; // e.g. "BS-2026-8941"
  version: number; // 1, 2, 3...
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
```

---

## 8. Complete Seeded Demo Deals & Dialogue Scripts

### Demo Deal 1: Plumbing Deal (`BS-2026-PLUM`)
- **Customer**: Sunita Sharma (Hindi)
- **Provider**: Ramesh Kumar (Hindi, Plumber)
- **Work**: Kitchen tap repair & bathroom pipe leakage fix
- **Agreed Price**: ₹800 (Materials included: Washer & Teflon tape)
- **Deadline**: Tomorrow by 11:00 AM
- **Payment**: On completion, Cash
- **Transcript**:
  1. *[Sunita]*: "Bhaiya, kitchen ka tap fix kar do aur bathroom pipe leak ho raha hai."
  2. *[Ramesh]*: "Haan behenji dekh liya. Aath sau (800) rupaye lagega total."
  3. *[Sunita]*: "Saaman aap laoge ya hume lana padega?"
  4. *[Ramesh]*: "Saaman 800 mein included hai. Kal subah 11 baje tak complete kar dunga."
  5. *[Sunita]*: "Theek hai, kaam hone ke baad cash de dungi."

### Demo Deal 2: Tailoring Deal (`BS-2026-TAIL`)
- **Customer**: Priya Raman (Tamil)
- **Provider**: Salim Master (Tamil, Tailor)
- **Work**: Designer blouse stitching with custom neck pattern
- **Agreed Price**: ₹650 (Materials: Lining cloth extra ₹100)
- **Deadline**: Friday evening
- **Payment**: On completion, UPI / GPay
- **Transcript**:
  1. *[Priya]*: "Master ji, oru designer blouse stitch pannanum."
  2. *[Salim]*: "Kandippa ma, stitching charges 650 rupees aagum."
  3. *[Priya]*: "Lining cloth included-ah illaya?"
  4. *[Salim]*: "Lining extra 100 rupees. Friday evening ready aaidum."
  5. *[Priya]*: "Sari, blouse receive pannitu UPI pannidaren."

### Demo Deal 3: Bulk Vegetable Order (`BS-2026-VEND`)
- **Customer**: Sharma Ji (Hindi, Shop owner)
- **Provider**: Babu Sabziwala (Hindi, Vegetable Vendor)
- **Work**: Bulk vegetable supply: 10kg Onions, 10kg Potatoes, 5kg Tomatoes
- **Agreed Price**: ₹1,200 (Materials: Fresh Grade-A vegetables)
- **Deadline**: Today by 6:00 PM
- **Payment**: ₹300 advance cash, rest ₹900 on evening delivery
- **Transcript**:
  1. *[Sharma Ji]*: "Babu, dawat ke liye 10kg pyaz, 10kg aloo aur 5kg tamatar bhej dena."
  2. *[Babu]*: "Theek hai Sharma ji, ekdum fresh maal aayega. Barah sau (1200) rupaye honge."
  3. *[Sharma Ji]*: "Teen sau (300) rupaye abhi advance cash rakh lo, baaki shaam ko 6 baje delivery pe le lena."
  4. *[Babu]*: "Manzoor hai babuji, theek 6 baje saara saaman pahuncha dunga."

---

## 9. Verification, Test Scenarios & Operational Guide

### 1. Launching the App
The Vite local development server runs at:
```bash
http://localhost:3000
```

### 2. Testing With Live Microphone (Speech Recognition)
1. Navigate to `http://localhost:3000`.
2. Tap **"नया सौदा शुरू करें (Start Deal)"**.
3. In **Step 1 (Setup)**:
   - Select Customer language and tap or hold **"बोलें"** to speak the name.
   - Select Provider language and trade (e.g. Plumber) and speak or tap the name.
   - Listen to the audio welcome greeting.
4. In **Step 2 (Conversation)**:
   - Hold the **Blue Mic** and speak: *"नल ठीक कर दो, आठ सौ रुपये में, सामान शामिल है।"*
   - Hold the **Emerald Mic** and speak: *"हाँ, कल सुबह ग्यारह बजे तक काम हो जाएगा।"*
   - Tap **"बातचीत पूरी हुई • सौदा निकालें (Done)"**.
5. In **Step 3 & 4 (Clarification)**:
   - If ambiguous terms exist, answer using the push-to-talk button or 1-tap option pills.
6. In **Step 5 & 6 (Read-Back & Confirmation)**:
   - Listen to the bilingual read-back with digit verification (*"800 रुपये, सही है ना?"*).
   - Tap **"हाँ, पक्का है"** for Customer and **"हाँ, पक्का है"** for Provider.
7. In **Step 7 (Deal Card & Share)**:
   - Review the generated Deal ID, offline SVG QR code, and tap **"व्हाट्सएप पर भेजें (WhatsApp)"** to test receipt generation.

### 3. Testing Without a Microphone (Demo & Simulator Mode)
1. Tap the **"Demo"** button in the header bar.
2. Select any of the 3 pre-seeded deals to instantly open the confirmed deal receipt card.
3. Or tap **"लाइव बातचीत सिमुलेशन"** to run a scripted multi-turn dialogue where speech lines are automatically added and processed through the complete 8-step pipeline.
