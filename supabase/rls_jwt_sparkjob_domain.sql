-- Optional: tighten RLS so only @sparkjob.org JWTs can read/write CRM tables.
-- Run after schema.sql. Requires email claim on access token (normal for email magic link).
-- If queries fail with “permission denied”, confirm auth.jwt() ->> 'email' is populated for your session.

CREATE OR REPLACE FUNCTION public.jwt_email_domain()
RETURNS text
LANGUAGE sql
STABLE
AS $$
  SELECT lower(
    split_part(coalesce(auth.jwt() ->> 'email', ''), '@', 2)
  );
$$;

REVOKE ALL ON FUNCTION public.jwt_email_domain() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.jwt_email_domain() TO authenticated;

DROP POLICY IF EXISTS "contacts_authenticated_all" ON public.contacts;
DROP POLICY IF EXISTS "contacts_team_domain_only" ON public.contacts;

CREATE POLICY "contacts_team_domain_only"
  ON public.contacts
  FOR ALL
  TO authenticated
  USING (public.jwt_email_domain() = 'sparkjob.org')
  WITH CHECK (public.jwt_email_domain() = 'sparkjob.org');

DROP POLICY IF EXISTS "interactions_authenticated_all" ON public.interactions;
DROP POLICY IF EXISTS "interactions_team_domain_only" ON public.interactions;

CREATE POLICY "interactions_team_domain_only"
  ON public.interactions
  FOR ALL
  TO authenticated
  USING (public.jwt_email_domain() = 'sparkjob.org')
  WITH CHECK (public.jwt_email_domain() = 'sparkjob.org');
