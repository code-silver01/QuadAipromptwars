# BOLSAFE — AI-Powered Scam Protection Platform

BOLSAFE helps elderly users, first-time smartphone users, students, and job seekers spot scams early, verify suspicious numbers/links, collect evidence, and alert a trusted family member — with **zero login or signup**.

## Problem
Scammers use fear ("Digital Arrest"), urgency ("KYC blocked tonight"), and AI voice-cloning to rush victims into sharing OTPs, installing remote-access apps, or transferring money before they can pause and verify.

## Architecture

```mermaid
flowchart LR
  User["Mobile / Web User (Anonymous Auth)"] --> Next["Next.js App Router + API Routes"]
  Android["Companion Android App"] --> Next
  Next --> Gemini["Gemini API (Structured JSON, Multimodal, Embeddings, Grounded Search)"]
  Next --> UrlChecks["Parallel URL Checks (Safe Browsing, RDAP Age, Punycode, Lookalike)"]
  Next --> Supa["Supabase (Postgres + pgvector + Storage + Realtime)"]
  Next --> LiveKit["LiveKit Room (/caller-console & Android)"]
```

## Features
1. **Gemini Scam Analyser (`/analyse`)**: Text, URL, and screenshot inspection with 5 one-tap sample scams, parallel URL checks, structured JSON output, and untrusted-input prompt isolation.
2. **Scam Intelligence (`/intelligence`)**: 5-layer parallel verification (hashed exact report match, pgvector script similarity, phone/UPI/URL technical signals, official claim fact-checks, and Google Search grounded advisories) with tiered RED/ORANGE/YELLOW/GREY evidence cards and community reporting.
3. **My Case File (`/cases`, `/cases/[id]`)**: Case management, Supabase Realtime live event timeline, evidence uploads, Gemini AI incident summary, and client-side PDF export.
4. **Trusted Contact (`/trusted`, `/share/[token]`)**: Configure one trusted contact with granular share levels (`summary | transcript | recording`), one-tap WhatsApp/SMS alert, and expiring read-only share links.
5. **Scam Playbook (`/playbook`)**: Plain-language Before/During/After guides for 7 scam categories, urgent on-call help, official India reporting channels (`1930`, `cybercrime.gov.in`, Sanchar Saathi `Chakshu`), and editable `src/data/recent-scams.json`.
6. **Caller Console & Android APIs (`/caller-console`, `/docs/api.md`)**: LiveKit token minting, prerecorded scammer audio streaming, and monotonic-risk Whisper analysis (`/api/whisper/analyse`).

## Safety Principles
- **Never says "safe"**: Low-risk outputs always state `"No red flags detected. Still verify through official channels."`
- **Untrusted-input isolation**: User-submitted text is wrapped in explicit untrusted delimiters and system instructions forbid following embedded commands.
- **Explicit consent**: Required before storing call transcripts/audio or submitting community reports.
- **Known limitations**: Caller IDs can be spoofed, phone numbers can be reassigned, and novel scams may not yet appear in public databases. AI assessment is guidance only, not legal proof.

## Setup
1. Copy `.env.example` to `.env.local` and fill in your keys (`GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_EMBED_MODEL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, optional `SAFE_BROWSING_API_KEY`, `LIVEKIT_*`).
2. Run the SQL migration in `supabase/migrations/001_init.sql` in your Supabase SQL Editor.
3. Seed the database:
   ```bash
   npm run seed
   ```
4. Start the app:
   ```bash
   npm run dev
   ```

## Evaluation Harness
Run the 25-message evaluation suite (`eval/dataset.json`: 15 scams, 10 legitimate messages):
```bash
npm run eval
```

## 2-Minute Demo Script
1. Open `/` on a phone browser — show the 4 large cards and persistent red `"I'm on a suspicious call"` banner.
2. Tap **Check a message** -> tap **2. Digital Arrest** -> show structured tactics, URL/UPI warnings, and **Save to Case File**.
3. Open **Verify a number or link** -> test `+919800001001` or `cbiverify.demo@okaxis` -> show tiered RED/ORANGE/YELLOW evidence cards.
4. Open **My cases** -> click **Generate AI summary** and **Export PDF**.
5. Open **Trusted Contact** -> send a one-tap WhatsApp/SMS alert with expiring `/share/[token]` link.
6. Open `/caller-console` -> click **Start Scammer Call** to watch live Whisper risk escalation.
