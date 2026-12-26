import { createContext, useContext } from "react";
import type { SessionUser } from "@/lib/session";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthContextValue {
  user: SessionUser | null;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  /** Update the cached user after a profile edit. */
  updateUser: (patch: Partial<SessionUser>) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
