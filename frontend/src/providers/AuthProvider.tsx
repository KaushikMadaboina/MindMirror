import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { clearAccessToken, getCurrentUser, login, register } from "../services/api";

interface AuthContextValue {
  user: { id: string; email: string } | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const TOKEN_KEY = "mindmirror_access_token";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setLoading(false);
      return;
    }

    // Security: validate persisted token with backend before rendering protected routes.
    getCurrentUser()
      .then((res) => {
        setUser({ id: res.user.id, email: res.user.email });
      })
      .catch(() => {
        clearAccessToken();
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      loading,
      error,
      async signIn(email: string, password: string) {
        setError(null);
        const data = await login(email, password);
        if (!data.user?.id || !data.user?.email) {
          // Force fresh verification when token exists but profile payload is partial.
          const me = await getCurrentUser();
          setUser({ id: me.user.id, email: me.user.email });
          return;
        }
        setUser({ id: data.user.id, email: data.user.email });
      },
      async signUp(email: string, password: string) {
        setError(null);
        const data = await register(email, password);
        if (data.user?.id && data.user?.email && data.access_token) {
          setUser({ id: data.user.id, email: data.user.email });
        }
      },
      async signOut() {
        clearAccessToken();
        setUser(null);
      },
    }),
    [user, loading, error],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext must be used within AuthProvider");
  }
  return context;
}
