import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { useAuthContext } from "../providers/AuthProvider";
import { ApiError } from "../services/api";

export function RegisterPage() {
  const navigate = useNavigate();
  const { signUp, error: authError } = useAuthContext();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Use at least 8 characters for password security.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await signUp(email, password);
      navigate("/login", { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.code === "SERVER_OFFLINE") {
          setError(err.message || "Server is offline. Start backend at http://localhost:5000.");
        } else if (err.code === "NETWORK_ERROR") {
          setError("Unable to connect to server. Please check your network and try again.");
        } else {
          setError(err.message);
        }
      } else {
        setError(err instanceof Error ? err.message : "Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center bg-mm-background px-4 py-8">
      <form onSubmit={onSubmit} className="w-full max-w-md rounded-2xl border border-slate-700 bg-mm-card p-6 shadow-soft">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="mb-3 inline-flex items-center gap-1 text-sm text-mm-text-secondary transition hover:text-mm-text-primary"
        >
          <ArrowLeft size={14} /> Back to Home
        </button>
        <h1 className="text-3xl font-bold text-mm-text-primary">Create account</h1>
        <p className="mt-2 text-base text-mm-text-secondary">Set up your secure MindMirror profile.</p>

        {(authError || error) && (
          <p className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-base text-rose-300">{error || authError}</p>
        )}

        <div className="mt-6 space-y-4">
          <Input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
          />
          <Input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Password"
            required
          />
          <Input
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Confirm password"
            required
          />
          <label className="mt-1 inline-flex cursor-pointer items-center gap-2 text-sm text-mm-text-secondary">
            <input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} />
            Show password
          </label>
        </div>

        <Button className="mt-6 w-full" type="submit" disabled={loading}>
          {loading ? "Creating account..." : "Create account"}
        </Button>

        <p className="mt-4 text-base text-mm-text-secondary">
          Already have an account? <Link to="/login" className="text-mm-primary hover:underline">Sign in</Link>
        </p>
      </form>
    </div>
  );
}
