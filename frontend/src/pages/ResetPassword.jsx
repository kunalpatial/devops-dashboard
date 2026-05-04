import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { API_BASE } from "../config/api";

const inputClass =
  "w-full rounded-lg bg-bg-deep/80 border border-border-default px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-primary/35 focus:border-brand-primary transition-shadow";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = useMemo(() => {
    const t = params.get("token");
    return t ? t.trim() : "";
  }, [params]);

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    if (password !== confirm) {
      toast.error("Passwords do not match");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword: password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Reset failed");
      }
      setDone(true);
      toast.success("Password updated");
    } catch (err) {
      toast.error(err.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const invalidLink = !token;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-[430px] rounded-2xl border border-border-default bg-bg-card/90 backdrop-blur-md shadow-card p-8 space-y-6">
        <div className="text-center space-y-1">
          <p className="text-[11px] uppercase tracking-[0.18em] text-brand-primary font-semibold">
            Secure reset
          </p>
          <h1 className="text-xl font-semibold text-text-primary tracking-tight">
            New password
          </h1>
          <p className="text-sm text-text-secondary">
            Choose a strong password you have not used here before.
          </p>
        </div>

        {invalidLink ? (
          <div className="rounded-xl border border-border-default bg-bg-deep/50 px-4 py-4 text-sm text-text-secondary leading-relaxed">
            This reset link is missing or malformed. Request a new one from{" "}
            <Link to="/forgot-password" className="text-brand-primary hover:underline">
              forgot password
            </Link>
            .
          </div>
        ) : done ? (
          <div className="rounded-xl border border-border-default bg-bg-deep/50 px-4 py-4 text-sm text-text-secondary leading-relaxed text-center">
            Your password is updated.
            <div className="mt-4">
              <Link
                to="/login"
                className="inline-flex rounded-lg bg-linear-to-r from-brand-primary to-brand-secondary text-bg-deep font-semibold text-sm px-5 py-2.5 hover:opacity-95"
              >
                Sign in
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="reset-password"
                className="block text-xs font-medium text-text-muted mb-1.5"
              >
                New password
              </label>
              <input
                id="reset-password"
                type="password"
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
                placeholder="At least 8 characters"
              />
            </div>
            <div>
              <label
                htmlFor="reset-confirm"
                className="block text-xs font-medium text-text-muted mb-1.5"
              >
                Confirm password
              </label>
              <input
                id="reset-confirm"
                type="password"
                autoComplete="new-password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className={inputClass}
                placeholder="Repeat password"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-linear-to-r from-brand-primary to-brand-secondary text-bg-deep font-semibold text-sm py-2.5 shadow-lg shadow-brand-primary/20 hover:opacity-95 disabled:opacity-50 disabled:pointer-events-none transition-opacity"
            >
              {submitting ? "Updating…" : "Update password"}
            </button>
          </form>
        )}

        <p className="text-center text-xs text-text-muted">
          <Link to="/" className="hover:text-brand-primary transition-colors">
            ← Back to home
          </Link>
        </p>
      </div>
    </div>
  );
}
