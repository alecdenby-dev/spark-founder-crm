-- Run after hook_before_user_created_sparkjob.sql
-- You should see one row: hook_sparkjob_org_only | jsonb | event jsonb

SELECT
  n.nspname AS schema,
  p.proname AS function_name,
  pg_get_function_result(p.oid) AS returns,
  pg_get_function_identity_arguments(p.oid) AS arguments
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.proname = 'hook_sparkjob_org_only';
