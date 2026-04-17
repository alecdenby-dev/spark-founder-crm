-- Growth layer: tasks, deals pipeline, email templates (run after schema.sql + schema_extensions_ops.sql optional)
-- Uses public.set_updated_at from core schema.sql

CREATE TYPE public.deal_stage AS ENUM (
  'lead',
  'qualified',
  'proposal',
  'negotiation',
  'won',
  'lost'
);

CREATE TABLE public.crm_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid REFERENCES public.contacts (id) ON DELETE SET NULL,
  title text NOT NULL,
  due_date date,
  is_done boolean NOT NULL DEFAULT false,
  source text NOT NULL DEFAULT 'manual',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX crm_tasks_contact_idx ON public.crm_tasks (contact_id);
CREATE INDEX crm_tasks_due_idx ON public.crm_tasks (due_date);
CREATE INDEX crm_tasks_open_idx ON public.crm_tasks (is_done) WHERE is_done = false;

CREATE TABLE public.deals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid REFERENCES public.contacts (id) ON DELETE SET NULL,
  title text NOT NULL,
  stage public.deal_stage NOT NULL DEFAULT 'lead',
  value_cents bigint NOT NULL DEFAULT 0,
  probability int CHECK (probability >= 0 AND probability <= 100),
  expected_close date,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX deals_stage_idx ON public.deals (stage);
CREATE INDEX deals_contact_idx ON public.deals (contact_id);

CREATE TRIGGER deals_set_updated_at
BEFORE UPDATE ON public.deals
FOR EACH ROW
EXECUTE PROCEDURE public.set_updated_at();

CREATE TABLE public.email_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  subject text NOT NULL,
  body text NOT NULL,
  use_case text,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.email_templates (name, subject, body, use_case, sort_order)
SELECT 'School pilot — warm follow-up', 'Spark pilot — quick next step',
  E'Hi {{first_name}},\n\nThanks again for the conversation about Spark — we''re building the first student-first, mobile-native job discovery flow with a simple apply experience.\n\nIf you''re open to a 20-minute working session, I can walk through exactly how we''d pilot with your career centre.\n\nBest,\n{{your_name}}'::text,
  'school', 1
WHERE NOT EXISTS (
  SELECT 1 FROM public.email_templates WHERE name = 'School pilot — warm follow-up'
);

INSERT INTO public.email_templates (name, subject, body, use_case, sort_order)
SELECT 'Investor / mentor — traction snapshot', 'Spark — traction + what''s next',
  E'Hi {{first_name}},\n\nQuick update on Spark: we''re focused on student outcomes (one-tap apply, mobile-first) and early employer + school traction in Ontario.\n\nHappy to share a one-pager + metrics if useful.\n\nBest,\n{{your_name}}'::text,
  'investor', 2
WHERE NOT EXISTS (
  SELECT 1 FROM public.email_templates WHERE name = 'Investor / mentor — traction snapshot'
);

INSERT INTO public.email_templates (name, subject, body, use_case, sort_order)
SELECT 'Employer — partnership intro', 'Spark × {{org}} — hiring visibility for students',
  E'Hi {{first_name}},\n\nSpark helps students discover roles that fit how they actually search (on their phones) — with a lightweight apply flow for employers.\n\nWould a short intro call next week work?\n\nBest,\n{{your_name}}'::text,
  'employer', 3
WHERE NOT EXISTS (
  SELECT 1 FROM public.email_templates WHERE name = 'Employer — partnership intro'
);

ALTER TABLE public.crm_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "crm_tasks_auth_all"
  ON public.crm_tasks FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "deals_auth_all"
  ON public.deals FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "email_templates_auth_all"
  ON public.email_templates FOR ALL TO authenticated USING (true) WITH CHECK (true);
