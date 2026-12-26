import { storageKeys } from "@/config/site";

/** Shape of what we persist after login. Adjust to whatever your backend returns. */
export interface Session {
  token: string;
  user: SessionUser;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export const UNAUTHORIZED_EVENT = "app:unauthorized";

export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(storageKeys.auth);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Session>;
    return parsed.token && parsed.user ? (parsed as Session) : null;
  } catch {
    return null;
  }
}

export function saveSession(session: Session): void {
  localStorage.setItem(storageKeys.auth, JSON.stringify(session));
}

export function clearSession(): void {
  localStorage.removeItem(storageKeys.auth);
}
