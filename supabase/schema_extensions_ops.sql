-- Spark Founder CRM — Operations extensions
-- Requires: public.set_updated_at() from schema.sql (run schema.sql first).
-- Company profile, shareholders, budgeting (categories / allocations / spend), support tickets.

CREATE TYPE public.support_ticket_status AS ENUM (
  'open',
  'pending',
  'resolved',
  'archived'
);

CREATE TYPE public.support_priority AS ENUM (
  'low',
  'medium',
  'high',
  'urgent'
);

-- Singleton company operating profile
CREATE TABLE public.company_profile (
  id smallint PRIMARY KEY DEFAULT 1,
  CONSTRAINT company_profile_one_row CHECK (id = 1),
  legal_name text,
  brand_name text NOT NULL DEFAULT 'Spark',
  jurisdiction text,
  fiscal_year_end text,
  company_breakdown text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.company_profile (id, brand_name, company_breakdown)
VALUES (
  1,
  'Spark',
  'Student-first job discovery. Use this section for entity narrative, segments, and how you operate.'
)
ON CONFLICT (id) DO NOTHING;

CREATE TRIGGER company_profile_set_updated_at
BEFORE UPDATE ON public.company_profile
FOR EACH ROW
EXECUTE PROCEDURE public.set_updated_at();

CREATE TABLE public.shareholders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text,
  share_class text,
  shares numeric(20, 6),
  ownership_pct numeric(8, 4),
  amount_invested_cents bigint,
  investment_date date,
  notes text,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER shareholders_set_updated_at
BEFORE UPDATE ON public.shareholders
FOR EACH ROW
EXECUTE PROCEDURE public.set_updated_at();

CREATE TABLE public.budget_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  annual_plan_cents bigint NOT NULL DEFAULT 0,
  sort_order int NOT NULL DEFAULT 0,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.budget_allocations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.budget_categories (id) ON DELETE CASCADE,
  name text NOT NULL,
  allocated_cents bigint NOT NULL DEFAULT 0,
  sort_order int NOT NULL DEFAULT 0,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX budget_allocations_category_idx ON public.budget_allocations (category_id);

CREATE TABLE public.budget_spends (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.budget_categories (id) ON DELETE CASCADE,
  allocation_id uuid REFERENCES public.budget_allocations (id) ON DELETE SET NULL,
  spent_on date NOT NULL DEFAULT (CURRENT_DATE),
  amount_cents bigint NOT NULL,
  memo text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX budget_spends_category_idx ON public.budget_spends (category_id);
CREATE INDEX budget_spends_spent_on_idx ON public.budget_spends (spent_on DESC);

CREATE TABLE public.support_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid REFERENCES public.contacts (id) ON DELETE SET NULL,
  subject text NOT NULL,
  status public.support_ticket_status NOT NULL DEFAULT 'open',
  priority public.support_priority NOT NULL DEFAULT 'medium',
  channel text NOT NULL DEFAULT 'inbound',
  details text,
  resolution_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX support_tickets_status_idx ON public.support_tickets (status);
CREATE INDEX support_tickets_contact_idx ON public.support_tickets (contact_id);

CREATE TRIGGER support_tickets_set_updated_at
BEFORE UPDATE ON public.support_tickets
FOR EACH ROW
EXECUTE PROCEDURE public.set_updated_at();

-- RLS (same model as core CRM: authenticated = full access)
ALTER TABLE public.company_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shareholders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_spends ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "company_profile_auth_all"
  ON public.company_profile FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "shareholders_auth_all"
  ON public.shareholders FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "budget_categories_auth_all"
  ON public.budget_categories FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "budget_allocations_auth_all"
  ON public.budget_allocations FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "budget_spends_auth_all"
  ON public.budget_spends FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "support_tickets_auth_all"
  ON public.support_tickets FOR ALL TO authenticated USING (true) WITH CHECK (true);
