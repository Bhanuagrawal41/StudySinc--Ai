import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  PlaySquare,
  BookOpen,
  Lightbulb,
  Clock,
  Loader2,
} from "lucide-react";
import { getPlan, getDayExplanation } from "../utils/api";

export function DayView() {
  const { id, dayNumber } = useParams();
  const [day, setDay] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [checkedTasks, setCheckedTasks] = useState<boolean[]>([]);
  const [explanations, setExplanations] = useState<any[]>([]);
  const [loadingExplanation, setLoadingExplanation] = useState(false);

  useEffect(() => {
    if (id && dayNumber) {
      setLoading(true);
      getPlan(id)
        .then((data) => {
          const selectedDay = data.day_wise_plan?.find(
            (d: any) => d.day === parseInt(dayNumber)
          );
          if (selectedDay) {
            setDay({
              ...selectedDay,
              subject: data.subject,
              totalDays: data.day_wise_plan.length,
              study_method: data.study_method,
              youtube_recs: data.youtube_recs,
            });
            setCheckedTasks(new Array(selectedDay.tasks?.length || 0).fill(false));
          } else {
            setDay(null);
          }
        })
        .catch(() => setDay(null))
        .finally(() => setLoading(false));

      setLoadingExplanation(true);
      getDayExplanation(id, dayNumber)
        .then((data) => setExplanations(data.explanations || []))
        .catch(() => setExplanations([]))
        .finally(() => setLoadingExplanation(false));
    }
  }, [id, dayNumber]);

  const toggleTask = (index: number) => {
    setCheckedTasks((prev) => {
      const updated = [...prev];
      updated[index] = !updated[index];
      return updated;
    });
  };

  const completedCount = checkedTasks.filter(Boolean).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <p className="text-on-surface-variant text-sm">Loading day plan...</p>
      </div>
    );
  }

  if (!day) {
    return (
      <div className="flex items-center justify-center p-12">
        <p className="text-on-surface-variant text-sm">Day not found.</p>
      </div>
    );
  }

  const currentDay = parseInt(dayNumber || "1");

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <Link
          to={`/plan/${id}`}
          className="inline-flex items-center text-sm font-label font-semibold text-on-surface-variant hover:text-on-surface mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          Back to Full Plan
        </Link>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-label font-semibold bg-soft-peach text-coral-deep mb-3">
              {day.subject} • Day {day.day} of {day.totalDays}
            </span>
            <h1 className="font-display text-3xl font-semibold text-on-background tracking-tight">
              Day {day.day}: {day.date}
            </h1>
            <p className="text-on-surface-variant mt-1.5 flex items-center gap-2 text-sm">
              <Clock className="w-4 h-4 text-olive-deep" />
              {day.hours} hours • {day.study_method}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {currentDay > 1 && (
              <Link
                to={`/plan/${id}/day/${currentDay - 1}`}
                className="inline-flex items-center px-4 py-2 text-sm font-label font-semibold text-on-surface bg-surface border border-paper-beige rounded-full hover:bg-surface-container transition-colors"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Day {currentDay - 1}
              </Link>
            )}
            {currentDay < day.totalDays && (
              <Link
                to={`/plan/${id}/day/${currentDay + 1}`}
                className="inline-flex items-center px-4 py-2 text-sm font-label font-semibold text-on-background bg-warm-coral rounded-full hover:bg-soft-peach transition-colors"
              >
                Day {currentDay + 1}
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-surface rounded-3xl border border-paper-beige shadow-2xs p-5">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-label font-semibold text-on-surface">Today's Progress</p>
          <p className="text-sm font-label font-bold text-olive-deep">
            {completedCount}/{checkedTasks.length} tasks done
          </p>
        </div>
        <div className="w-full bg-surface-container rounded-full h-2.5 overflow-hidden">
          <div
            className="bg-olive-deep h-2.5 rounded-full transition-all duration-500"
            style={{
              width: checkedTasks.length > 0 ? `${(completedCount / checkedTasks.length) * 100}%` : "0%",
            }}
          />
        </div>
      </div>

      {/* Topic Explanations */}
      <div className="space-y-4">
        <h2 className="font-headline text-xl font-semibold text-on-surface flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-coral-deep" />
          Topic Explanations
        </h2>

        {loadingExplanation ? (
          <div className="bg-surface rounded-3xl border border-paper-beige shadow-2xs p-10 text-center">
            <Loader2 className="w-8 h-8 text-coral-deep animate-spin mx-auto mb-3" />
            <p className="text-on-surface text-sm font-medium">
              AI is generating topic explanations...
            </p>
            <p className="text-secondary-text text-xs mt-1">This takes a few seconds</p>
          </div>
        ) : explanations.length === 0 ? (
          <div className="bg-surface rounded-3xl border border-paper-beige p-6 text-center text-secondary-text text-sm">
            No explanations available.
          </div>
        ) : (
          explanations.map((exp: any, i: number) => (
            <div
              key={i}
              className="bg-surface rounded-3xl border border-paper-beige shadow-2xs overflow-hidden"
            >
              <div className="px-6 py-4 bg-soft-peach/60 border-b border-paper-beige">
                <h3 className="font-headline text-lg font-semibold text-on-surface">
                  {exp.topic}
                </h3>
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <p className="text-xs font-label font-semibold text-secondary-text uppercase tracking-wider mb-1.5">
                    What is it?
                  </p>
                  <p className="text-sm text-on-surface leading-relaxed">{exp.what_is_it}</p>
                </div>

                <div>
                  <p className="text-xs font-label font-semibold text-secondary-text uppercase tracking-wider mb-2">
                    Key Concepts
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {exp.key_concepts?.map((concept: string, j: number) => (
                      <span
                        key={j}
                        className="px-3 py-1 bg-sage-green text-olive-deep text-xs font-label font-semibold rounded-full"
                      >
                        {concept}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-label font-semibold text-secondary-text uppercase tracking-wider mb-2">
                    Example
                  </p>
                  <div className="bg-on-background rounded-2xl p-4">
                    <p className="text-sm text-butter-yellow leading-relaxed font-mono whitespace-pre-wrap">
                      {exp.example}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-label font-semibold text-error uppercase tracking-wider mb-2">
                    Common Mistakes to Avoid
                  </p>
                  <ul className="space-y-2">
                    {exp.common_mistakes?.map((mistake: string, j: number) => (
                      <li key={j} className="flex items-start gap-2 text-sm text-on-surface-variant">
                        <span className="text-error font-bold mt-0.5 flex-shrink-0">✕</span>
                        {mistake}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-butter-yellow/80 border border-paper-beige rounded-2xl px-4 py-3 flex items-start gap-3">
                  <Lightbulb className="w-4 h-4 text-olive-deep flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-label font-semibold text-on-surface uppercase tracking-wider mb-1">
                      Exam Tip
                    </p>
                    <p className="text-sm text-on-surface-variant">{exp.exam_tips}</p>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-5">
          <div className="bg-surface rounded-3xl border border-paper-beige shadow-2xs p-6">
            <h3 className="font-headline text-lg font-semibold text-on-surface flex items-center mb-4">
              <BookOpen className="w-5 h-5 text-coral-deep mr-2" />
              Today's Topics
            </h3>
            <div className="space-y-2">
              {day.topics?.map((topic: string, i: number) => (
                <div
                  key={i}
                  className="flex items-center px-3.5 py-2 bg-surface-container rounded-xl"
                >
                  <span className="w-2 h-2 rounded-full bg-coral-deep mr-2.5 flex-shrink-0" />
                  <span className="text-sm font-medium text-on-surface">{topic}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-butter-yellow/70 rounded-3xl border border-paper-beige p-6">
            <h3 className="font-headline text-lg font-semibold text-on-surface flex items-center mb-3">
              <Lightbulb className="w-5 h-5 text-olive-deep mr-2" />
              Quick Tips
            </h3>
            <ul className="space-y-2 text-sm text-on-surface-variant">
              <li className="flex items-start gap-2">
                <span>•</span>Take a 10 min break every hour to stay focused.
              </li>
              <li className="flex items-start gap-2">
                <span>•</span>Write down key formulas or concepts as you study.
              </li>
              <li className="flex items-start gap-2">
                <span>•</span>After watching a video, explain it in your own words.
              </li>
              <li className="flex items-start gap-2">
                <span>•</span>Practice problems beat passive re-reading.
              </li>
            </ul>
          </div>

          <div className="bg-surface rounded-3xl border border-paper-beige shadow-2xs p-6">
            <h3 className="font-headline text-lg font-semibold text-on-surface flex items-center mb-4">
              <PlaySquare className="w-5 h-5 text-coral-deep mr-2" />
              Video Recommendations
            </h3>
            <div className="space-y-3.5">
              {day.youtube_recs?.map((rec: any, i: number) => (
                <a
                  key={i}
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(rec.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 group"
                >
                  <div className="w-8 h-8 bg-soft-peach rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-warm-coral transition-colors">
                    <PlaySquare className="w-4 h-4 text-coral-deep" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-on-surface group-hover:text-coral-deep transition-colors line-clamp-2">
                      {rec.title}
                    </p>
                    <p className="text-xs text-secondary-text mt-0.5">
                      {rec.channel} • {rec.duration}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-surface rounded-3xl border border-paper-beige shadow-2xs overflow-hidden">
            <div className="px-6 py-5 border-b border-paper-beige bg-surface-container-low">
              <h3 className="font-headline text-lg font-semibold text-on-surface">Task Checklist</h3>
              <p className="text-xs text-on-surface-variant mt-1">
                Check off tasks as you complete them
              </p>
            </div>

            <div className="divide-y divide-paper-beige/70">
              {day.tasks?.map((task: string, i: number) => (
                <div
                  key={i}
                  onClick={() => toggleTask(i)}
                  className="flex items-start gap-4 px-6 py-5 hover:bg-surface-container-low cursor-pointer transition-colors group"
                >
                  <div
                    className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                      checkedTasks[i]
                        ? "bg-olive-deep border-olive-deep"
                        : "border-outline group-hover:border-coral-deep"
                    }`}
                  >
                    {checkedTasks[i] && <CheckCircle2 className="w-3 h-3 text-white" />}
                  </div>
                  <span
                    className={`text-sm leading-relaxed transition-all ${
                      checkedTasks[i] ? "line-through text-secondary-text" : "text-on-surface"
                    }`}
                  >
                    {task}
                  </span>
                </div>
              ))}
            </div>

            {completedCount === checkedTasks.length && checkedTasks.length > 0 && (
              <div className="px-6 py-5 bg-sage-green/70 border-t border-paper-beige text-center">
                <p className="text-olive-deep font-semibold">All tasks completed for today!</p>
                {currentDay < day.totalDays && (
                  <Link
                    to={`/plan/${id}/day/${currentDay + 1}`}
                    className="inline-flex items-center mt-3 px-5 py-2 bg-olive-deep text-white text-sm font-label font-semibold rounded-full hover:opacity-90 transition-opacity"
                  >
                    Move to Day {currentDay + 1}
                    <ArrowRight className="w-4 h-4 ml-1.5" />
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
