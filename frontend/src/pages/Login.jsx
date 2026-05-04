import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

const inputClass =
  "w-full rounded-lg bg-bg-deep/80 border border-border-default px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-primary/35 focus:border-brand-primary transition-shadow";

export default function Login() {
  const { user, initializing, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const rawFrom = location.state?.from;

  /** After login: go to dashboard or prior protected route; never marketing/auth pages. */
  const from =
    typeof rawFrom === "string" &&
    rawFrom.startsWith("/") &&
    rawFrom !== "/" &&
    !rawFrom.startsWith("/login") &&
    !rawFrom.startsWith("/signup") &&
    !rawFrom.startsWith("/forgot-password") &&
    !rawFrom.startsWith("/reset-password")
      ? rawFrom
      : "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!initializing && user) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      toast.success("Signed in");
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err.message || "Sign in failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-[430px] rounded-2xl border border-border-default bg-bg-card/90 backdrop-blur-md shadow-card p-8 space-y-6">
        <div className="text-center space-y-1">
          <p className="text-[11px] uppercase tracking-[0.18em] text-brand-primary font-semibold">
            Welcome back
          </p>
          <h1 className="text-xl font-semibold text-text-primary tracking-tight">
            Sign in
          </h1>
          <p className="text-sm text-text-secondary">
            PulseDev — use your registered account
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-medium text-text-muted mb-1.5">
              Email
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              placeholder="you@company.com"
            />
          </div>
          <div>
            <label htmlFor="login-password" className="block text-xs font-medium text-text-muted mb-1.5">
              Password
            </label>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
              placeholder="••••••••"
            />
          </div>
          <div className="flex justify-end -mt-1">
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-brand-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={submitting || initializing}
            className="w-full rounded-lg bg-linear-to-r from-brand-primary to-brand-secondary text-bg-deep font-semibold text-sm py-2.5 shadow-lg shadow-brand-primary/20 hover:opacity-95 disabled:opacity-50 disabled:pointer-events-none transition-opacity"
          >
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="text-center text-sm text-text-secondary">
          No account?{" "}
          <Link
            to="/signup"
            className="text-brand-primary font-medium hover:underline"
          >
            Create one
          </Link>
        </p>

        <p className="text-center text-xs text-text-muted pt-5">
          <Link to="/" className="hover:text-brand-primary transition-colors">
            ← Back to home
          </Link>
        </p>
      </div>
    </div>
  );
}
