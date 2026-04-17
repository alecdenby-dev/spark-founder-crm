# Spark Founder CRM — how to link everything (step by step)

This document is the **single source of truth** for wiring the CRM to Supabase and Google Workspace sign-in. Read the **“Reality check”** section before you rely on it with employees or sensitive data.

---

## What this is (and is not)

| This CRM **is** | This CRM **is not** |
|------------------|----------------------|
| Founder / business tooling: contacts, interactions, dashboard, pipeline, tasks, templates, ops tables | The Spark **consumer** job app (no shared codebase requirement) |
| Backed by **your** Supabase project (Postgres + Auth) | A hosted SaaS like Monday.com (you operate Supabase + hosting) |
| Usable for months on Supabase’s free tier for light internal use, then paid tiers as you grow | SOC 2–certified out of the box — compliance is **your** process + vendor choices later |

---

## Prerequisites

1. A [Supabase](https://supabase.com) account and a **new project** (pick region close to Canada if offered).
2. Google Workspace for `@sparkjob.org` (or whatever domain you enforce in the app).
3. Access to **Supabase Dashboard** (SQL Editor, Authentication, API settings).

You will **not** link the Spark student app here. Only this web app talks to this Supabase project.

---

## Part A — Create and “link” the database (Supabase)

Do these **in order** the first time. If you skip or reorder, later steps can fail.

### Step A1 — Open the SQL Editor

Supabase Dashboard → **SQL Editor** → New query.

### Step A2 — Run core schema

1. Open the file `supabase/schema.sql` from this repo in your editor.
2. Copy **the entire file** into a new SQL Editor tab in Supabase.
3. Click **Run** once.

**What this does:** creates enums, `contacts`, `interactions`, indexes, `match_contact_ids`, RLS policies for the `authenticated` role, and triggers.

**If it errors:** read the message. Common issues: running twice without a clean project (types/tables already exist). For a **fresh** project, it should succeed once.

### Step A3 — (Optional) Operations tables

If you use **Company / Finance / Support** pages in the CRM:

1. Run `supabase/schema_extensions_ops.sql` in the SQL Editor the same way.

### Step A4 — (Optional) Growth tables

If you use **Pipeline / Tasks / Templates**:

1. Run `supabase/schema_features_growth.sql`.

### Step A5 — (Optional) Migrate old `crm_tasks` FK

Only if you **already** ran an older version of growth SQL where `crm_tasks.contact_id` was NOT NULL + CASCADE:

1. Run `supabase/migration_crm_tasks_contact_nullable.sql`.

### Step A6 — (Optional) Seed demo / replay data

**Warning:** `supabase/seed.sql` **deletes all contacts and interactions** then inserts sample rows. Only run on a throwaway or dev project.

1. Run `supabase/seed.sql` when you want that dataset.

### Step A7 — (Optional) Auth hook (`@sparkjob.org` only)

If you use Supabase **Auth Hooks** to block non-domain signups at the server:

1. Deploy or run whatever your repo documents for the hook (e.g. `supabase/functions/before-user-created` + Dashboard hook URL).
2. Run `supabase/hook_before_user_created_sparkjob.sql` (or the verified variant in your repo) **as documented in that file**.

### Step A8 — **Dev only:** anon policies (local testing without login)

**Do not use in production.** The file `supabase/policies-dev-anon.sql` lets the `anon` key read/write tables for quick local hacks.

- Only run if `VITE_ANON_DEV=true` in `.env` and you understand **anyone with the anon key could see data** if mis-deployed.
- Before any shared or production deployment: **remove** those policies (see Supabase → Authentication / Table editor → policies, or run explicit `DROP POLICY` for each anon policy you added).

---

## Part B — Link the web app to Supabase (environment variables)

### Step B1 — Get API credentials

Supabase Dashboard → **Project Settings** → **API**:

- **Project URL** → `VITE_SUPABASE_URL`
- **anon public** key → `VITE_SUPABASE_ANON_KEY`

### Step B2 — Create `.env` in the CRM repo root

Copy `.env.example` to `.env` and fill in:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

Optional (see `.env.example` for comments):

- `VITE_ALLOWED_EMAIL_DOMAIN` — default behaviour often assumes `sparkjob.org`
- `VITE_GOOGLE_WORKSPACE_HD` — Google OAuth “hosted domain” hint
- `VITE_CURRENCY_CODE=CAD` — display currency
- `VITE_ANON_DEV=true` — **only** with anon SQL policies; never in production

### Step B3 — Install and run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`). If env vars are missing, the app still loads but data calls will fail — check the browser console.

---

## Part C — Link authentication (Supabase Auth + Google)

### Step C1 — Site URL and redirects

Supabase Dashboard → **Authentication** → **URL Configuration**:

1. **Site URL** = the origin you use in the browser, e.g. `http://localhost:5173` for local dev, or `https://crm.yourdomain.com` in production.
2. **Redirect URLs** must include your **auth callback** exactly, e.g.  
   `http://localhost:5173/auth/callback`  
   and your production URL with the same path.

Without this, magic links and OAuth return flows break (“can’t be reached” or redirect errors).

### Step C2 — Google provider

Supabase → **Authentication** → **Providers** → **Google** (on):

1. In [Google Cloud Console](https://console.cloud.google.com/), create **OAuth 2.0 Client ID** (Web application).
2. **Authorized redirect URI** must include Supabase’s callback, **not** only your app:  
   `https://<project-ref>.supabase.co/auth/v1/callback`  
   (exact value shown in Supabase Google provider setup).
3. Paste **Client ID** and **Client Secret** into Supabase Google provider settings.
4. Save.

### Step C3 — Workspace domain enforcement (app side)

The CRM code restricts sign-in to your team email domain (see `src/lib/authPolicy.ts` and `AuthContext.tsx`). Ensure:

- Workspace users you invite use addresses on that domain, **or**
- You change the allowed domain in env/code consistently with how you actually sign in.

---

## Part D — Deploy the CRM (so it’s not “just local”)

You need **two** deployed pieces:

1. **Supabase** (already cloud-hosted by Supabase).
2. **This front end** — e.g. Vercel, Netlify, Cloudflare Pages, or Azure Static Web Apps.

### Step D1 — Build

```bash
npm run build
```

Output is in `dist/`. Point your host at `dist` (or use the host’s Vite/React preset).

### Step D2 — Production env vars

In the hosting dashboard, set the same `VITE_*` variables as in `.env`. **Never** commit real keys to git.

### Step D3 — Update Supabase Auth URLs again

Add your **production** Site URL and `https://your-crm-domain/auth/callback` to Redirect URLs.

---

## Part E — Ongoing use (before you pay for Monday or similar)

| Practice | Why it matters |
|----------|----------------|
| **Supabase backups / plan** | Free tier is fine to start; enable **Point-in-Time Recovery** or regular backups on paid tiers before data is irreplaceable. |
| **Export** | Use the CRM’s CSV/export paths where they exist; periodically prove you can leave the platform. |
| **One Supabase project per environment** | Dev project vs prod project avoids nuking real contacts with `seed.sql`. |

---

## Onboarding employees (current behaviour — read this)

**Today’s security model:** RLS policies on core tables allow **any user in the `authenticated` role`** full read/write on **shared** CRM data (contacts, interactions, etc.), while the **app** only lets people with your **allowed email domain** sign in.

**What that means in plain language:**

- Everyone who can log in is trusted with **the same** pipeline, contacts, and notes — like one shared Notion or one shared spreadsheet tier.
- There is **no per-user row ownership** yet (e.g. “only Alec sees these rows”). Building that is a **product change** (schema + RLS + UI), not a config toggle.

**Before you onboard employee #2:**

1. Decide: **shared CRM** (everyone sees everything) vs **need restricted areas** (finance, cap table, investor notes). If restricted, plan a phase-2 RLS design with your lawyer/accountant’s input.
2. **Remove anon dev policies** from production; confirm `VITE_ANON_DEV` is not set in prod.
3. **Google Workspace:** invite users, enforce 2FA at the org level if you can.
4. **Document** who is allowed to sign in (domain policy) and who owns data retention.

---

## Reality check (honest technical posture)

**What is solid for an incorporated company at early stage**

- Real Postgres, real auth, real TLS to Supabase, domain-gated sign-in, structured CRM data model, export path, clear separation from the consumer app.

**What is not “enterprise CRM” yet**

- No built-in SOC 2 report, no native Gmail/Calendar sync (those are **integrations you add** or buy elsewhere), no Monday-style marketplace.
- Multi-tenant **team segmentation** inside the CRM is not implemented — everyone with a login shares the same tables under current RLS.

**What “fully professional” looks like over time**

- Separate **dev / prod** Supabase projects, backups tested on a schedule, optional **audit log** table for sensitive changes, optional **roles** (`admin` vs `member`) once you outgrow “everyone sees everything,” and legal/compliance advice for student data (in the **other** app) vs founder CRM data (here).

This CRM **can** carry you for a long time if you treat Supabase + this repo as **your** system of record and invest in backups, access hygiene, and phased RLS when the team grows.

---

## Quick reference — file → purpose

| File | When to run |
|------|-------------|
| `schema.sql` | Once per new project (core CRM) |
| `schema_extensions_ops.sql` | If you need Company / Finance / Support tables |
| `schema_features_growth.sql` | If you need Pipeline / Tasks / Templates |
| `migration_crm_tasks_contact_nullable.sql` | Only if you had an older `crm_tasks` definition |
| `policies-dev-anon.sql` | **Local dev only** — remove for production |
| `seed.sql` | **Wipes** contacts/interactions — dev or demo only |
| `.env.example` | Template for `.env` — copy, don’t commit secrets |

If anything in this doc drifts from the repo, **the SQL files and `AuthContext` win** — update this doc when you change behaviour.
