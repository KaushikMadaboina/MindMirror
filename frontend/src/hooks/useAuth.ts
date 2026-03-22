import { useEffect, useMemo, useState } from "react";
import { hasSupabaseConfig, supabase } from "../services/supabase";

interface UserProfile {
  id: string;
  email: string;
}

export function useAuth() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hasSupabaseConfig || !supabase) {
      const demoEmail = localStorage.getItem("mindmirror_demo_email");
      if (demoEmail) {
        setUser({ id: "demo-user", email: demoEmail });
      }
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      const current = data.session?.user;
      if (current) {
        localStorage.setItem("mindmirror_token", data.session?.access_token || "");
        setUser({ id: current.id, email: current.email || "" });
      }
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        localStorage.setItem("mindmirror_token", session.access_token);
        setUser({ id: session.user.id, email: session.user.email || "" });
      } else {
        localStorage.removeItem("mindmirror_token");
        setUser(null);
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  const auth = useMemo(
    () => ({
      user,
      loading,
      async signIn(email: string, password: string) {
        if (!hasSupabaseConfig || !supabase) {
          if (!email || !password) throw new Error("Email and password are required");
          localStorage.setItem("mindmirror_demo_email", email);
          localStorage.setItem("mindmirror_token", "demo-token");
          setUser({ id: "demo-user", email });
          return;
        }
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      },
      async signUp(email: string, password: string) {
        if (!hasSupabaseConfig || !supabase) {
          if (!email || !password) throw new Error("Email and password are required");
          localStorage.setItem("mindmirror_demo_email", email);
          localStorage.setItem("mindmirror_token", "demo-token");
          setUser({ id: "demo-user", email });
          return;
        }
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
      },
      async signOut() {
        if (!hasSupabaseConfig || !supabase) {
          localStorage.removeItem("mindmirror_demo_email");
          localStorage.removeItem("mindmirror_token");
          setUser(null);
          return;
        }
        await supabase.auth.signOut();
      },
    }),
    [user, loading],
  );

  return auth;
}
