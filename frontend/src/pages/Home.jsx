import { Link, Navigate } from "react-router-dom";
import { FaServer } from "react-icons/fa";
import {
  MdAutoGraph,
  MdCloudUpload,
  MdNotificationsActive,
  MdSearch,
  MdShield,
  MdListAlt,
  MdArrowForward,
} from "react-icons/md";
import { useAuth } from "../context/AuthContext";

const FEATURES = [
  {
    Icon: MdCloudUpload,
    title: "Deployments & CI",
    description:
      "Monitor GitHub Actions workflow runs and deployment pipelines from one view.",
    accent: "from-sky-500/25 to-transparent",
  },
  {
    Icon: MdListAlt,
    title: "Logs & diagnostics",
    description:
      "Open run logs for failures, dig through output, and cut time to recovery.",
    accent: "from-violet-500/25 to-transparent",
  },
  {
    Icon: MdAutoGraph,
    title: "AI log analyzer",
    description:
      "Turn noisy build logs into short explanations and actionable next steps.",
    accent: "from-emerald-500/20 to-transparent",
  },
  {
    Icon: MdNotificationsActive,
    title: "Alerts",
    description:
      "Spot critical workflows and statuses so nothing important slips past the team.",
    accent: "from-amber-500/25 to-transparent",
  },
  {
    Icon: MdSearch,
    title: "Unified search",
    description:
      "Search across runs and deployments to find commits, branches, and patterns fast.",
    accent: "from-cyan-500/25 to-transparent",
  },
  {
    Icon: MdShield,
    title: "Health & metrics",
    description:
      "Watch server health indicators and summaries to keep confidence in production.",
    accent: "from-indigo-500/25 to-transparent",
  },
];

export default function Home() {
  const { user, initializing } = useAuth();

  if (initializing) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-bg-deep text-text-muted text-sm">
        <div className="w-8 h-8 rounded-full border-2 border-brand-primary border-t-transparent animate-spin" />
        <span>Loading…</span>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-bg-deep text-text-primary">
      {/* Subtle mesh */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 opacity-[0.35]"
        style={{
          backgroundImage: `
            radial-gradient(circle at 20% 10%, rgb(56 189 248 / 0.18), transparent 45%),
            radial-gradient(circle at 82% 8%, rgb(129 140 248 / 0.14), transparent 42%),
            radial-gradient(circle at 48% 88%, rgb(52 211 153 / 0.08), transparent 45%)
          `,
        }}
      />

      <header className="sticky top-0 z-20 border-b border-border-subtle/80 bg-bg-card/70 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="flex items-center gap-2.5 min-w-0 group"
          >
            <span className="w-10 h-10 rounded-xl bg-linear-to-br from-brand-primary to-brand-secondary flex items-center justify-center text-bg-deep shadow-lg shadow-brand-primary/20 shrink-0 group-hover:shadow-brand-primary/30 transition-shadow">
              <FaServer size={18} aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold tracking-tight text-text-primary leading-tight truncate">
                PulseDev
              </p>
              <p className="text-[10px] uppercase tracking-wider text-text-muted font-semibold">
                Control plane
              </p>
            </div>
          </Link>
          <nav className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              to="/login"
              className="px-3 py-2 text-sm font-medium text-text-secondary hover:text-text-primary rounded-lg hover:bg-bg-elevated/80 transition-colors"
            >
              Sign in
            </Link>
            <Link
              to="/signup"
              className="inline-flex items-center gap-1.5 rounded-lg bg-linear-to-r from-brand-primary to-brand-secondary text-bg-deep px-4 py-2 text-sm font-semibold shadow-lg shadow-brand-primary/25 hover:opacity-95 transition-opacity"
            >
              Get started
              <MdArrowForward size={16} aria-hidden />
            </Link>
          </nav>
        </div>
      </header>

      <main className="relative flex-1">
        {/* Hero */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 sm:pt-20 pb-16 sm:pb-24">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-brand-primary">
              GitHub-aware operations
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-text-primary leading-[1.1]">
              One dashboard for{" "}
              <span className="bg-linear-to-r from-brand-primary via-brand-secondary to-brand-primary bg-clip-text text-transparent">
                deployments, logs & health
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-text-secondary leading-relaxed max-w-2xl mx-auto">
              PulseDev connects to your repositories and toolchain so your
              team can see workflows, deployments, diagnostics, and AI-assisted
              log insight in one professional workspace.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Link
                to="/signup"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-brand-primary to-brand-secondary text-bg-deep px-8 py-3.5 text-base font-semibold shadow-soft shadow-brand-primary/30 hover:opacity-95 transition-opacity"
              >
                Get started free
                <MdArrowForward size={20} aria-hidden />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-xl border border-border-default bg-bg-card/80 backdrop-blur-sm px-8 py-3.5 text-base font-semibold text-text-primary hover:border-border-strong hover:bg-bg-elevated/50 transition-colors"
              >
                Sign in to your account
              </Link>
            </div>
            <p className="text-xs text-text-muted pt-4">
              Use your organizational GitHub integrations from the dashboard after
              you sign up.
            </p>
          </div>
        </section>

        {/* Features */}
        <section className="border-t border-border-subtle bg-bg-main/80 py-14 sm:py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
              <h2 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight mb-3">
                Built for reliability-minded teams
              </h2>
              <p className="text-text-secondary leading-relaxed">
                Operational clarity without juggling ten browser tabs—from latest
                runs to deep log analysis when something breaks.
              </p>
            </div>

            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {FEATURES.map(({ Icon, title, description, accent }) => (
                <li
                  key={title}
                  className="group rounded-2xl border border-border-default bg-bg-card/60 backdrop-blur-sm p-6 shadow-soft hover:border-border-strong hover:bg-bg-card/90 transition-all duration-200"
                >
                  <div
                    className={`w-11 h-11 rounded-xl bg-linear-to-br ${accent} flex items-center justify-center text-brand-primary mb-4 ring-1 ring-border-subtle`}
                  >
                    <Icon size={22} aria-hidden />
                  </div>
                  <h3 className="text-base font-semibold text-text-primary mb-2">
                    {title}
                  </h3>
                  <p className="text-sm text-text-secondary leading-relaxed">
                    {description}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="pb-16 sm:pb-24 px-4 sm:px-6">
          <div className="max-w-4xl mx-auto rounded-3xl border border-border-default bg-linear-to-br from-bg-card via-bg-card to-bg-elevated/40 p-8 sm:p-12 text-center shadow-card">
            <h2 className="text-xl sm:text-2xl font-bold text-text-primary mb-3 tracking-tight">
              Ready when you are
            </h2>
            <p className="text-text-secondary text-sm sm:text-base max-w-lg mx-auto mb-8 leading-relaxed">
              Create an account to open the dashboard, or sign in to continue
              where you left off.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to="/signup"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-brand-primary to-brand-secondary text-bg-deep px-8 py-3 font-semibold shadow-lg shadow-brand-primary/25 hover:opacity-95"
              >
                Get started
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-xl border border-border-default px-8 py-3 font-semibold text-text-primary hover:bg-bg-elevated/40 transition-colors"
              >
                I already have an account
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border-subtle mt-auto bg-bg-card/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row gap-4 items-center justify-between text-xs text-text-muted">
          <p>© {new Date().getFullYear()} PulseDev</p>
          <Link
            to="/login"
            className="text-text-secondary hover:text-brand-primary transition-colors"
          >
            Sign in
          </Link>
        </div>
      </footer>
    </div>
  );
}
