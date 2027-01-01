# Arsha Vidya — AI Wisdom & Traditional Knowledge Platform

A modular, full-stack React + TypeScript + Tailwind CSS platform where every traditional knowledge discipline runs inside its own **isolated AI engine**, backed by verified historical/academic references, offline IndexedDB knowledge libraries, consent-gated image quality checks, bilingual English/Hindi support, and structured 10-section reports.

It works seamlessly in **two modes** with **no Vercel dependency**:
1. **Standalone Browser Mode (Any Static Host — GitHub Pages, Netlify, Cloudflare Pages, Render Static, etc.)**
   - Automatically activates if `/api/health` is not hosted on the same origin.
   - Runs **all 7 isolated engines** directly in the browser, stores offline libraries in **IndexedDB** (with pure-JS/Web Crypto SHA-256 verification), stores reading history & dream journal in `localStorage`, and supports personal **Gemini API Key** linking right inside **Settings** (sent directly to Google Gemini via `x-goog-api-key`).
2. **Full Express + SQLite Backend Mode (`npm run dev`, `npm start`, VPS, Railway, Render Node Service)**
   - Automatically activates when the Express backend is running at `/api/*` (or pointed to via `VITE_API_BASE_URL`).
   - Adds **SQLite (`better-sqlite3`)**, `scrypt` hashed auth with `httpOnly` sessions, **AES-256-GCM** encrypted per-user Gemini API key storage, HTTP `Range` (`206 Partial Content`) downloads, consent-gated disk image uploads, and binary `pdfkit` PDF export.

## Engines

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

```bash
cp .env.example .env
npm install
```

### Run Development (Frontend `:5173` + Express Backend `:3001`)
```bash
npm run dev
```

### Build & Run Production (Single Node.js Server on `:3001`)
```bash
npm run build
npm start
```

### Build as a Pure Static Site (No Backend Required)
```bash
npm run build:client
# Serve or upload the dist/ folder to Netlify, Cloudflare Pages, GitHub Pages, etc.
```

### Run Automated Tests
```bash
npm run typecheck && npm test
```

## Personal Gemini API Key

Users can generate their own Gemini API key at **https://aistudio.google.com/apikey** and link it directly inside **Settings → Gemini API Key (Personal)** with live status indicators:
- **Green:** `Your API key is already linked` / `आपकी API की पहले से लिंक है`
- **Red:** `API Key not available` / `API की उपलब्ध नहीं है`
- **Red:** `API Key not working` / `API की काम नहीं कर रही है`

Without an API key, every engine transparently runs in `Knowledge-Base Grounded` mode with **zero fabricated AI responses**.

## Privacy & Safety Guarantees

- **Zero Facial Recognition**: No biometric identity extraction or person matching.
- **Consent-Gated Uploads**: Photos are written to server disk only with explicit consent (never used for model training).
- **Scientific & Ethical Guardrails**: Clear disclaimers across every discipline.

## Verified Research Sources

Includes real historical, manuscript, and peer-reviewed URLs from Internet Archive, Project Gutenberg, Wisdom Library, Encyclopaedia Britannica, NIH/PMC (`DePaulo et al. 2003`, `PMC7667016`, `PMC10884279`), and Wikipedia.