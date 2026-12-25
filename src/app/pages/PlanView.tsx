import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import {
  ArrowLeft,
  Target,
  BrainCircuit,
  PlaySquare,
  Calendar as CalendarIcon,
  CheckCircle2,
  Printer,
} from "lucide-react";
import { getPlan } from "../utils/api";
import { NotesPanel } from "../components/NotesPanel";

export function PlanView() {
  const { id } = useParams();
  const [plan, setPlan] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      getPlan(id)
        .then(setPlan)
        .catch(() => setPlan(null))
        .finally(() => setLoading(false));
    }
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <p className="text-on-surface-variant text-sm">Loading plan...</p>
      </div>
    );
  }

  if (!plan || plan.error) {
    return (
      <div className="flex items-center justify-center p-12">
        <p className="text-on-surface-variant text-sm">Plan not found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <Link
          to="/plans"
          className="inline-flex items-center text-sm font-label font-semibold text-on-surface-variant hover:text-on-surface mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          Back to Study Planner
        </Link>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-label font-semibold bg-soft-peach text-coral-deep mb-3">
              AI Generated Plan
            </span>

            <h1 className="font-display text-3xl md:text-4xl font-semibold text-on-background tracking-tight">
              {plan.subject}
            </h1>

            <p className="text-on-surface-variant mt-2 flex items-center text-sm">
              <CalendarIcon className="w-4 h-4 mr-2 text-coral-deep" />
              {plan.day_wise_plan?.length} Days • {plan.day_wise_plan?.[0]?.hours} Hours/Day
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface border border-paper-beige text-on-surface text-sm font-label font-semibold hover:bg-surface-container transition-colors w-fit"
          >
            <Printer className="w-4 h-4" />
            Print / Export PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-1 space-y-5">
          <div className="bg-surface p-6 rounded-3xl border border-paper-beige shadow-2xs">
            <h3 className="font-headline text-lg font-semibold text-on-surface flex items-center mb-3">
              <Target className="w-5 h-5 text-coral-deep mr-2" />
              Strategy
            </h3>
            <p className="text-on-surface-variant text-sm leading-relaxed">{plan.strategy}</p>
          </div>

          <div className="bg-butter-yellow/60 p-6 rounded-3xl border border-paper-beige">
            <h3 className="font-headline text-lg font-semibold text-on-surface flex items-center mb-3">
              <BrainCircuit className="w-5 h-5 text-olive-deep mr-2" />
              Priority Topics
            </h3>
            <ul className="space-y-2">
              {plan.priority_topics?.map((topic: string, i: number) => (
                <li key={i} className="flex items-start text-sm text-on-surface">
                  <span className="w-2 h-2 rounded-full bg-coral-deep mt-1.5 mr-2.5 flex-shrink-0" />
                  {topic}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-surface p-6 rounded-3xl border border-paper-beige shadow-2xs">
            <h3 className="font-headline text-lg font-semibold text-on-surface flex items-center mb-3">
              <PlaySquare className="w-5 h-5 text-coral-deep mr-2" />
              Recommended Resources
            </h3>
            <div className="space-y-3.5">
              {plan.youtube_recs?.map((rec: any, i: number) => (
                <a
                  key={i}
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(rec.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block group rounded-xl p-2.5 -mx-2.5 hover:bg-surface-container-low transition-colors"
                >
                  <p className="text-sm font-semibold text-on-surface group-hover:text-coral-deep transition-colors line-clamp-1">
                    {rec.title}
                  </p>
                  <p className="text-xs text-secondary-text mt-0.5">
                    {rec.channel} • {rec.duration}
                  </p>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-2 space-y-6">
          {id && <NotesPanel planId={id} />}

          <div className="bg-surface rounded-3xl border border-paper-beige shadow-2xs overflow-hidden">
            <div className="px-6 py-5 border-b border-paper-beige bg-surface-container-low">
              <h3 className="font-headline text-lg font-semibold text-on-surface">
                Day-wise Schedule
              </h3>
              <p className="text-xs text-on-surface-variant mt-1">
                Method: {plan.study_method}
              </p>
            </div>

            <div className="divide-y divide-paper-beige/70">
              {plan.day_wise_plan?.map((day: any) => (
                <Link
                  to={`/plan/${id}/day/${day.day}`}
                  key={day.day}
                  className="block p-6 hover:bg-surface-container-low transition-colors group"
                >
                  <div className="flex items-start justify-between mb-3.5 gap-3">
                    <div>
                      <h4 className="font-headline text-base font-semibold text-on-surface group-hover:text-coral-deep transition-colors">
                        Day {day.day}: {day.date}
                      </h4>
                      <p className="text-sm text-olive-deep font-medium mt-0.5">
                        {day.topics.join(", ")}
                      </p>
                    </div>

                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-label font-semibold bg-sage-green text-olive-deep flex-shrink-0">
                      {day.hours}h total
                    </span>
                  </div>

                  <div className="space-y-2.5 pl-4 border-l-2 border-soft-peach">
                    {day.tasks.map((task: string, i: number) => (
                      <div key={i} className="flex items-start">
                        <CheckCircle2 className="w-4 h-4 text-outline mr-2.5 mt-0.5 group-hover:text-coral-deep transition-colors flex-shrink-0" />
                        <span className="text-sm text-on-surface-variant">{task}</span>
                      </div>
                    ))}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
