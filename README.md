# NextHire AI — Career Copilot MVP

AI-powered job discovery, matching, and application tracking for software engineers.

## Features

- Resume-based AI Job Discovery
- Apify-powered job search (LinkedIn via compute-based actors)
- AI Job Matching with explainable scores
- ATS Score analysis
- Resume Optimization per job
- Cover Letter Generation
- Application Tracking

## Architecture

NextHire uses a **provider-based job discovery** design. Agents never call Apify directly — they depend on a `JobProvider` interface. The default implementation is `ApifyProvider`, which can be swapped for other sources without changing agent code.

```text
Resume Profile Agent
        ↓
Job Discovery Agent
        ↓
JobProvider (interface)
        ↓
ApifyProvider → Apify REST API
        ↓
Normalize → Rule-based Pre-filter → Job Matching Agent (Gemini)
```

### Why Apify?

- Free tier ($5/month credits) is sufficient for MVP validation
- Supports multiple job websites via Actors
- Simple REST API (`run-sync-get-dataset-items`)
- Easy to replace later via the provider abstraction

### Why a Provider Abstraction?

- Keeps agents vendor-agnostic (SOLID / dependency inversion)
- Enables future providers (Indeed, Remotive, custom scrapers) without rewriting agents
- Isolates Apify-specific logic in `backend/src/services/job-providers/`

### Default Apify Actor

`oneary/linkedin-jobs-scraper` — **pay-per-platform-usage** (compute units), not pay-per-result. Supports keyword search, location filter, and pagination via `maxJobs`.

## Tech Stack

- **Frontend**: Next.js 15, React, TypeScript, Tailwind CSS, TanStack Query
- **Backend**: Express, TypeScript, multi-agent architecture
- **AI**: Google Gemini 2.5 Flash
- **Job Discovery**: Apify (default provider)
- **Database**: PostgreSQL + Prisma

## Prerequisites

- Node.js 20+
- PostgreSQL (or [Neon](https://neon.tech) cloud DB)
- Google Gemini API key
- Apify account and API token

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `GEMINI_API_KEY` | Google Gemini API key |
| `PORT` | API server port (default `4000`) |
| `UPLOAD_DIR` | Resume upload directory |
| `APIFY_API_TOKEN` | Apify API token ([Console → Integrations](https://console.apify.com/account/integrations)) |
| `APIFY_ACTOR_ID` | Actor ID (default `oneary~linkedin-jobs-scraper`) |
| `APIFY_DEFAULT_LIMIT` | Max jobs fetched per search query (default `50`) |
| `APIFY_MAX_MATCHING_JOBS` | Top jobs sent to Gemini after pre-filter (default `50`) |

### Frontend (`frontend/.env.local`)

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend API URL (default `http://localhost:4000/api`) |

## Setup

### 1. Apify Account

1. Create a free account at [apify.com](https://apify.com)
2. Go to [Integrations](https://console.apify.com/account/integrations) and copy your API token
3. (Optional) Browse [Apify Store](https://apify.com/store) to pick a different compute-based job actor
4. Set `APIFY_ACTOR_ID` to your chosen actor (format: `username~actor-name`)

### 2. Database & Environment

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Edit `backend/.env` with your `DATABASE_URL`, `GEMINI_API_KEY`, and `APIFY_API_TOKEN`.

### 3. Backend

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run dev
```

API runs at `http://localhost:4000`.

### 4. Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:3000`.

## User Flow

1. **Upload Resume** — PDF/DOCX parsed by AI agents
2. **Resume Profile** — AI builds normalized candidate profile
3. **Discover Jobs** — Apify searches LinkedIn via AI-generated queries
4. **Pre-filter** — Rule-based scoring reduces jobs before Gemini matching
5. **Job Matching** — AI ranks jobs with match scores and explanations
6. **Select Job** — JD analysis, ATS scoring, resume optimization
7. **Track Applications** — Manage status from saved to offer

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/resume/upload` | Upload and parse resume |
| GET | `/api/resume` | Get latest resume + profile |
| GET | `/api/jobs/search` | Discover via Apify and AI-match jobs |
| POST | `/api/jobs/import` | Import job from URL |
| POST | `/api/jobs/:id/analyze` | JD analysis |
| POST | `/api/jobs/:id/ats` | ATS score |
| POST | `/api/jobs/:id/optimize` | Tailor resume + cover letter |
| POST | `/api/applications` | Create application |
| PATCH | `/api/applications/:id` | Update application status |

## Agents

All business logic lives in agents orchestrated by `AgentOrchestrator`:

- Resume Parsing Agent
- Resume Profile Agent
- Job Discovery Agent (uses `JobProvider`)
- Job Matching Agent
- JD Analysis Agent
- ATS Score Agent
- Resume Agent
- Application Agent

Prompts are versioned in `prompts/`. Full architecture details in `docs/execution-plan.md`.

## Deployment

- **Frontend**: Vercel
- **Backend**: Railway or Render
- **Database**: Neon PostgreSQL

Set `FRONTEND_URL` on backend and `NEXT_PUBLIC_API_URL` on frontend to production URLs.
