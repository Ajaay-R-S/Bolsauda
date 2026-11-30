# BolSauda — बोल सौदा 🎙️

> **Speak. Agree. Done.**  
> A voice-first PWA that turns spoken deals between local service workers and customers into mutually confirmed digital agreements — no typing required.

---

## 🎯 The Problem

India's informal economy runs on verbal agreements. A plumber, tailor, or electrician and their customer agree on a price — but forget who said what. Disputes arise over price, materials, deadlines, and payment terms.

## ✅ The Solution

BolSauda lets both parties speak naturally in their own language. The app listens, extracts the deal details, reads them back, and gets a timestamped confirmation from each person — all on a single shared phone.

---

## 🏆 Hackathon Submission

**Scaler × Wispr Flow — "India Runs on Voice" — Round 2**

---

## ✨ Features

| Feature | Status |
|---|---|
| Push-to-talk voice conversation (Web Speech API) | ✅ |
| 4 UI + voice languages: English, Hindi, Tamil, Telugu | ✅ |
| Regional accent handling, Hinglish/Tanglish support | ✅ |
| Number-word normalization ("aath sau" → 800) | ✅ |
| LLM-style NLP extractor (client-side, no API key) | ✅ |
| Conflict detection (customer vs provider disagreement) | ✅ |
| Clarification flow (max 3 questions, right person, right language) | ✅ |
| Bilingual read-back (TTS in each party's language) | ✅ |
| Two-party timestamped confirmation with confetti | ✅ |
| Deal history with version tracking | ✅ |
| Real QR code (scannable) + WhatsApp share receipt | ✅ |
| PWA (installable, offline-capable via service worker) | ✅ |
| LocalStorage persistence (no backend required) | ✅ |
| 3 seeded demo deals: Plumber, Tailor, Vendor | ✅ |
| Browser speech support warning banner | ✅ |
| Desktop-centered responsive layout | ✅ |

---

## 🗣️ Supported Languages

| Language | UI | Voice (STT/TTS) | Locale |
|---|---|---|---|
| English (Indian) | ✅ | ✅ | `en-IN` |
| Hindi | ✅ | ✅ | `hi-IN` |
| Tamil | ✅ | ✅ | `ta-IN` |
| Telugu | ✅ | ✅ | `te-IN` |
| Bengali | (code kept, hidden) | — | `bn-IN` |
| Marathi | (code kept, hidden) | — | `mr-IN` |

---

## 🏗️ Architecture

```
BolSauda — 100% client-side, zero backend, zero secrets required

┌─────────────────────────────────────────────────┐
│                   Browser (Chrome/Edge)          │
│                                                 │
│  React 18 + TypeScript + Vite + Tailwind CSS    │
│                                                 │
│  ┌─────────────┐  ┌──────────────────────────┐  │
│  │  i18n       │  │  State Machine           │  │
│  │  en/hi/ta/te│  │  Home→Setup→Conversation │  │
│  └─────────────┘  │  →Clarification→Readback │  │
│                   │  →DealCard→History       │  │
│  ┌─────────────┐  └──────────────────────────┘  │
│  │ Web Speech  │                                 │
│  │  SpeechRec  │  ┌──────────────────────────┐  │
│  │  SpeechSyn  │  │  NLP Extractor           │  │
│  └─────────────┘  │  (client-side regex+rules│  │
│                   │  + number normalization)  │  │
│  ┌─────────────┐  └──────────────────────────┘  │
│  │ LocalStorage│                                 │
│  │  Deals      │  ┌──────────────────────────┐  │
│  │  History    │  │  PWA Service Worker      │  │
│  │  UI lang    │  │  (offline caching)       │  │
│  └─────────────┘  └──────────────────────────┘  │
└─────────────────────────────────────────────────┘
```

**No API keys. No environment variables. No backend. No database.**

---

## 🚀 Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev

# App runs at http://localhost:5173
```

---

## 🐳 Docker (Hackathon Submission)

```bash
docker compose up --build
```

App will be available at **http://localhost:3000**

> ⚠️ **Note:** Docker tests could not be run in the development environment (Docker not installed on the build machine). The Dockerfile and nginx config follow standard multi-stage build patterns and are expected to work correctly.

---

## 🌐 Live Demo

> _Deploy link (optional): to be added if deployed._

---

## 🎬 Demo Instructions

1. Open the app in **Chrome or Edge** (required for Web Speech API).
2. Grant **microphone permission** when prompted.
3. Use the **Demo** button on the home screen to load pre-seeded deals:
   - **Plumber** (BS-2026-PLUM): tap repair, ₹800, materials included
   - **Tailor** (BS-2026-TAIL): blouse stitching, ₹450
   - **Vendor** (BS-2026-VEND): grocery delivery
4. Or tap **New Deal** and speak a real deal using **Push-to-Talk**.
5. Switch UI language using the **EN | हिं | தமிழ் | తెలుగు** buttons in the header.

---

## 🧰 Tech Stack

| Technology | Purpose |
|---|---|
| React 18.3 | UI framework |
| TypeScript 5.6 | Type safety |
| Vite 5.4 | Build tool |
| Tailwind CSS 3.4 | Utility-first styling |
| Web Speech API | STT + TTS (browser-native) |
| `qrcode.react` | Scannable QR code generation |
| `canvas-confetti` | Celebration on confirmation |
| `lucide-react` | Icon set |
| Vite PWA Plugin | Service worker + manifest |
| nginx (Docker) | Static file serving |

---

## 📁 Project Structure

```
src/
├── components/       # Reusable UI (AudioVisualizer, QRCode, LanguageSwitcher…)
├── screens/          # Full-page screens (Home, Setup, Conversation, Readback…)
├── i18n/             # Translation files: en.ts, hi.ts, ta.ts, te.ts + hook
├── utils/
│   ├── speech.ts     # SpeechRecognition + SpeechSynthesis wrapper
│   ├── extractor.ts  # NLP deal extraction + number normalization
│   ├── demoData.ts   # Seeded demo deals + demo scripts
│   └── languages.ts  # Per-language UI string fallbacks
├── types/index.ts    # TypeScript types (DealRecord, TranscriptItem…)
└── App.tsx           # Root state machine + screen router
```

---

## ⚠️ Limitations

- **Speech recognition** requires Chrome or Edge (not Safari on iOS).
- **Microphone permission** must be granted by the user.
- **TTS voice quality** depends on the voices installed on the device; falls back to `en-IN` if the target language voice is unavailable.
- The NLP extractor is client-side rule-based, not an LLM API call — no key or quota needed.
- No real-time sync across devices — all data lives in `localStorage` on the shared phone.

---

## 🗺️ Future Roadmap

- Backend sync (Supabase / Firebase) for cross-device access
- SMS receipt via Twilio
- Aadhaar-linked identity verification
- UPI payment link integration
- WhatsApp Business API for automatic receipt delivery
- Support for Bengali and Marathi (code already in codebase)
- Voice biometric confirmation

---

## 📄 License

MIT — see [LICENSE](LICENSE)

---

*Built for the Scaler × Wispr Flow "India Runs on Voice" Hackathon 2026.*
