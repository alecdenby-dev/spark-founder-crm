-- =============================================================================
-- Before User Created — @sparkjob.org only (matches Supabase doc style)
-- =============================================================================
--
-- STEP 1 — Run this entire file in Supabase: SQL Editor → New query → Run.
--         You must see "Success. No rows returned" (or similar). If you see
--         an error, the function was NOT created — fix that before the Dashboard.
--
-- STEP 2 — Confirm the function exists: run supabase/verify_auth_hook_function.sql
--
-- STEP 3 — Dashboard → Authentication → Hooks → "Before User Created"
--         → Enable the hook → Hook type: Postgres
--         → Postgres schema: public
--         → Postgres function: hook_sparkjob_org_only   (short name; scroll list)
--
-- If the function dropdown is still empty:
--   • Wrong project (URL in browser must match this DB).
--   • Hook not enabled / save the hook panel first, then reopen the dropdown.
--   • Studio bug: type the first letters or use mouse wheel inside dropdown.
--   • Use HTTPS hook instead: see supabase/functions/before-user-created/index.ts
--
-- Drop older name from earlier CRM revision (safe if it never existed):
DROP FUNCTION IF EXISTS public.hook_spark_founder_crm_email_only(jsonb);

-- Same logic, name aligned with Supabase examples (hook_*)
CREATE OR REPLACE FUNCTION public.hook_sparkjob_org_only(event jsonb)
RETURNS jsonb
LANGUAGE plpgsql
AS $$
DECLARE
  email text;
  dom text;
BEGIN
  email := lower(trim(coalesce(event->'user'->>'email', '')));
  IF email = '' THEN
    RETURN jsonb_build_object(
      'error',
      jsonb_build_object(
        'message',
        'Email is required.',
        'http_code',
        403
      )
    );
  END IF;

  dom := split_part(email, '@', 2);
  IF dom <> 'sparkjob.org' THEN
    RETURN jsonb_build_object(
      'error',
      jsonb_build_object(
        'message',
        'Only @sparkjob.org addresses can access Spark Founder CRM.',
        'http_code',
        403
      )
    );
  END IF;

  RETURN '{}'::jsonb;
END;
$$;

-- Permissions (same pattern as Supabase docs)
GRANT EXECUTE ON FUNCTION public.hook_sparkjob_org_only(jsonb) TO supabase_auth_admin;

REVOKE EXECUTE ON FUNCTION public.hook_sparkjob_org_only(jsonb) FROM authenticated, anon, public;
