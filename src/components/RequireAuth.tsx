import { Navigate, Outlet } from "react-router-dom";
import { useAuth, useIsAuthed } from "@/context/AuthContext";

export function RequireAuth() {
  const authed = useIsAuthed();
  const { loading, anonDev } = useAuth();

  if (!anonDev && loading) {
    return (
      <div className="flex min-h-full flex-col items-center justify-center gap-3 px-4 py-16">
        <div
          className="h-9 w-9 animate-spin rounded-full border-2 border-neutral-200 border-t-spark-600"
          aria-hidden
        />
        <p className="text-sm text-neutral-600">Loading workspace…</p>
      </div>
    );
  }

  if (!authed) return <Navigate to="/login" replace />;
  return <Outlet />;
}
