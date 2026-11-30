# BolSauda — बोल सौदा 🎙️: Pitch & Demo Artifacts
> **Scaler × Wispr Flow ("India Runs on Voice") Hackathon Submission**

---

## 🎬 Part 1: 3-Minute YouTube Demo Script

| Timestamp | Visual / Screen | Voiceover / Script |
|---|---|---|
| **0:00 - 0:30** | **Title Screen & Problem**<br>_Showing informal street vendor / plumber negotiating with customer._ | "In India’s multi-billion dollar informal economy, millions of daily service deals happen by word of mouth. A plumber or tailor and their customer agree on a price—₹800 for fixing a pipe—but later, memory fades. Disputes arise over materials, deadlines, and extra charges. <br><br>Introducing **BolSauda** — *Speak. Agree. Done.* A voice-first PWA that turns spoken conversations between local workers and customers into mutually confirmed digital agreements." |
| **0:30 - 1:15** | **App Home & Setup Screen**<br>_Selecting languages (Hindi & English), entering names._ | "BolSauda runs entirely in the browser with zero backend or API keys required. Here on a shared mobile phone, our customer (Ramesh in Hindi) and provider (Sunil the plumber in English) set up their profiles. BolSauda supports English, Hindi, Tamil, and Telugu natively." |
| **1:15 - 2:00** | **Conversation Screen & Voice Flow**<br>_Using Push-to-Talk or Demo Script drawer to record dialogue._ | "Watch how natural it is. Ramesh holds the customer button and speaks in Hindi: *'Tap theek karna hai, kitna loge?'* Sunil holds the provider button and replies in English: *'Bas aath sau rupaye, material included.'*<br><br>Our client-side NLP extractor instantly parses the transcript, normalizes number words like *'aath sau'* to 800, identifies deliverables, and handles clarifications." |
| **2:00 - 2:40** | **Readback & Two-Party Confirmation**<br>_Bilingual readback, dual confirmation buttons, confetti!_ | "Next, BolSauda reads the deal back in each party's language using Web Speech TTS. Both parties tap their individual **'Confirm'** button. Boom! Two timestamped digital signatures, celebration confetti, and a real scannable QR receipt plus WhatsApp share." |
| **2:40 - 3:00** | **Docker, Deployment & Closing**<br>_Showing `docker compose up --build` & `http://localhost:3000`._ | "For deployment, BolSauda is fully containerized. A single command—`docker compose up --build`—spins up the production bundle on `http://localhost:3000` via Nginx with zero secrets needed. <br><br>BolSauda brings trust, transparency, and voice-powered justice to India's informal workforce. **India Runs on Voice, and BolSauda seals the deal.** Thank you!" |

---

## 📊 Part 2: Slide-by-Slide Pitch Deck Outline (10MB PDF Deck)

### Slide 1: Title Slide
- **Headline**: BolSauda (बोल सौदा) — India Runs on Voice
- **Tagline**: Speak. Agree. Done. Voice-First Digital Agreements for India's Informal Economy.
- **Team**: Scaler × Wispr Flow Hackathon Submission (Round 2)

### Slide 2: The Problem
- **Verbal Trust Deficit**: 85% of India's workforce operates in the informal sector relying on unrecorded verbal deals.
- **Dispute Epidemic**: Frequent disagreements over prices, hidden material costs, deadlines, and payment terms.

### Slide 3: The Solution
- **Voice-First PWA**: Built for a shared mobile phone between customer and local service provider.
- **Multi-Lingual Native**: Supports English, Hindi, Tamil, and Telugu with automatic speech translation.
- **Zero Friction**: No typing, no paper, no backend secrets required — works offline via Service Workers.

### Slide 4: Core Features & Architecture
- **Push-to-Talk Engine**: Web Speech API integration with noise warnings and fallback options.
- **Client-Side NLP Extractor**: Regex and rule-based entity extraction with number-word normalization (`aath sau` -> `₹800`).
- **Two-Party Confirmation**: Separate dual timestamps for customer and provider.
- **Scannable QR & WhatsApp**: Instant QR receipt generation and direct WhatsApp audit sharing.

### Slide 5: Live Demo Workflow
1. **Setup**: Name & Language selection (Customer & Provider).
2. **Conversation**: Push-to-Talk or 1-tap Demo Scripts (Plumber, Tailor, Vendor).
3. **Extraction & Clarification**: Smart detection of missing fields (deadline, materials).
4. **Confirmation**: Bilingual TTS read-back, dual confirmation taps, and celebration confetti.

### Slide 6: Technology Stack & Docker
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS.
- **Voice**: Web Speech API (STT / TTS).
- **Deployment**: Docker, Multi-stage Node 20 / Nginx 1.27 image (`http://localhost:3000`).
- **Zero Secrets**: Fully client-side execution with zero API keys or environment variables required.

### Slide 7: Market Opportunity & Impact
- **Target Market**: 450+ million informal workers across India (plumbers, electricians, tailors, vendors, gig workers).
- **Social Impact**: Eliminates wage disputes, builds credit history, empowers non-English speakers, and formalizes micro-contracts.

### Slide 8: Future Roadmap
- **Phase 1**: Cross-device sync via lightweight backend (Supabase / Firebase).
- **Phase 2**: UPI payment link integration & SMS receipts via Twilio.
- **Phase 3**: Aadhaar identity verification & voice biometric audit trail.
- **Phase 4**: Expansion to regional languages (Bengali, Marathi, Kannada).

### Slide 9: Conclusion & Q&A
- **Summary**: BolSauda transforms spoken words into legally auditable digital receipts.
- **Call to Action**: Empowering India's informal economy, one voice deal at a time.
- **GitHub & Live Demo**: Open source & ready for deployment.
