
# NextHire AI - Execution Plan

## Vision
NextHire AI is a portfolio-focused, multi-agent AI Career Copilot for Software Engineers.
The core value proposition is **AI-powered Job Discovery**:
- Upload one resume
- AI understands the candidate
- AI searches jobs from multiple sources
- AI ranks opportunities by compatibility
- AI explains every recommendation
- AI optimizes the resume and cover letter for the selected job
- AI tracks application progress

## Goals
- Demonstrate Agentic AI architecture
- Full-stack JS (Next.js + Express + TypeScript)
- Gemini orchestration
- PostgreSQL + Prisma
- Clean architecture
- Production-quality portfolio

## Tech Stack
Frontend: Next.js, React, TypeScript, Tailwind, shadcn/ui, TanStack Query

Backend: Express, TypeScript

Database: PostgreSQL + Prisma

AI: Gemini 2.5 Flash

Resume Parsing: pdf-parse, mammoth

Deployment: Vercel + Railway/Render + Neon

Job Discovery: Apify (see `docs/execution-plan.md`)

---

# Development Rules

- Build milestone-by-milestone.
- Don't implement future milestones until requested.
- Controllers remain thin.
- Business logic lives in Agents.
- Never call Gemini directly outside GeminiService.
- Store prompts as versioned Markdown.
- Prefer structured JSON responses.
- Validate AI output.
- Use Prisma repositories.
- Reuse utilities.
- Don't overwrite existing files.
- Use strict TypeScript.

---

# Architecture

```text
Frontend
    │
Backend API
    │
Agent Orchestrator
    │
├── Resume Parsing Agent
├── Resume Profile Agent
├── Job Discovery Agent
├── Job Matching Agent
├── JD Analysis Agent
├── ATS Score Agent
├── Resume Agent
└── Application Agent
        │
 Gemini Service
        │
 Gemini API
        │
 PostgreSQL
```

## Agent Interface

```ts
export interface Agent<I,O>{
  execute(input:I):Promise<O>;
}
```

## Agent Orchestrator

Coordinates execution, retries, validation and response aggregation.

---

# Folder Structure

```text
nexthire-ai/
 frontend/
 backend/
  src/
   agents/
    resume-parser/
    resume-profile/
    job-discovery/
    job-matching/
    jd-analysis/
    ats/
    resume/
    application/
   controllers/
   routes/
   services/
   repositories/
   core/
     orchestrator/
     llm/
     parser/
     validators/
   shared/
   types/
 docs/
 prompts/
```

---

# AI Workflow

```text
Upload Resume
      ↓
Resume Parsing
      ↓
Resume Profile
      ↓
Job Discovery
      ↓
Fetch Jobs
      ↓
Job Matching
      ↓
Rank Jobs
      ↓
Dashboard
      ↓
User Selects Job
      ↓
JD Analysis
      ↓
ATS Score
      ↓
Resume Optimization
      ↓
Cover Letter
      ↓
Application Tracking
```

---

# Agents

## Resume Parsing Agent
Input: PDF/DOCX

Output:
- Resume JSON
- Skills
- Experience
- Projects
- Education
- Certifications

---

## Resume Profile Agent

Creates normalized profile:

```json
{
 "primaryRole":"Full Stack Engineer",
 "secondaryRoles":["Backend Engineer"],
 "experience":4,
 "skills":["Node.js","React","AWS","PostgreSQL"],
 "domains":["SaaS","E-Commerce"],
 "seniority":"Mid"
}
```

This profile is the source of truth.

---

## Job Discovery Agent

Responsibilities:
- Generate AI search queries
- Search public APIs
- Import from job URL
- Normalize jobs
- Remove duplicates
- Persist jobs

---

## Job Matching Agent (Core)

Compares Resume Profile vs Job.

Returns:
- Overall Match
- Skill Match
- Experience Match
- Role Match
- Location Match
- Recommendation
- Missing Skills
- Strengths
- Weaknesses

Example:

Overall Match: 94%

Recommendation:
Highly Recommended

---

## JD Analysis Agent

Extract:
- Company
- Role
- Salary
- Responsibilities
- Skills
- Nice-to-have
- Summary
- Pros
- Cons
- Red Flags

---

## ATS Score Agent

Runs only after job selection.

Outputs:
- ATS Score
- Missing Keywords
- Keyword Density
- Suggestions

---

## Resume Agent

Generates:
- Tailored Resume
- Optimized Summary
- Updated Bullets
- Cover Letter

Exports:
- PDF
- DOCX

Stores resume versions.

---

## Application Agent

Tracks:
- Saved
- Ready
- Applied
- Rejected
- Offer

Generates:
- HR Email
- Notes
- Cover Letter

No automatic application submission in MVP.

---

# Database

Tables

- resumes
- resume_profiles
- jobs
- job_matches
- job_analysis
- resume_versions
- ats_scores
- applications

---

# APIs

Resume
- POST /api/resume/upload
- GET /api/resume

Jobs
- GET /api/jobs/search
- POST /api/jobs/import

Matching
- POST /api/jobs/:id/match

Analysis
- POST /api/jobs/:id/analyze

ATS
- POST /api/jobs/:id/ats

Resume
- POST /api/jobs/:id/optimize

Applications
- POST /api/applications
- PATCH /api/applications/:id

---

# Dashboard

Widgets:
- Resume Strength
- Top Matching Jobs
- Match Scores
- Missing Skills
- ATS Score
- Resume Versions
- Application Status

---

# Prompt Structure

prompts/
- resume-profile/v1.md
- job-discovery/v1.md
- job-matching/v1.md
- jd-analysis/v1.md
- ats-score/v1.md
- resume-tailor/v1.md
- cover-letter/v1.md

---

# Milestones

## M1
Project setup
- Next.js
- Express
- Prisma
- PostgreSQL
- GeminiService

## M2
Resume upload + parsing

## M3
Resume Profile Agent

## M4
Job Discovery Agent

## M5
Job Matching Agent (core feature)

## M6
JD Analysis Agent

## M7
ATS Agent

## M8
Resume Agent

## M9
Application Tracking

## M10
Dashboard polish + Deployment

---

# Future

- Authentication
- Multiple resumes
- Browser extension
- Browser automation (where permitted)
- RAG
- Career coach
- Mock interview
- Salary prediction

---

# Definition of Done

A user can:
1. Upload a resume.
2. Generate a Resume Profile.
3. Discover jobs from APIs or URL.
4. View AI-ranked job matches.
5. Understand why a job matches.
6. Select a job.
7. Generate an optimized resume.
8. Generate a cover letter.
9. Track application status.
