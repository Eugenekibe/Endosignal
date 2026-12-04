# ENDOSIGNAL Frontend

Patient-facing symptom check and clinician triage dashboard for ENDOSIGNAL.

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Run Next.js only on port 3000 and the FastAPI backend only on port 8000.

## Environment

Copy `.env.example` to `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_USE_MOCKS=true
```

- `NEXT_PUBLIC_API_URL` is the absolute FastAPI base URL.
- Set `NEXT_PUBLIC_USE_MOCKS=true` to demo without the backend.
- Set `NEXT_PUBLIC_USE_MOCKS=false` to call FastAPI. The backend must be running at `NEXT_PUBLIC_API_URL`.

All API calls are centralized in `lib/api.ts`. The frontend creates no Next.js API routes or rewrites.
