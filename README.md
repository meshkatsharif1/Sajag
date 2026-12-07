# SAJAG (সজাগ)

**Bangla-first digital scam verification, reporting, and threat-intelligence platform.**

> *"Not sure if it's a scam? Check before you act."*  
> *"প্রতারণা কি না নিশ্চিত নন? পদক্ষেপ নেওয়ার আগে যাচাই করুন।"*

---

## Overview

SAJAG (**সজাগ**) is a public-interest digital safety platform built for Bangladesh. It helps users evaluate suspicious SMS messages, chat texts, and web links (URLs) before sending money, tapping unfamiliar links, or sharing sensitive codes such as PINs, OTPs, or National ID (NID) numbers.

Core message/URL checking and anonymous scam reporting require no account or login. The platform also includes an awareness centre, a verified threat-intelligence directory, authenticated user dashboards, staff moderation portals (with TOTP/backup-code two-factor authentication), and an isolated partner sandbox API.

---

## Core Features

- **Message Checker (`/check/message`, `POST /api/v1/analyze/message`):** Unicode normalisation, Bangla/Banglish/English preprocessing, automatic OTP/PIN/NID pattern redaction, rule-based risk evaluation, and 4-tier verdict output.
- **URL Checker (`/check/url`, `POST /api/v1/analyze/url`):** Static URL structure inspection, IDN/shortener checks, SSRF protection blocking private/local/dangerous schemes, and defanged URL display.
- **Result Experience (`/results/[id]`, `GET /api/v1/results/[id]`):** Verdict summary, plain-language reasoning, grouped evidence, recommended actions, limitations, and user feedback (`POST /api/v1/feedback`).
- **Anonymous Scam Reporting (`/report`, `POST /api/v1/reports`):** Multi-category reporting workflow with automatic PII redaction and moderation queue integration.
- **Awareness & Education Centre (`/learn`):** Searchable Bangla/English safety guides, interactive quizzes, glossary, and FAQ.
- **Threat Intelligence Directory (`/intelligence`):** Searchable directory of moderator-verified scam patterns, phishing domains, and advisories, plus correction/appeal requests.
- **Authentication & RBAC (`/admin/login`, `/api/auth/[...all]`):** Better Auth email/password sign-in, two-factor authentication, and role-based access control.
- **User Dashboard (`/dashboard/*`) & Admin Portal (`/admin/*`):** Check history, submitted reports, saved guides, moderation queue, audit logs, and system health.
- **Partner Sandbox (`/developers`, `/api/partner/v1/*`):** Bearer-authenticated sandbox API endpoints with `Idempotency-Key` support.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript 5
- **Styling:** Tailwind CSS v4, Radix UI, Lucide Icons, Motion
- **Database & ORM:** PostgreSQL + Drizzle ORM
- **Auth:** Better Auth (email/password + 2FA)
- **Validation:** Zod
- **ML Pipeline (`ml/`):** Python scripts & synthetic Bangla/Banglish dataset

---

## Project Structure

```text
.
├── ml/                     # ML training/evaluation scripts, synthetic dataset & reports
├── src/
│   ├── app/                # Next.js App Router pages and API routes
│   ├── components/         # UI, layout, checker, dashboard, and admin components
│   ├── config/             # Environment validation (env.ts)
│   ├── db/                 # Drizzle schema, migrations, fixtures, and DB client
│   ├── features/           # Feature modules (message-check, url-check)
│   ├── lib/                # Shared utilities, validation, localization, security, auth
│   ├── server/             # Detection engines, fusion, verdict, repositories, services
│   └── types/              # Shared TypeScript types
├── components.json         # UI component configuration
├── drizzle.config.ts       # Drizzle Kit migration configuration
├── next.config.ts          # Next.js configuration
├── package.json            # Dependencies and scripts
├── pnpm-lock.yaml          # Locked dependency tree
├── pnpm-workspace.yaml     # pnpm build approvals
├── postcss.config.mjs      # PostCSS configuration
├── tsconfig.json           # TypeScript configuration
└── vercel.json             # Vercel deployment configuration
```

---

## Running Locally

### Prerequisites

- **Node.js** (v22+ recommended)
- **pnpm** (`12.26.0`)
- **PostgreSQL** running locally (or a Neon/remote Postgres connection string)

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the project root (see `src/config/env.ts` for all supported variables):

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
APP_ENV=local

# Database (PostgreSQL)
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/sajag
DATABASE_URL_UNPOOLED=postgresql://postgres:postgres@localhost:5432/sajag

# Auth (Better Auth - secret must be at least 32 characters)
BETTER_AUTH_SECRET=replace-with-a-random-string-at-least-32-chars
BETTER_AUTH_URL=http://localhost:3000

# Optional services (skipped / in-memory fallback locally if omitted)
# UPSTASH_REDIS_REST_URL=
# UPSTASH_REDIS_REST_TOKEN=
# RESEND_API_KEY=
# RESEND_FROM_EMAIL=
# SENTRY_DSN=
```

### 3. Apply Database Migrations

Ensure your local `sajag` Postgres database exists, then run:

```bash
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/sajag pnpm db:migrate
```

### 4. Start the Development Server

```bash
pnpm dev
```

Open `http://localhost:3000` in your browser.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `pnpm dev` | Start the Next.js development server (Turbopack) |
| `pnpm build` | Build the production Next.js application |
| `pnpm start` | Start the production Next.js server |
| `pnpm typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `pnpm db:generate` | Generate Drizzle SQL migrations from `src/db/schema` |
| `pnpm db:migrate` | Apply Drizzle migrations to PostgreSQL |
