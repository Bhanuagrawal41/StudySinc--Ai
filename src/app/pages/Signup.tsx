import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { Loader2, Sparkles, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function Signup() {
  const { user, signup } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await signup(email, password);
      navigate("/", { replace: true });
    } catch (err) {
      setError((err as Error).message || "Failed to create account");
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
              "Progress is progress, no matter how small. Take it one chapter at a time."
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 p-6 sm:p-8 md:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <h1 className="font-display text-3xl font-semibold text-on-background tracking-tight">
              Create your study desk
            </h1>
            <p className="text-sm text-on-surface-variant mt-1.5">
              Sign up to save your personalized study plans and lecture notes securely.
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
                  autoComplete="new-password"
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
                  <Sparkles className="w-4 h-4" />
                  Create free account
                </>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-on-surface-variant mt-6">
            Already have an account?{" "}
            <Link to="/login" className="font-label font-semibold text-coral-deep hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
