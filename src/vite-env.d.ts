/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
  readonly VITE_ANON_DEV?: string;
  /** Email domain without @ (default sparkjob.org) */
  readonly VITE_ALLOWED_EMAIL_DOMAIN?: string;
  /** Google Workspace primary domain for OAuth hint (default sparkjob.org) */
  readonly VITE_GOOGLE_WORKSPACE_HD?: string;
  /** ISO 4217 code for CRM money display (default CAD). */
  readonly VITE_CURRENCY_CODE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
