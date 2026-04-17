-- Spark Founder CRM — run in Supabase SQL editor (or supabase db push)
-- Single-user internal app: RLS allows any authenticated user full access.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enums
CREATE TYPE public.contact_type AS ENUM (
  'mentor',
  'investor',
  'school',
  'employer',
  'startup_program',
  'advisor',
  'other'
);

CREATE TYPE public.relationship_strength AS ENUM (
  'cold',
  'warm',
  'active',
  'strong'
);

CREATE TYPE public.contact_status AS ENUM (
  'no_contact',
  'reached_out',
  'replied',
  'meeting_done',
  'follow_up_needed',
  'active_conversation',
  'paused',
  'closed'
);

CREATE TYPE public.strategic_value AS ENUM (
  'low',
  'medium',
  'high',
  'critical'
);

CREATE TYPE public.interaction_type AS ENUM (
  'email',
  'meeting',
  'intro',
  'call',
  'text',
  'follow_up',
  'note'
);

-- Contacts
CREATE TABLE public.contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  organization text,
  role_or_title text,
  contact_type public.contact_type NOT NULL DEFAULT 'other',
  email text,
  phone text,
  linkedin_or_website text,
  notes text,
  relationship_strength public.relationship_strength NOT NULL DEFAULT 'cold',
  current_status public.contact_status NOT NULL DEFAULT 'no_contact',
  last_contact_date date,
  next_follow_up_date date,
  who_introduced_them text,
  strategic_value public.strategic_value NOT NULL DEFAULT 'medium',
  tags text[] NOT NULL DEFAULT '{}',
  is_pinned boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid NOT NULL REFERENCES public.contacts (id) ON DELETE CASCADE,
  interaction_type public.interaction_type NOT NULL DEFAULT 'note',
  occurred_on date NOT NULL DEFAULT (CURRENT_DATE AT TIME ZONE 'UTC')::date,
  summary text NOT NULL DEFAULT '',
  next_step text,
  outcome text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- updated_at trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER contacts_set_updated_at
BEFORE UPDATE ON public.contacts
FOR EACH ROW
EXECUTE PROCEDURE public.set_updated_at();

-- Indexes
CREATE INDEX contacts_next_follow_up_idx ON public.contacts (next_follow_up_date);
CREATE INDEX contacts_last_contact_idx ON public.contacts (last_contact_date DESC NULLS LAST);
CREATE INDEX contacts_type_idx ON public.contacts (contact_type);
CREATE INDEX contacts_status_idx ON public.contacts (current_status);
CREATE INDEX contacts_strategic_idx ON public.contacts (strategic_value);
CREATE INDEX contacts_pinned_idx ON public.contacts (is_pinned) WHERE is_pinned = true;
CREATE INDEX contacts_org_idx ON public.contacts (lower(organization));
CREATE INDEX interactions_contact_occurred_idx ON public.interactions (contact_id, occurred_on DESC);

-- Optional: full-text-ish search helper (simple trigram would need pg_trgm)
CREATE INDEX contacts_name_org_notes_idx ON public.contacts USING gin (
  to_tsvector(
    'english',
    coalesce(full_name, '') || ' ' || coalesce(organization, '') || ' ' || coalesce(notes, '')
  )
);

-- Global search (name / org / notes) without fragile PostgREST `or` string escaping
CREATE OR REPLACE FUNCTION public.match_contact_ids(q text)
RETURNS uuid[]
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  WITH hits AS (
    SELECT c.id
    FROM public.contacts c
    WHERE
      q IS NOT NULL
      AND btrim(q) <> ''
      AND (
        lower(c.full_name) LIKE '%' || lower(q) || '%'
        OR lower(coalesce(c.organization, '')) LIKE '%' || lower(q) || '%'
        OR lower(coalesce(c.notes, '')) LIKE '%' || lower(q) || '%'
      )
  )
  SELECT coalesce(array_agg(id), '{}'::uuid[]) FROM hits;
$$;

GRANT EXECUTE ON FUNCTION public.match_contact_ids(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.match_contact_ids(text) TO anon;

-- RLS
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "contacts_authenticated_all"
  ON public.contacts
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "interactions_authenticated_all"
  ON public.interactions
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- For local dev without auth, you can temporarily add anon policies (remove in production):
-- CREATE POLICY "contacts_anon_dev" ON public.contacts FOR ALL TO anon USING (true) WITH CHECK (true);
-- CREATE POLICY "interactions_anon_dev" ON public.interactions FOR ALL TO anon USING (true) WITH CHECK (true);
