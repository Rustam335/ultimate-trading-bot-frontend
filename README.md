# Ultimate Trading Bot — Frontend

Next.js 16 + React 19 + Tailwind v4. Target deploy: **Vercel**.

Backend: Python engine + FastAPI + Neon Postgres di repo terpisah:
`../ultimate-trading-bot-engine` (target deploy: VPS).

## Setup

```bash
yarn install
cp .env.example .env.local   # isi DATABASE_URL + NEXT_PUBLIC_ENGINE_*
yarn dev
```

Buka http://localhost:3000.

> Engine FastAPI harus jalan paralel:
> ```
> cd ../ultimate-trading-bot-engine
> .venv\Scripts\activate
> uvicorn engine.api:app --reload --port 8000
> ```

## Struktur

```
src/
├── app/                    # App Router
│   ├── page.tsx            # Dashboard — KPI + signal stream
│   ├── strategy/page.tsx   # Strategy list (wizard TBD)
│   ├── signals/page.tsx    # Signals table
│   ├── trades/page.tsx     # Trades (placeholder)
│   ├── journal/page.tsx    # Journal (placeholder)
│   ├── backtest/page.tsx   # Backtest (placeholder)
│   └── settings/page.tsx   # Settings (placeholder)
├── components/
│   ├── Sidebar.tsx
│   ├── PageHeader.tsx
│   ├── KpiCard.tsx
│   ├── Placeholder.tsx
│   └── EngineError.tsx     # banner saat engine offline
└── lib/
    ├── engine.ts           # typed fetcher untuk FastAPI engine
    └── theme.ts            # Palette dari blueprint
```

## Data flow

Semua read FE lewat engine REST (`engine.listStrategies()`, `engine.listSignals()`, dst).
DB Neon **tidak** diakses langsung dari FE — engine FastAPI yang jadi gateway, supaya
guardrail/policy konsisten dan kredensial DB tidak terpapar.

`DATABASE_URL` di `.env.local` siap dipakai kalau nanti ada Server Action / Route Handler
yang perlu query langsung (misalnya untuk halaman yang heavy join).

## Deploy Vercel

1. Push repo ke GitHub.
2. Import di Vercel, set env vars: `NEXT_PUBLIC_ENGINE_BASE_URL`, `NEXT_PUBLIC_ENGINE_WS_URL`, `DATABASE_URL`.
3. Deploy.

## Next steps

- Wire `POST /strategies/{id}/run` ke tombol "Run" (Server Action).
- WebSocket subscription ke `/ws/signals` di Dashboard untuk live stream.
- Strategy Builder wizard 5-langkah → `POST /strategies` (endpoint belum ada di engine).
- Auth (Auth.js / Clerk / Stack) — `users` table sudah ada di Neon, tinggal pasang provider.
