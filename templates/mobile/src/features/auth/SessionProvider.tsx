import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import { api, setAuthToken, setUnauthorizedHandler } from '@/lib/api';
import { sessionSchema, type Session, type SignInInput } from '@/lib/schemas';
import { storage } from '@/lib/storage';

const SESSION_KEY = 'session';

type SessionContextValue = {
  session: Session | null;
  /** True while the stored session is being restored on app start. */
  isLoading: boolean;
  signIn: (input: SignInInput) => Promise<void>;
  signOut: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function useSession() {
  const ctx = use(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside <SessionProvider>');
  return ctx;
}

export function SessionProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const apply = useCallback((next: Session | null) => {
    setAuthToken(next?.token ?? null);
    setSession(next);
  }, []);

  // Restore a persisted session on launch.
  useEffect(() => {
    let cancelled = false;
    storage
      .get(SESSION_KEY)
      .then((raw) => {
        if (cancelled || !raw) return;
        const parsed = sessionSchema.safeParse(JSON.parse(raw));
        if (parsed.success) apply(parsed.data);
      })
      .catch(() => undefined)
      .finally(() => !cancelled && setIsLoading(false));
    return () => {
      cancelled = true;
    };
  }, [apply]);

  const signOut = useCallback(async () => {
    apply(null);
    queryClient.clear();
    await storage.remove(SESSION_KEY);
  }, [apply, queryClient]);

  // Any 401 from the real API signs the user out.
  useEffect(() => {
    setUnauthorizedHandler(() => void signOut());
    return () => setUnauthorizedHandler(null);
  }, [signOut]);

  const signIn = useCallback(
    async (input: SignInInput) => {
      const next = await api.auth.signIn(input);
      await storage.set(SESSION_KEY, JSON.stringify(next));
      apply(next);
    },
    [apply],
  );

  const value = useMemo(
    () => ({ session, isLoading, signIn, signOut }),
    [session, isLoading, signIn, signOut],
  );

  return <SessionContext value={value}>{children}</SessionContext>;
}
