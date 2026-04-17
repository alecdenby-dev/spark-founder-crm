/**
 * Spark Founder CRM is internal: only team mailboxes on this domain may authenticate.
 * Override with VITE_ALLOWED_EMAIL_DOMAIN (value without @), e.g. sparkjob.org
 */
const RAW =
  (import.meta.env.VITE_ALLOWED_EMAIL_DOMAIN as string | undefined)?.trim() ||
  "sparkjob.org";

export const ALLOWED_EMAIL_DOMAIN = RAW.replace(/^@/, "").toLowerCase();

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isAllowedTeamEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const e = normalizeEmail(email);
  const at = e.lastIndexOf("@");
  if (at < 1) return false;
  const domain = e.slice(at + 1);
  return domain === ALLOWED_EMAIL_DOMAIN;
}

export function authCallbackPath(): string {
  return "/auth/callback";
}

export function buildAuthRedirectUrl(): string {
  return `${window.location.origin}${authCallbackPath()}`;
}
