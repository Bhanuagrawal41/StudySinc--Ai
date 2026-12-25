import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router";
import { Loader2, ArrowRight, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(() => searchParams.get("error") || "");
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      navigate("/", { replace: true });
    } catch (err) {
      setError((err as Error).message || "Failed to log in");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-4xl bg-surface rounded-3xl border border-paper-beige shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Stationery Panel */}
        <div className="md:col-span-5 bg-surface-container-low border-b md:border-b-0 md:border-r border-paper-beige p-6 md:p-8 flex flex-col justify-between gap-6">
          <div className="flex items-center gap-3">
            <img
              src="/logo.jpg"
              alt="StudySync AI"
              className="w-9 h-9 rounded-xl object-cover border border-paper-beige"
            />
            <span className="font-headline text-lg font-semibold text-on-surface">
              StudySync AI
            </span>
          </div>

          <div className="rounded-2xl bg-surface border border-paper-beige p-6 flex items-center justify-center shadow-2xs">
            <img
              src="/logo.jpg"
              alt="StudySync AI Desk"
              className="w-44 h-44 object-contain rounded-xl"
            />
          </div>

          <div className="rounded-2xl bg-butter-yellow/80 border border-paper-beige p-4">
            <p className="text-xs leading-relaxed text-on-surface-variant">
              "Small steps every day lead to big results. Welcome back to your study desk."
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 p-6 sm:p-8 md:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <h1 className="font-display text-3xl font-semibold text-on-background tracking-tight">
              Welcome back ☕
            </h1>
            <p className="text-sm text-on-surface-variant mt-1.5">
              Sign in to pick up your study plan and notes right where you left off.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-sm font-label font-semibold text-on-surface">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-secondary-text absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@university.edu"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface border border-paper-beige text-on-surface placeholder:text-secondary-text focus:ring-2 focus:ring-warm-coral focus:border-warm-coral outline-none transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-sm font-label font-semibold text-on-surface">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-secondary-text absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-surface border border-paper-beige text-on-surface placeholder:text-secondary-text focus:ring-2 focus:ring-warm-coral focus:border-warm-coral outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-text hover:text-on-surface"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-error-container text-on-error-container px-4 py-2.5 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-warm-coral text-on-background font-label text-sm font-semibold hover:bg-soft-peach transition-colors disabled:opacity-70 mt-2"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  Sign in to your desk
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-paper-beige" />
            <span className="text-xs font-label text-secondary-text">or</span>
            <div className="h-px flex-1 bg-paper-beige" />
          </div>

          <a
            href="/api/auth/google"
            className="w-full flex items-center justify-center gap-2.5 px-6 py-2.5 rounded-full bg-surface border border-paper-beige text-on-surface font-label text-sm font-semibold hover:bg-surface-container transition-colors"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            Continue with Google
          </a>

          <p className="text-center text-sm text-on-surface-variant mt-6">
            New to StudySync AI?{" "}
            <Link to="/signup" className="font-label font-semibold text-coral-deep hover:underline">
              Create a free account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
