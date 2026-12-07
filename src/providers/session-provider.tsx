import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AppState } from "react-native";

import { bindHttpSession, HttpError } from "@/services/http";
import { getCurrentRole } from "@/services/session/current-user";
import { lastFigures } from "@/services/storage/last-figures";
import { secureSession } from "@/services/storage/secure-session";
import { useIsOnline } from "@/shared/hooks";

type Session = { token: string };

type SessionStatus =
  | "restoring"
  | "signed-out"
  | "authenticated"
  | "offline"
  | "unavailable"
  | "sign-out-failed";

type SessionContextValue = {
  status: SessionStatus;
  sessionExpired: boolean;
  signIn: (token: string) => Promise<void>;
  signOut: (revoke: () => Promise<void>) => Promise<void>;
  retry: () => void;
};

const SessionContext = createContext<SessionContextValue | null>(null);

function clearFiguresInBackground() {
  void lastFigures.clear().catch(() => {});
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const online = useIsOnline();
  const [status, setStatus] = useState<SessionStatus>("restoring");
  const [sessionExpired, setSessionExpired] = useState(false);
  const candidate = useRef<Session | null>(null);
  const confirmed = useRef<Session | null>(null);
  const validating = useRef<Session | null>(null);
  const retryAfterReconnect = useRef<Session | null>(null);
  const unbind = useRef<(() => void) | undefined>(undefined);
  // A sign-out that has not finished, and whether its erase removed the token.
  const leaving = useRef<{ session: Session; erased: Promise<boolean> } | null>(
    null,
  );
  const storageOperation = useRef<Promise<void>>(Promise.resolve());
  const connection = useRef(online);
  const lastKnownOffline = useRef(online === false);
  const mounted = useRef(false);

  const updateStorage = useCallback((operation: () => Promise<void>) => {
    const next = storageOperation.current.then(operation);
    storageOperation.current = next.catch(() => {});
    return next;
  }, []);

  const close = useCallback((expired = false) => {
    candidate.current = null;
    confirmed.current = null;
    leaving.current = null;
    unbind.current?.();
    unbind.current = undefined;
    setSessionExpired(expired);
    setStatus("signed-out");
  }, []);

  const invalidate = useCallback(
    (session: Session, expired = false) => {
      if (candidate.current !== session) return;

      clearFiguresInBackground();

      const pending = leaving.current;
      if (pending?.session === session) {
        // Sign-in must not show while the token may still be stored. Signing
        // out never shows the expired-session notice, even on a 401.
        void pending.erased.then((removed) => {
          if (removed && candidate.current === session) close();
        });
        return;
      }

      close(expired);
      // In-memory access closes immediately. If native deletion fails, a later
      // startup still needs to validate the saved token with the API.
      void updateStorage(secureSession.clear).catch(() => {});
    },
    [close, updateStorage],
  );

  const authenticate = useCallback(
    (session: Session) => {
      if (confirmed.current === session) return;
      lastFigures.reopen();
      confirmed.current = session;
      unbind.current?.();
      unbind.current = bindHttpSession(session.token, () =>
        invalidate(session, true),
      );
      setStatus("authenticated");
    },
    [invalidate],
  );

  const validate = useCallback(
    async function validateCandidate(
      session: Session,
      fromReconnect = false,
    ): Promise<void> {
      if (validating.current === session) {
        if (fromReconnect) retryAfterReconnect.current = session;
        return;
      }
      validating.current = session;

      try {
        const role = await getCurrentRole(session.token);
        if (candidate.current !== session) return;

        if (role === "MANAGER") authenticate(session);
        else invalidate(session);
      } catch (error) {
        if (candidate.current !== session) return;

        if (error instanceof HttpError && error.status === 401) {
          invalidate(session, true);
        } else if (confirmed.current !== session) {
          setStatus(connection.current === false ? "offline" : "unavailable");
        }
      } finally {
        if (validating.current === session) validating.current = null;
        if (retryAfterReconnect.current === session) {
          retryAfterReconnect.current = null;
          if (
            candidate.current === session &&
            confirmed.current !== session &&
            connection.current === true
          ) {
            void validateCandidate(session);
          }
        }
      }
    },
    [authenticate, invalidate],
  );

  useEffect(() => {
    const wasOffline = lastKnownOffline.current;
    // NetInfo can report an unknown state between losing and regaining service.
    if (online !== null) lastKnownOffline.current = online === false;
    connection.current = online;
    const session = candidate.current;
    if (!session) return;

    if (online === false && confirmed.current !== session) {
      setStatus("offline");
    } else if (wasOffline && online === true && confirmed.current !== session) {
      setStatus("restoring");
      void validate(session, true);
    }
  }, [online, validate]);

  useEffect(() => {
    mounted.current = true;
    let cancelled = false;

    async function restore() {
      const token = await secureSession.read().catch(() => null);
      if (cancelled) return;

      if (!token) {
        clearFiguresInBackground();
        setStatus("signed-out");
        return;
      }

      const session = { token };
      candidate.current = session;
      if (connection.current === false) setStatus("offline");
      else void validate(session);
    }

    void restore();
    return () => {
      cancelled = true;
      mounted.current = false;
      candidate.current = null;
      confirmed.current = null;
      leaving.current = null;
      unbind.current?.();
      unbind.current = undefined;
    };
  }, [validate]);

  useEffect(() => {
    let previous = AppState.currentState;
    const subscription = AppState.addEventListener("change", (next) => {
      const enteringForeground = previous !== "active" && next === "active";
      previous = next;

      if (
        enteringForeground &&
        candidate.current &&
        connection.current !== false
      ) {
        void validate(candidate.current);
      }
    });
    return () => subscription.remove();
  }, [validate]);

  const signIn = useCallback(
    async (token: string) => {
      const session = { token };

      await updateStorage(async () => {
        await lastFigures.clear();
        try {
          await secureSession.write(token);
        } catch (error) {
          await secureSession.clear().catch(() => {});
          throw error;
        }
      });

      if (!mounted.current) return;
      candidate.current = session;
      setSessionExpired(false);
      authenticate(session);
    },
    [authenticate, updateStorage],
  );

  const signOut = useCallback(
    async (revoke: () => Promise<void>) => {
      const session = candidate.current;
      if (!session || confirmed.current !== session) return;

      clearFiguresInBackground();
      // Erased at the tap: closing the app during the wait leaves no token behind.
      const erased = updateStorage(async () => {
        try {
          await secureSession.clear();
        } catch {
          await secureSession.write("");
        }
      }).then(
        () => true,
        () => false,
      );
      leaving.current = { session, erased };
      // Started while the session is still bound to the HTTP client.
      const revoked = (async () => revoke())().catch(() => {});
      const [removed] = await Promise.all([erased, revoked]);

      // A 401 may have closed it already, and a newer session must stay open.
      if (candidate.current !== session) return;
      // The session stays in memory, so calling this again retries.
      if (removed) close();
      else setStatus("sign-out-failed");
    },
    [close, updateStorage],
  );

  const retry = useCallback(() => {
    const session = candidate.current;
    if (!session) return;

    if (confirmed.current !== session) setStatus("restoring");
    void validate(session);
  }, [validate]);

  return (
    <SessionContext.Provider
      value={{ status, sessionExpired, signIn, signOut, retry }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const session = useContext(SessionContext);
  if (!session) {
    throw new Error("useSession must be used within SessionProvider.");
  }
  return session;
}
