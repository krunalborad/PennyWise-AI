# PennyWise AI – AI personal finance dashboard

Next.js 15 (App Router, JavaScript) · Tailwind CSS · Prisma + PostgreSQL · Recharts · Google Gemini

## Setup
1. `npm install`
2. `cp .env.example .env` and fill in `DATABASE_URL` and `GEMINI_API_KEY`
3. `npx prisma db push`
4. `npm run db:seed`   (creates the demo user; no login needed)
5. `npm run dev` → http://localhost:3000

## Structure
- `src/app/api/*` – REST route handlers (register, transactions, ai)
- `src/lib/dashboard.js` – aggregates transactions into cards, charts, categories
- `src/app/api/ai/route.js` – sends a summarised snapshot (not raw rows) to Gemini
- `prisma/schema.prisma` – User, Transaction, Goal
