/**
 * Auth state for the whole app.
 *
 * Demo mode (no VITE_API_URL): the mock API accepts any email/password.
 * Real backend: POST /auth/login must return `{ token, user }` (see src/lib/session.ts).
 * The token is stored in localStorage and sent as `Authorization: Bearer <token>`.
 * Any 401 response logs the user out automatically.
 *
 * Using httpOnly cookies instead? Return only `{ user }` from login, set
 * `credentials: "include"` in src/lib/api.ts, and store a placeholder token.
 */
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "@/lib/api";
import {
  clearSession,
  loadSession,
  saveSession,
  UNAUTHORIZED_EVENT,
  type Session,
  type SessionUser,
} from "@/lib/session";
import { AuthContext, type LoginCredentials } from "./auth-context";

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(loadSession);

  const logout = useCallback(() => {
    clearSession();
    setSession(null);
    queryClient.clear();
  }, [queryClient]);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const next = await api.post<Session>("/auth/login", credentials);
    saveSession(next);
    setSession(next);
  }, []);

  const updateUser = useCallback((patch: Partial<SessionUser>) => {
    setSession((prev) => {
      if (!prev) return prev;
      const next = { ...prev, user: { ...prev.user, ...patch } };
      saveSession(next);
      return next;
    });
  }, []);

  // Expired / revoked token anywhere in the app -> back to the login page.
  useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, logout);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, logout);
  }, [logout]);

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      isAuthenticated: Boolean(session),
      login,
      logout,
      updateUser,
    }),
    [session, login, logout, updateUser],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
