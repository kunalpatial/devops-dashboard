import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { API_BASE } from "../config/api";

const inputClass =
  "w-full rounded-lg bg-bg-deep/80 border border-border-default px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-primary/35 focus:border-brand-primary transition-shadow";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Request failed");
      }
      setDone(true);
      toast.success("Check your inbox for next steps");
    } catch (err) {
      toast.error(err.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-[430px] rounded-2xl border border-border-default bg-bg-card/90 backdrop-blur-md shadow-card p-8 space-y-6">
        <div className="text-center space-y-1">
          <p className="text-[11px] uppercase tracking-[0.18em] text-brand-primary font-semibold">
            Account recovery
          </p>
          <h1 className="text-xl font-semibold text-text-primary tracking-tight">
            Forgot password
          </h1>
          <p className="text-sm text-text-secondary">
            We will email you a one-time link to choose a new password.
          </p>
        </div>

        {done ? (
          <div className="rounded-xl border border-border-default bg-bg-deep/50 px-4 py-4 text-sm text-text-secondary leading-relaxed">
            {`If an account exists for ${email.trim() || "that address"}, you should receive reset instructions shortly. Check spam folders too.`}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="forgot-email"
                className="block text-xs font-medium text-text-muted mb-1.5"
              >
                Email
              </label>
              <input
                id="forgot-email"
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
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-linear-to-r from-brand-primary to-brand-secondary text-bg-deep font-semibold text-sm py-2.5 shadow-lg shadow-brand-primary/20 hover:opacity-95 disabled:opacity-50 disabled:pointer-events-none transition-opacity"
            >
              {submitting ? "Sending…" : "Send reset link"}
            </button>
          </form>
        )}

        <p className="text-center text-sm text-text-secondary">
          <Link to="/login" className="text-brand-primary font-medium hover:underline">
            Back to sign in
          </Link>
        </p>

        <p className="text-center text-xs text-text-muted">
          <Link to="/" className="hover:text-brand-primary transition-colors">
            ← Back to home
          </Link>
        </p>
      </div>
    </div>
  );
}
