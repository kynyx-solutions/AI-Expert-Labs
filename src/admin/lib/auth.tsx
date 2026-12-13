import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { clearSession, loadSession, login as apiLogin, type Session } from "./api";

interface AuthValue {
  session: Session | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthValue>({ session: null, login: async () => {}, logout: () => {} });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(loadSession);

  useEffect(() => {
    const onSignedOut = () => setSession(null);
    // Another tab signed in or out
    const onStorage = () => setSession(loadSession());
    window.addEventListener("admin:signed-out", onSignedOut);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("admin:signed-out", onSignedOut);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  // Sign out when the token expires while the tab is open
  useEffect(() => {
    if (!session) return;
    const t = setTimeout(clearSession, Math.max(0, session.expiresAt - Date.now()));
    return () => clearTimeout(t);
  }, [session]);

  const login = useCallback(async (email: string, password: string) => {
    setSession(await apiLogin(email, password));
  }, []);

  return <AuthContext.Provider value={{ session, login, logout: clearSession }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
