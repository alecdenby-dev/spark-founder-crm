-- OPTIONAL: single-founder local dev without Supabase Auth.
-- Run only in a private dev project. Remove policies before any shared deployment.

ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "contacts_anon_dev" ON public.contacts;
DROP POLICY IF EXISTS "interactions_anon_dev" ON public.interactions;

CREATE POLICY "contacts_anon_dev"
  ON public.contacts FOR ALL TO anon USING (true) WITH CHECK (true);

CREATE POLICY "interactions_anon_dev"
  ON public.interactions FOR ALL TO anon USING (true) WITH CHECK (true);

-- Operations tables — run supabase/schema_extensions_ops.sql first (same dev-only warning)
ALTER TABLE public.company_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shareholders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_spends ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "company_profile_anon_dev" ON public.company_profile;
DROP POLICY IF EXISTS "shareholders_anon_dev" ON public.shareholders;
DROP POLICY IF EXISTS "budget_categories_anon_dev" ON public.budget_categories;
DROP POLICY IF EXISTS "budget_allocations_anon_dev" ON public.budget_allocations;
DROP POLICY IF EXISTS "budget_spends_anon_dev" ON public.budget_spends;
DROP POLICY IF EXISTS "support_tickets_anon_dev" ON public.support_tickets;

CREATE POLICY "company_profile_anon_dev"
  ON public.company_profile FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "shareholders_anon_dev"
  ON public.shareholders FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "budget_categories_anon_dev"
  ON public.budget_categories FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "budget_allocations_anon_dev"
  ON public.budget_allocations FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "budget_spends_anon_dev"
  ON public.budget_spends FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "support_tickets_anon_dev"
  ON public.support_tickets FOR ALL TO anon USING (true) WITH CHECK (true);

-- Growth layer — run supabase/schema_features_growth.sql first
ALTER TABLE public.crm_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_templates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "crm_tasks_anon_dev" ON public.crm_tasks;
DROP POLICY IF EXISTS "deals_anon_dev" ON public.deals;
DROP POLICY IF EXISTS "email_templates_anon_dev" ON public.email_templates;

CREATE POLICY "crm_tasks_anon_dev"
  ON public.crm_tasks FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "deals_anon_dev"
  ON public.deals FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "email_templates_anon_dev"
  ON public.email_templates FOR ALL TO anon USING (true) WITH CHECK (true);
