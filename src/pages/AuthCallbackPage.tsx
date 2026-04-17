import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ALLOWED_EMAIL_DOMAIN, isAllowedTeamEmail } from "@/lib/authPolicy";
import { supabase } from "@/lib/supabase";

/**
 * Magic links must land here (and this URL must be in Supabase Auth → URL Configuration
 * → Redirect URLs). PKCE exchanges ?code=… on this page; fragment tokens are handled via
 * detectSessionInUrl on the Supabase client.
 */
export function AuthCallbackPage() {
  const navigate = useNavigate();
  const [message, setMessage] = useState("Completing sign-in…");

  useEffect(() => {
    let cancelled = false;

    async function complete() {
      const url = new URL(window.location.href);
      const hashParams = new URLSearchParams(url.hash.replace(/^#/, ""));
      const hashErr =
        hashParams.get("error_description") || hashParams.get("error");
      if (hashErr) {
        if (!cancelled) {
          navigate(`/login?error=${encodeURIComponent(hashErr)}`, {
            replace: true,
          });
        }
        return;
      }

      const code = url.searchParams.get("code");

      if (!code && url.hash.includes("access_token")) {
        await new Promise((r) => setTimeout(r, 50));
      }

      if (code) {
        const storageKey = `spark_pkce_${code}`;
        if (!sessionStorage.getItem(storageKey)) {
          const { error } = await supabase.auth.exchangeCodeForSession(
            window.location.href
          );
          if (error) {
            if (!cancelled) {
              setMessage("Sign-in failed");
              navigate(
                `/login?error=${encodeURIComponent(error.message)}`,
                { replace: true }
              );
            }
            return;
          }
          sessionStorage.setItem(storageKey, "1");
        }
        try {
          window.history.replaceState({}, document.title, url.pathname);
        } catch {
          /* ignore */
        }
      }

      const {
        data: { session },
        error: sessionErr,
      } = await supabase.auth.getSession();

      if (cancelled) return;

      if (sessionErr) {
        navigate(
          `/login?error=${encodeURIComponent(sessionErr.message)}`,
          { replace: true }
        );
        return;
      }

      if (session?.user?.email && !isAllowedTeamEmail(session.user.email)) {
        await supabase.auth.signOut();
        navigate(
          `/login?error=${encodeURIComponent(
            `Only @${ALLOWED_EMAIL_DOMAIN} team email can access this app.`
          )}`,
          { replace: true }
        );
        return;
      }

      if (session) {
        navigate("/", { replace: true });
        return;
      }

      navigate(
        `/login?error=${encodeURIComponent(
          "Sign-in link expired or was already used. Request a new link from the login page."
        )}`,
        { replace: true }
      );
    }

    void complete();
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-3 px-4 py-16">
      <div
        className="h-9 w-9 animate-spin rounded-full border-2 border-neutral-200 border-t-spark-600"
        aria-hidden
      />
      <p className="text-sm text-neutral-600">{message}</p>
    </div>
  );
}
