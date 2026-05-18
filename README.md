# BTKIT Chatbot

TypeScript, React, Supabase Postgres, Prisma ORM, and Gemini-powered chatbot for BTKIT admissions and campus information.

## Tech Stack

- React + TypeScript + Vite
- Vercel serverless API routes
- Prisma ORM
- Supabase Postgres
- Gemini via `@google/generative-ai`

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Copy `.env.example` to `.env` and fill in:

```bash
DATABASE_URL="Supabase pooled connection string"
DIRECT_URL="Supabase direct connection string"
GEMINI_API_KEY="Gemini API key"
GEMINI_MODEL="gemini-flash-lite-latest"
GEMINI_MAX_OUTPUT_TOKENS="1536"
GEMINI_STRATEGY="local-first"
GEMINI_MAX_CALLS_PER_HOUR="30"
GEMINI_QUOTA_COOLDOWN_MS="900000"
RESPONSE_CACHE_TTL_MS="3600000"
RESPONSE_CACHE_MAX_ENTRIES="500"
MAX_MESSAGE_CHARS="1200"
MAX_HISTORY_MESSAGES="50"
DB_TIMEOUT_MS="1200"
STREAM_CHUNK_SIZE="32"
STREAM_CHUNK_DELAY_MS="18"
```

No frontend environment variables are required. Keep secrets server-side, and do not add a `VITE_` prefix to private keys because Vite exposes those values to browser code.

3. Create the database table:

```bash
npm run prisma:migrate
```

4. Start development:

```bash
npm run dev
```

## Deploy To Vercel

Add these environment variables in Vercel Project Settings:

- `DATABASE_URL`
- `DIRECT_URL`
- `GEMINI_API_KEY`
- `GEMINI_MODEL`
- `GEMINI_STRATEGY`
- `GEMINI_MAX_CALLS_PER_HOUR`
- `GEMINI_QUOTA_COOLDOWN_MS`
- `RESPONSE_CACHE_TTL_MS`
- `RESPONSE_CACHE_MAX_ENTRIES`
- `MAX_MESSAGE_CHARS`
- `MAX_HISTORY_MESSAGES`
- `DB_TIMEOUT_MS`
- `STREAM_CHUNK_SIZE`
- `STREAM_CHUNK_DELAY_MS`

Then deploy with Vercel Git integration or:

```bash
vercel
vercel --prod
```

For production database changes, run:

```bash
npm run prisma:deploy
```

## API

- `POST /api/chat` with `{ "message": "..." }`
- `POST /api/chat` with `{ "message": "...", "stream": true }` for SSE streaming
- `GET /api/messages`

The backend prompt is stored in `server/btkitPrompt.ts` and instructs Gemini to answer only from the official BTKIT information configured there.

## Quota-Safe Answering

The API uses a local-first strategy by default. High-confidence BTKIT answers are returned from the local knowledge base and cached in memory, so common questions do not spend Gemini quota. Gemini is only attempted for weak local matches, and the API stops calling Gemini temporarily after quota/rate-limit errors.
