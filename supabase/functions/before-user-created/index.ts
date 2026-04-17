/**
 * HTTPS fallback for "Before User Created" if the Studio Postgres dropdown
 * does not list your function (or you prefer Edge over DB).
 *
 * Setup:
 * 1) supabase functions deploy before-user-created --no-verify-jwt
 * 2) Dashboard → Authentication → Hooks → Before user created → HTTPS
 *    → URL: https://<project-ref>.supabase.co/functions/v1/before-user-created
 * 3) Dashboard → same Hooks page → generate hook secret → Project Settings →
 *    Edge Functions → Secrets: BEFORE_USER_CREATED_HOOK_SECRET=v1,whsec_...
 *    (exact format Supabase shows when you create the hook)
 * 4) supabase secrets set BEFORE_USER_CREATED_HOOK_SECRET="v1,whsec_..."
 *
 * Docs: https://supabase.com/docs/guides/auth/auth-hooks/before-user-created-hook
 */

import { Webhook } from "https://esm.sh/standardwebhooks@1.0.0";

const ALLOWED = "sparkjob.org";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers":
          "authorization, x-client-info, apikey, content-type, webhook-id, webhook-timestamp, webhook-signature",
      },
    });
  }

  const rawSecret = Deno.env.get("BEFORE_USER_CREATED_HOOK_SECRET");
  if (!rawSecret) {
    return new Response(
      JSON.stringify({
        error: {
          message: "Server misconfigured: missing BEFORE_USER_CREATED_HOOK_SECRET",
          http_code: 500,
        },
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  const secret = rawSecret.replace(/^v1,whsec_/, "");
  const payload = await req.text();
  const headers = Object.fromEntries(req.headers);
  const wh = new Webhook(secret);

  try {
    const body = wh.verify(payload, headers) as {
      user?: { email?: string };
    };
    const email = (body.user?.email ?? "").trim().toLowerCase();
    const at = email.lastIndexOf("@");
    const dom = at >= 0 ? email.slice(at + 1) : "";

    if (!email || dom !== ALLOWED) {
      return new Response(
        JSON.stringify({
          error: {
            message: `Only @${ALLOWED} addresses can access Spark Founder CRM.`,
            http_code: 403,
          },
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    return new Response("{}", {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return new Response(
      JSON.stringify({
        error: { message: "Invalid webhook signature or payload", http_code: 400 },
      }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }
});
