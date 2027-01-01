# Arsha Vidya — AI Wisdom & Traditional Knowledge Platform

A modular, full-stack React + TypeScript + Tailwind CSS + Express + SQLite platform where every traditional knowledge discipline runs inside its own **isolated AI engine**, backed by verified historical/academic references, resumable offline knowledge libraries, consent-gated image quality checks, bilingual English/Hindi support, and structured 10-section PDF reports.

## Architecture Overview

Every active discipline lives under `server/engines/<engine-id>/` and is registered via [`server/engines/registry.ts`](server/engines/registry.ts):

| # | Engine ID | Discipline | Key Capabilities |
|---|---|---|---|
| 01 | `palmistry` | Palmistry — हस्तरेखा विज्ञान | Left/right multi-angle photo upload, quality checks, 6 major lines, mounts, lifespan myth conflict detection |
| 02 | `face-reading` | Face Reading — सामुद्रिक शास्त्र | Front/side-profile upload, classical iconographic proportion study, strict anti-physiognomy ethics |
| 03 | `tarot` | Tarot — टैरो विद्या | Complete 78-card Rider–Waite–Smith deck, 1-card, 3-card & 10-card Celtic Cross, upright & reversed meanings |
| 04 | `body-language` | Body Language Analysis | Image & video-keyframe extraction, observable cues with multiple alternative explanations |
| 05 | `dream-science` | Dream Science — स्वप्न शास्त्र | Hindi/English + Web Speech voice input, Swapna Shastra vs Psychological split, searchable dream journal |
| 06 | `numerology` | Numerology — अंक ज्योतिष | Deterministic Pythagorean (1–9) & Chaldean (1–8) math, compatibility, Personal Year |
| 07 | `other-vidyas` | Explore More Vidyas | Ramal Shastra 16-figure cast, Vastu 64/81 grid & kitchen conflict comparator, Nadi archive note, Prashna inquiry |
| 08 | `vedic-astrology` | Kundli / Vedic Astrology *(Future Slot)* | Pre-registered architectural slot; intentionally out of scope in v1.0 |

## Environment Setup

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run development servers (Express backend on `:3001` + Vite frontend on `:5173`):
   ```bash
   npm run dev
   ```
4. Build production bundle & run server:
   ```bash
   npm run build
   npm start
   ```
5. Run automated tests:
   ```bash
   npm test
   ```

## AI & Cost / API Notes

- **Live Gemini Synthesis (`GEMINI_API_KEY`)**: Set `GEMINI_API_KEY` inside your backend `.env` (never exposed in frontend code). Google Gemini offers a free tier with rate limits and paid usage tiers via Google AI Studio.
- **No `GEMINI_API_KEY` Configured**: The platform **never fabricates fake AI responses**. It transparently downgrades to `knowledge_grounded_deterministic` mode using verified knowledge-base retrieval and exact deterministic calculations (Numerology math, full 78-card Tarot deck, Hindi/English dream symbol extractor, Ramal cast, Canvas blur/lighting checks).
- **Offline Knowledge Libraries**: Download packages in the **Libraries** tab use genuine HTTP `Range` requests (`206 Partial Content`) with pause, resume, retry, Web Crypto SHA-256 checksum verification, and browser **IndexedDB** storage.

## Vercel Deployment Notes

- `vercel.json` and `api/index.ts` provide Vercel compatibility for the SPA frontend and API routes.
- **SQLite Persistence Caveat**: Serverless functions have ephemeral filesystems. For persistent user accounts, reading history, and uploaded photos in production, deploy the Express + SQLite backend on a persistent container/volume (e.g., Railway, Render, Fly.io, or Cloud Run with volume) or swap `server/db.ts` to a managed SQLite service like Turso (`libSQL`).

## Key Features & Privacy Guarantees

- **Zero Facial Recognition**: No biometric identity extraction or person matching.
- **Consent-Gated Uploads**: Photos are written to server disk only when the user checks explicit storage consent; otherwise they remain transient in memory only.
- **No Model Training**: Uploaded photos are never used for AI training.
- **Scientific & Ethical Guardrails**: Clear disclaimers on Palmistry, Face Reading, Body Language, Dreams, Tarot, Numerology, and Traditional Vidyas.
- **Bilingual PDF Export**: Server-side binary PDF download (`pdfkit` with `FreeSans.ttf` Unicode fallback) plus browser Print-to-PDF for crisp Devanagari shaping.

## Verified Research Sources

Each engine embeds verified historical, manuscript, and peer-reviewed references with URLs, including Internet Archive (`Cheiro's Language of the Hand` 1898, `Cheiro's Book of Numbers` 1926, `Brihat Samhita`, `Architecture of Manasara` 1934, `Mayamata` 1985), Project Gutenberg (`The Pictorial Key to the Tarot` 1910, `The Interpretation of Dreams` 1899), Wisdom Library (`Agni Purana` Ch. 229, `Matsya Purana` Ch. 242, Atharvaveda ancillary omens), Encyclopaedia Britannica (`Numerology`, `Pythagoreanism`), and peer-reviewed deception research (`DePaulo et al. 2003`, `PMC7667016`, `PMC10884279`).