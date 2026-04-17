import type { Session } from "@supabase/supabase-js";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  ALLOWED_EMAIL_DOMAIN,
  buildAuthRedirectUrl,
  isAllowedTeamEmail,
  normalizeEmail,
} from "@/lib/authPolicy";
import { supabase } from "@/lib/supabase";

type AuthCtx = {
  session: Session | null;
  loading: boolean;
  anonDev: boolean;
  allowedEmailDomain: string;
  signInEmail: (email: string) => Promise<{ error?: string }>;
  signInWithGoogle: () => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);

async function enforceTeamEmailOrSignOut(session: Session | null) {
  const email = session?.user?.email;
  if (session && email && !isAllowedTeamEmail(email)) {
    await supabase.auth.signOut();
    return null;
  }
  return session;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const anonDev = import.meta.env.VITE_ANON_DEV === "true";
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(!anonDev);

  useEffect(() => {
    if (anonDev) {
      setLoading(false);
      return;
    }
    let alive = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!alive) return;
      const ok = await enforceTeamEmailOrSignOut(data.session);
      if (!alive) return;
      setSession(ok);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, s) => {
      const ok = await enforceTeamEmailOrSignOut(s);
      setSession(ok);
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, [anonDev]);

  const signInWithGoogle = useCallback(async () => {
    const hd =
      (import.meta.env.VITE_GOOGLE_WORKSPACE_HD as string | undefined)?.trim() ||
      ALLOWED_EMAIL_DOMAIN;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: buildAuthRedirectUrl(),
        queryParams: { hd },
        scopes: "openid email profile",
      },
    });
    if (error) return { error: error.message };
    return {};
  }, []);

  const signInEmail = useCallback(async (email: string) => {
    const normalized = normalizeEmail(email);
    if (!isAllowedTeamEmail(normalized)) {
      return {
        error: `Only @${ALLOWED_EMAIL_DOMAIN} addresses can sign in.`,
      };
    }
    const redirectTo = buildAuthRedirectUrl();
    const { error } = await supabase.auth.signInWithOtp({
      email: normalized,
      options: {
        emailRedirectTo: redirectTo,
        shouldCreateUser: true,
      },
    });
    if (error) return { error: error.message };
    return {};
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const value = useMemo(
    () => ({
      session,
      loading,
      anonDev,
      allowedEmailDomain: ALLOWED_EMAIL_DOMAIN,
      signInEmail,
      signInWithGoogle,
      signOut,
    }),
    [session, loading, anonDev, signInEmail, signInWithGoogle, signOut]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used within AuthProvider");
  return v;
}

export function useIsAuthed(): boolean {
  const { anonDev, session } = useAuth();
  return anonDev || !!session;
}
