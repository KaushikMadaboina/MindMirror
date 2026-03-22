import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { useAuth } from "../hooks/useAuth";

export function AuthPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      if (mode === "login") {
        await auth.signIn(email, password);
      } else {
        await auth.signUp(email, password);
      }
      navigate("/app");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    }
  };

  return (
    <div className="grid min-h-screen place-items-center bg-app px-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-white/50 bg-white/70 p-6 shadow-2xl backdrop-blur-2xl">
        <h1 className="text-2xl font-bold text-slate-800">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
        <p className="mt-1 text-sm text-slate-600">Access your private mental wellness space.</p>

        <div className="mt-5 space-y-3">
          <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="you@example.com" required />
          <Input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Password" required />
        </div>

        {error && <p className="mt-3 text-sm text-rose-500">{error}</p>}

        <Button className="mt-4 w-full" type="submit">
          {mode === "login" ? "Login" : "Sign Up"}
        </Button>
        <Button type="button" variant="ghost" className="mt-2 w-full" onClick={() => setMode((m) => (m === "login" ? "signup" : "login"))}>
          {mode === "login" ? "Need an account? Sign up" : "Have an account? Login"}
        </Button>
      </form>
    </div>
  );
}
