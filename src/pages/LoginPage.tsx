import { useEffect, useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { useAuth, useIsAuthed } from "@/context/AuthContext";

export function LoginPage() {
  const authed = useIsAuthed();
  const { signInEmail, signInWithGoogle, anonDev, allowedEmailDomain } = useAuth();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [googlePending, setGooglePending] = useState(false);

  useEffect(() => {
    const q =
      searchParams.get("error") ||
      searchParams.get("error_description") ||
      searchParams.get("message");
    if (!q) return;
    try {
      setErr(decodeURIComponent(q));
    } catch {
      setErr(q);
    }
  }, [searchParams]);

  if (authed) return <Navigate to="/" replace />;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    setPending(true);
    const res = await signInEmail(email.trim());
    setPending(false);
    if (res.error) setErr(res.error);
    else {
      setMsg(
        `If ${email.trim()} is a valid @${allowedEmailDomain} mailbox, you will receive a sign-in link shortly.`
      );
    }
  }

  async function google() {
    setErr(null);
    setMsg(null);
    setGooglePending(true);
    const res = await signInWithGoogle();
    setGooglePending(false);
    if (res.error) setErr(res.error);
  }

  return (
    <div className="flex min-h-full items-center justify-center bg-[#f4f5f7] px-4 py-12">
      <div className="w-full max-w-[420px] rounded-lg border border-neutral-200/90 bg-white p-8 shadow-md">
        <div className="mb-8 text-center">
          <div className="text-[10px] font-bold uppercase tracking-[0.25em] text-spark-700">
            Spark
          </div>
          <h1 className="mt-1 text-xl font-semibold tracking-tight text-neutral-900">
            Founder CRM
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">
            Sign in with <span className="font-medium text-neutral-800">Google Workspace</span>{" "}
            or a magic link. Only{" "}
            <span className="font-medium text-neutral-800">@{allowedEmailDomain}</span> accounts
            are allowed.
          </p>
        </div>

        {err ? (
          <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
            {err}
          </div>
        ) : null}
        {msg ? (
          <div className="mb-4 rounded-md border border-spark-200 bg-spark-50 px-3 py-2 text-sm text-spark-900">
            {msg}
          </div>
        ) : null}

        {!anonDev ? (
          <>
            <Button
              type="button"
              className="mb-6 w-full border border-neutral-200 bg-white py-2.5 text-neutral-900 shadow-sm hover:bg-neutral-50"
              disabled={googlePending}
              onClick={() => void google()}
            >
              {googlePending ? "Redirecting…" : "Continue with Google"}
            </Button>
            <div className="relative mb-6 text-center text-xs font-medium uppercase tracking-wide text-neutral-400">
              <span className="relative z-10 bg-white px-2">or email link</span>
              <div className="absolute inset-x-0 top-1/2 z-0 h-px bg-neutral-200" aria-hidden />
            </div>
          </>
        ) : null}

        <form className="space-y-4" onSubmit={submit}>
          <Input
            label={`Work email (@${allowedEmailDomain})`}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={`you@${allowedEmailDomain}`}
            required
            autoComplete="email"
          />
          <Button type="submit" className="w-full py-2.5" disabled={pending}>
            {pending ? "Sending…" : "Email magic link"}
          </Button>
        </form>

        {anonDev ? (
          <p className="mt-6 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            Dev mode: set <code className="rounded bg-white px-1">VITE_ANON_DEV=true</code> and
            anon RLS to skip sign-in.
          </p>
        ) : (
          <p className="mt-6 text-center text-[11px] leading-relaxed text-neutral-500">
            Magic link must open{" "}
            <code className="rounded bg-neutral-100 px-1 py-0.5 text-neutral-800">
              {typeof window !== "undefined"
                ? `${window.location.origin}/auth/callback`
                : "/auth/callback"}
            </code>
            — add that URL under Supabase → Authentication → URL Configuration → Redirect URLs,
            and set Site URL to this app&apos;s origin.
          </p>
        )}
      </div>
    </div>
  );
}
