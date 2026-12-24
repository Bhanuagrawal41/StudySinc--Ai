import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  BookOpen,
  PlusCircle,
  Sparkles,
  Clock,
  MessageSquare,
  Award,
  Play,
  Pause,
  RotateCcw,
  Leaf,
} from "lucide-react";
import { getPlans } from "../utils/api";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function Home() {
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Client-side Pomodoro Focus Timer (25 min)
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    getPlans()
      .then((data) => setPlans(Array.isArray(data) ? data : []))
      .catch(() => setPlans([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  const totalDays = plans.reduce((acc, p) => acc + (p.daysLeft || 0), 0);
  const totalDailyHours = plans.reduce((acc, p) => acc + (p.hoursPerDay || 0), 0);
  const latestPlan = plans[0];

  return (
    <div className="space-y-8 pb-10">
      {/* Greeting Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl md:text-4xl font-semibold text-on-background tracking-tight">
              {getGreeting()}, Scholar
            </h1>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-soft-peach text-coral-deep font-label text-xs font-semibold">
              <Leaf className="w-3.5 h-3.5" />
              Cozy Study Desk
            </span>
          </div>
          <p className="text-on-surface-variant mt-1.5 text-sm md:text-base">
            Your desk is ready. Plan smarter, upload lecture notes, and study with calm focus.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {latestPlan && (
            <Link
              to={`/plan/${latestPlan.id}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface border border-paper-beige text-on-surface font-label text-sm font-semibold hover:bg-surface-container transition-colors"
            >
              <MessageSquare className="w-4 h-4 text-coral-deep" />
              Ask Notes Tutor
            </Link>
          )}
          <Link
            to="/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-warm-coral text-on-background font-label text-sm font-semibold shadow-xs hover:bg-soft-peach transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            Generate New Plan
          </Link>
        </div>
      </div>

      {/* 3 Pastel Stationery Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Soft Peach Card */}
        <div className="rounded-3xl bg-soft-peach/75 border border-paper-beige p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-label text-xs font-semibold uppercase tracking-wider text-coral-deep">
                Active Focus
              </p>
              <h3 className="font-headline text-lg font-semibold text-on-surface mt-1 line-clamp-1">
                {loading ? "Loading..." : latestPlan ? latestPlan.subject : "No active plan"}
              </h3>
            </div>
            <div className="w-9 h-9 rounded-full bg-surface/80 flex items-center justify-center text-coral-deep">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>

          <div className="mt-5 flex items-baseline gap-2">
            <span className="font-label text-3xl font-bold text-on-surface">
              {loading ? "—" : latestPlan ? latestPlan.daysLeft : 0}
            </span>
            <span className="text-sm text-on-surface-variant">
              {latestPlan ? "days in latest plan" : "plans created"}
            </span>
          </div>

          <div className="mt-4 pt-3 border-t border-coral-deep/15 flex items-center justify-between text-xs text-on-surface-variant">
            <span>Total saved plans</span>
            <span className="font-label font-semibold text-on-surface">{loading ? "..." : plans.length}</span>
          </div>
        </div>

        {/* Sage Green Card */}
        <div className="rounded-3xl bg-sage-green/75 border border-paper-beige p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-label text-xs font-semibold uppercase tracking-wider text-olive-deep">
                Study Capacity
              </p>
              <h3 className="font-headline text-lg font-semibold text-on-surface mt-1">
                {loading ? "Loading..." : `${totalDays} planned days`}
              </h3>
            </div>
            <div className="w-9 h-9 rounded-full bg-surface/80 flex items-center justify-center text-olive-deep">
              <Clock className="w-4 h-4" />
            </div>
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between text-xs font-label font-semibold text-on-surface mb-1.5">
              <span>Daily Commitment</span>
              <span>{loading ? "..." : `${totalDailyHours} hrs/day total`}</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-surface/80 overflow-hidden">
              <div
                className="h-full rounded-full bg-olive-deep transition-all duration-500"
                style={{ width: plans.length > 0 ? `${Math.min(100, plans.length * 25)}%` : "8%" }}
              />
            </div>
          </div>

          <p className="mt-4 pt-3 border-t border-olive-deep/15 text-xs text-on-surface-variant">
            Across {plans.length} AI-generated study {plans.length === 1 ? "schedule" : "schedules"}
          </p>
        </div>

        {/* Butter Yellow Card */}
        <div className="rounded-3xl bg-butter-yellow/80 border border-paper-beige p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-label text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                Study Desk Tools
              </p>
              <h3 className="font-headline text-lg font-semibold text-on-surface mt-1">
                Consistent Scholar
              </h3>
            </div>
            <div className="w-9 h-9 rounded-full bg-surface/80 flex items-center justify-center text-on-surface">
              <Award className="w-4 h-4" />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="px-2.5 py-1 rounded-full bg-surface/85 text-xs font-label font-semibold text-on-surface">
              AI Schedules
            </span>
            <span className="px-2.5 py-1 rounded-full bg-surface/85 text-xs font-label font-semibold text-on-surface">
              PDF & TXT RAG
            </span>
            <span className="px-2.5 py-1 rounded-full bg-surface/85 text-xs font-label font-semibold text-on-surface">
              Day Notes
            </span>
          </div>

          <p className="mt-4 pt-3 border-t border-on-surface/10 text-xs text-on-surface-variant">
            Open any plan to upload notes and ask grounded questions.
          </p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Plans (8 cols) */}
        <div className="lg:col-span-8 bg-surface rounded-3xl border border-paper-beige shadow-2xs overflow-hidden">
          <div className="px-6 py-5 border-b border-paper-beige flex items-center justify-between">
            <div>
              <h2 className="font-headline text-xl font-semibold text-on-surface">
                Your Study Plans
              </h2>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Pick up where you left off or generate a new schedule
              </p>
            </div>
            <Link
              to="/plans"
              className="text-sm font-label font-semibold text-coral-deep hover:underline flex items-center gap-1"
            >
              Full planner
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="p-10 text-center text-on-surface-variant text-sm">Loading your desk...</div>
          ) : plans.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-12 h-12 rounded-2xl bg-soft-peach/70 text-coral-deep flex items-center justify-center mx-auto mb-3">
                <BookOpen className="w-6 h-6" />
              </div>
              <p className="text-on-surface font-semibold mb-1">Your study desk is empty</p>
              <p className="text-on-surface-variant text-sm mb-5">
                Create your first AI study plan to unlock day-wise schedules and notes Q&amp;A.
              </p>
              <Link
                to="/create"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-warm-coral text-on-background text-sm font-label font-semibold hover:bg-soft-peach transition-colors"
              >
                <PlusCircle className="w-4 h-4" />
                Create First Plan
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-paper-beige/70">
              {plans.slice(0, 5).map((plan, idx) => {
                const badgeColors = [
                  "bg-soft-peach text-coral-deep",
                  "bg-sage-green text-olive-deep",
                  "bg-butter-yellow text-on-surface",
                ];
                return (
                  <li key={plan.id}>
                    <Link
                      to={`/plan/${plan.id}`}
                      className="flex items-center justify-between px-6 py-4 hover:bg-surface-container-low transition-colors group"
                    >
                      <div className="min-w-0 pr-4">
                        <h4 className="font-semibold text-on-surface group-hover:text-coral-deep transition-colors truncate">
                          {plan.subject}
                        </h4>
                        <p className="text-xs text-on-surface-variant mt-1">
                          {plan.daysLeft} days • {plan.hoursPerDay} hrs/day • Created{" "}
                          {new Date(plan.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <span
                          className={`hidden sm:inline-flex px-3 py-1 rounded-full text-xs font-label font-semibold ${
                            badgeColors[idx % badgeColors.length]
                          }`}
                        >
                          {plan.daysLeft}d plan
                        </span>
                        <ArrowRight className="w-4 h-4 text-secondary-text group-hover:text-coral-deep transition-colors" />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Right Sidebar Widget: Pomodoro Focus Timer (4 cols) */}
        <div className="lg:col-span-4 space-y-5">
          <div className="rounded-3xl bg-sage-green/70 border border-paper-beige p-6 text-center">
            <p className="font-label text-xs font-semibold uppercase tracking-wider text-olive-deep mb-4">
              Focus Timer • Pomodoro
            </p>
            <div className="w-36 h-36 rounded-full border-4 border-olive-deep bg-surface/90 mx-auto flex flex-col items-center justify-center shadow-xs">
              <span className="font-label text-3xl font-bold text-on-surface tracking-tight">
                {mins}:{secs}
              </span>
              <span className="text-xs text-on-surface-variant mt-0.5">Deep Focus</span>
            </div>

            <div className="mt-5 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-olive-deep text-white font-label text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {timerRunning ? "Pause" : "Start"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft(25 * 60);
                }}
                aria-label="Reset timer"
                className="p-2 rounded-full bg-surface border border-paper-beige text-on-surface hover:bg-surface-container transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="rounded-3xl bg-surface-container border border-paper-beige p-5">
            <h3 className="font-headline text-base font-semibold text-on-surface mb-1.5">
              Study Tip
            </h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Upload your lecture PDFs or TXT notes inside any study plan to ask questions grounded strictly in your own material.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
