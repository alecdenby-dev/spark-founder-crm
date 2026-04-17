-- One-time migration: older growth installs used NOT NULL + ON DELETE CASCADE on crm_tasks.contact_id.
-- Run in Supabase SQL Editor (or psql) after public.crm_tasks exists.
-- Safe to re-run: drops the FK on contact_id if present, then recreates with SET NULL and nullable column.
--
-- New projects should use supabase/schema_features_growth.sql only; this file is for existing databases.

DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT tc.constraint_name
    FROM information_schema.table_constraints AS tc
    JOIN information_schema.key_column_usage AS kcu
      ON tc.constraint_catalog = kcu.constraint_catalog
      AND tc.constraint_schema = kcu.constraint_schema
      AND tc.constraint_name = kcu.constraint_name
    WHERE tc.table_schema = 'public'
      AND tc.table_name = 'crm_tasks'
      AND tc.constraint_type = 'FOREIGN KEY'
      AND kcu.column_name = 'contact_id'
  LOOP
    EXECUTE format('ALTER TABLE public.crm_tasks DROP CONSTRAINT %I', r.constraint_name);
  END LOOP;
END $$;

ALTER TABLE public.crm_tasks
  ALTER COLUMN contact_id DROP NOT NULL;

ALTER TABLE public.crm_tasks
  ADD CONSTRAINT crm_tasks_contact_id_fkey
  FOREIGN KEY (contact_id) REFERENCES public.contacts (id) ON DELETE SET NULL;
