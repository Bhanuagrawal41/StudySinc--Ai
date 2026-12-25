import { useState, type ChangeEvent } from "react";
import { useNavigate } from "react-router";
import { Sparkles, Loader2, FileUp, FileText, X } from "lucide-react";
import { motion } from "motion/react";
import { generatePlan, parsePdf, uploadNotes } from "../utils/api";

export function CreatePlan() {
  const navigate = useNavigate();
  const [isGenerating, setIsGenerating] = useState(false);
  const [statusText, setStatusText] = useState("Analyzing syllabus and optimizing schedule...");
  const [error, setError] = useState("");
  const [attachedFile, setAttachedFile] = useState<File | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setAttachedFile(file);
    e.target.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setError("");

    const form = e.target as HTMLFormElement;
    const syllabus = (form.elements.namedItem("syllabus") as HTMLTextAreaElement).value.trim();

    if (!syllabus && !attachedFile) {
      setError("Please enter your syllabus or attach a PDF/TXT file.");
      setIsGenerating(false);
      return;
    }

    try {
      let notesText = "";
      if (attachedFile) {
        setStatusText(`Reading ${attachedFile.name}...`);
        if (attachedFile.name.toLowerCase().endsWith(".pdf")) {
          const parsed = await parsePdf(attachedFile);
          notesText = parsed.text;
        } else {
          notesText = (await attachedFile.text()).slice(0, 20000);
        }
      }

      setStatusText("Crafting your personalized study schedule...");
      const plan = await generatePlan({
        subject: (form.elements.namedItem("subject") as HTMLInputElement).value,
        days: (form.elements.namedItem("days") as HTMLInputElement).value,
        hours: (form.elements.namedItem("hours") as HTMLInputElement).value,
        level: (form.elements.namedItem("level") as HTMLSelectElement).value,
        syllabus,
        notesText,
      });

      if (attachedFile) {
        setStatusText("Indexing your notes for AI Tutor Q&A...");
        await uploadNotes(plan.id, attachedFile).catch(() => {
          // Plan is already created; user can retry upload inside PlanView if needed
        });
      }

      navigate(`/plan/${plan.id}`);
    } catch (err) {
      setError((err as Error).message || "Failed to generate plan. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto pb-10">
      <div className="mb-7">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-soft-peach text-coral-deep font-label text-xs font-semibold mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          AI Study Generator
        </span>
        <h1 className="font-display text-3xl font-semibold text-on-background tracking-tight">
          Generate Study Plan
        </h1>
        <p className="text-on-surface-variant mt-1.5 text-sm md:text-base">
          Paste your syllabus or attach a PDF/TXT of your notes to create a tailored day-wise schedule.
        </p>
      </div>

      <div className="bg-surface rounded-3xl shadow-2xs border border-paper-beige p-6 md:p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label htmlFor="subject" className="block text-sm font-label font-semibold text-on-surface">
              Subject Name
            </label>
            <input
              type="text"
              id="subject"
              name="subject"
              required
              placeholder="e.g., Data Structures & Algorithms"
              className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-paper-beige text-on-surface placeholder:text-secondary-text focus:ring-2 focus:ring-warm-coral focus:border-warm-coral outline-none transition-all"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label htmlFor="days" className="block text-sm font-label font-semibold text-on-surface">
                Days Until Exam
              </label>
              <input
                type="number"
                id="days"
                name="days"
                required
                min="1"
                max="90"
                placeholder="e.g., 5"
                className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-paper-beige text-on-surface placeholder:text-secondary-text focus:ring-2 focus:ring-warm-coral focus:border-warm-coral outline-none transition-all"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="hours" className="block text-sm font-label font-semibold text-on-surface">
                Hours Per Day
              </label>
              <input
                type="number"
                id="hours"
                name="hours"
                required
                min="1"
                max="24"
                placeholder="e.g., 6"
                className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-paper-beige text-on-surface placeholder:text-secondary-text focus:ring-2 focus:ring-warm-coral focus:border-warm-coral outline-none transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="level" className="block text-sm font-label font-semibold text-on-surface">
              Current Understanding Level
            </label>
            <select
              id="level"
              name="level"
              className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-paper-beige text-on-surface focus:ring-2 focus:ring-warm-coral focus:border-warm-coral outline-none transition-all"
            >
              <option>Starting from scratch (Crash Course)</option>
              <option>Know the basics, need practice</option>
              <option>Confident, need quick review &amp; mocks</option>
            </select>
          </div>

          {/* Optional PDF / TXT / MD Attachment */}
          <div className="space-y-1.5">
            <span className="block text-sm font-label font-semibold text-on-surface">
              Attach Syllabus or Notes PDF <span className="text-secondary-text font-normal">(optional)</span>
            </span>

            {attachedFile ? (
              <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-sage-green/60 border border-paper-beige">
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="w-5 h-5 text-olive-deep flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-on-surface truncate">{attachedFile.name}</p>
                    <p className="text-xs text-on-surface-variant">
                      Will be parsed to tailor your plan &amp; indexed for AI Tutor Q&amp;A
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAttachedFile(null)}
                  aria-label="Remove attached file"
                  className="p-1.5 rounded-full text-on-surface-variant hover:bg-surface hover:text-error transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="block rounded-2xl border-2 border-dashed border-outline bg-surface-container-low hover:bg-surface-container transition-colors p-4 cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-soft-peach text-coral-deep flex items-center justify-center flex-shrink-0">
                    <FileUp className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-on-surface">
                      Attach a PDF, TXT, or MD file
                    </p>
                    <p className="text-xs text-secondary-text">
                      Text is extracted to tailor your schedule and saved to your plan&apos;s AI Tutor
                    </p>
                  </div>
                </div>
                <input
                  type="file"
                  accept=".pdf,.txt,.md"
                  onChange={handleFileChange}
                  disabled={isGenerating}
                  className="sr-only"
                />
              </label>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="syllabus" className="block text-sm font-label font-semibold text-on-surface">
              Syllabus / Topics to Cover{" "}
              {attachedFile && <span className="text-secondary-text font-normal">(optional when PDF attached)</span>}
            </label>
            <textarea
              id="syllabus"
              name="syllabus"
              rows={4}
              required={!attachedFile}
              placeholder="Paste your syllabus topics here (or attach a PDF above)..."
              className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-paper-beige text-on-surface placeholder:text-secondary-text focus:ring-2 focus:ring-warm-coral focus:border-warm-coral outline-none transition-all resize-y"
            />
            <p className="text-xs text-secondary-text">
              Tip: The more detailed the syllabus or attached PDF, the better the AI can prioritize high-weight topics.
            </p>
          </div>

          {error && (
            <div className="rounded-xl bg-error-container text-on-error-container px-4 py-3 text-sm">
              {error}
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={isGenerating}
              className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-warm-coral text-on-background font-label font-semibold hover:bg-soft-peach focus:ring-4 focus:ring-soft-peach transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-xs"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating Plan...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate AI Study Plan
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {isGenerating && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-on-background/20 backdrop-blur-xs z-50 flex items-center justify-center p-4"
        >
          <div className="bg-surface border border-paper-beige p-8 rounded-3xl shadow-xl max-w-sm w-full text-center space-y-4">
            <Loader2 className="w-10 h-10 text-coral-deep animate-spin mx-auto" />
            <h3 className="font-headline text-xl font-semibold text-on-surface">Crafting your plan...</h3>
            <p className="text-sm text-on-surface-variant">{statusText}</p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
