import { useEffect, useState } from "react";
import { Link } from "react-router";
import { BookOpen, Trash2, ArrowRight, PlusCircle } from "lucide-react";
import { getPlans, deletePlan } from "../utils/api";

export function Plans() {
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPlans()
      .then((data) => setPlans(Array.isArray(data) ? data : []))
      .catch(() => setPlans([]))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this plan?")) return;
    await deletePlan(id);
    setPlans((prev) => prev.filter((p) => p.id !== id));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <p className="text-on-surface-variant text-sm">Loading plans...</p>
      </div>
    );
  }

  const cardThemes = [
    { pill: "bg-soft-peach text-coral-deep", border: "border-paper-beige" },
    { pill: "bg-sage-green text-olive-deep", border: "border-paper-beige" },
    { pill: "bg-butter-yellow text-on-surface", border: "border-paper-beige" },
  ];

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-on-background tracking-tight">
            Study Planner
          </h1>
          <p className="text-on-surface-variant mt-1 text-sm md:text-base">
            Understand deeply, not just memorize. All your AI study schedules in one place.
          </p>
        </div>
        <Link
          to="/create"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-warm-coral text-on-background text-sm font-label font-semibold hover:bg-soft-peach transition-colors shadow-xs w-fit"
        >
          <PlusCircle className="w-4 h-4" />
          New Plan
        </Link>
      </div>

      {/* Empty State */}
      {plans.length === 0 ? (
        <div className="bg-surface rounded-3xl border border-paper-beige shadow-2xs p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-soft-peach/70 text-coral-deep flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-6 h-6" />
          </div>
          <h3 className="font-headline text-xl font-semibold text-on-surface mb-2">No plans yet</h3>
          <p className="text-on-surface-variant text-sm mb-6">
            Generate your first AI study plan to get started.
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {plans.map((plan, idx) => {
            const theme = cardThemes[idx % cardThemes.length];
            return (
              <div
                key={plan.id}
                className={`bg-surface rounded-3xl border ${theme.border} shadow-2xs hover:shadow-sm transition-shadow p-6 flex flex-col justify-between`}
              >
                <div>
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-label font-semibold mb-3 ${theme.pill}`}
                  >
                    AI Generated
                  </span>
                  <h3 className="font-headline text-lg font-semibold text-on-surface mb-1.5">
                    {plan.subject}
                  </h3>
                  <p className="text-sm text-on-surface-variant">
                    {plan.daysLeft} days • {plan.hoursPerDay} hrs/day
                  </p>
                  <p className="text-xs text-secondary-text mt-1">
                    Created {new Date(plan.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center justify-between mt-6 pt-4 border-t border-paper-beige/70">
                  <Link
                    to={`/plan/${plan.id}`}
                    className="inline-flex items-center gap-1.5 text-sm font-label font-semibold text-coral-deep hover:underline"
                  >
                    Open Plan
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(plan.id)}
                    aria-label={`Delete ${plan.subject}`}
                    className="p-2 text-secondary-text hover:text-error hover:bg-error-container/60 rounded-full transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
