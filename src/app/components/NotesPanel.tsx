import { useState, type ChangeEvent, type FormEvent } from "react";
import { FileUp, Loader2, Send, Sparkles, BookMarked } from "lucide-react";
import { uploadNotes, askNotes, type NotesAnswer } from "../utils/api";

export function NotesPanel({ planId }: { planId: string }) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [isError, setIsError] = useState(false);
  const [question, setQuestion] = useState("");
  const [askedQuestion, setAskedQuestion] = useState("");
  const [result, setResult] = useState<NotesAnswer | null>(null);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setStatus("");
    setIsError(false);
    try {
      await action();
    } catch (err) {
      setIsError(true);
      setStatus((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    run(async () => {
      const { source, chunks } = await uploadNotes(planId, file);
      setStatus(`Uploaded & indexed ${source} (${chunks} sections)`);
    }).finally(() => {
      input.value = "";
    });
  };

  const handleAsk = (e: FormEvent) => {
    e.preventDefault();
    const q = question.trim();
    if (!q) return;
    run(async () => {
      setResult(null);
      setAskedQuestion(q);
      setResult(await askNotes(planId, q));
    });
  };

  return (
    <div className="bg-surface rounded-3xl border border-paper-beige shadow-2xs p-6 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-sage-green flex items-center justify-center text-olive-deep">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-headline text-lg font-semibold text-on-surface">
              Syncy — AI Notes Tutor
            </h3>
            <p className="text-xs text-on-surface-variant">
              Upload PDF, TXT, or MD notes and ask questions grounded in your material
            </p>
          </div>
        </div>
      </div>

      {/* Dashed Source Material Upload */}
      <label className="block rounded-2xl border-2 border-dashed border-outline bg-surface-container-low hover:bg-surface-container transition-colors p-4 cursor-pointer">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-soft-peach text-coral-deep flex items-center justify-center flex-shrink-0">
            <FileUp className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-on-surface">
              Upload study notes (.pdf, .txt, .md)
            </p>
            <p className="text-xs text-secondary-text">
              Text is chunked and indexed with embeddings for cited answers
            </p>
          </div>
        </div>
        <input
          type="file"
          accept=".pdf,.txt,.md"
          onChange={handleFile}
          disabled={busy}
          className="sr-only"
        />
      </label>

      {status && (
        <p
          className={`text-xs font-medium px-3.5 py-2 rounded-xl ${
            isError
              ? "bg-error-container text-on-error-container"
              : "bg-sage-green/70 text-olive-deep"
          }`}
        >
          {status}
        </p>
      )}

      {/* Tutor Response */}
      {result && (
        <div className="space-y-3 pt-1">
          {askedQuestion && (
            <div className="rounded-2xl bg-soft-peach/70 px-4 py-3 text-sm text-on-surface">
              <span className="block text-[11px] font-label font-semibold uppercase tracking-wider text-coral-deep mb-1">
                You asked
              </span>
              {askedQuestion}
            </div>
          )}

          <div className="rounded-2xl bg-surface-container-low border border-paper-beige p-4 space-y-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-label font-semibold text-olive-deep">
              <BookMarked className="w-3.5 h-3.5" />
              Syncy Tutor
            </span>
            <p className="text-sm text-on-surface leading-relaxed whitespace-pre-wrap">
              {result.answer}
            </p>

            {result.sources.length > 0 && (
              <div className="pt-2 border-t border-paper-beige/80 space-y-1.5">
                <p className="text-[11px] font-label font-semibold uppercase tracking-wider text-secondary-text">
                  Sources
                </p>
                {result.sources.map((s, i) => (
                  <div
                    key={i}
                    className="rounded-xl bg-surface border border-paper-beige px-3 py-2 text-xs text-on-surface-variant"
                  >
                    <span className="font-label font-semibold text-coral-deep">
                      [{i + 1}] {s.source}:
                    </span>{" "}
                    <span className="line-clamp-2">{s.preview}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Question Input */}
      <form
        onSubmit={handleAsk}
        className="flex items-center gap-2 rounded-full bg-surface-container-low border border-paper-beige p-1.5 pl-4"
      >
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          required
          placeholder="Ask Syncy a question about your notes..."
          className="flex-1 bg-transparent text-sm text-on-surface placeholder:text-secondary-text outline-none"
        />
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-coral-deep text-white text-xs font-label font-semibold hover:opacity-90 transition-opacity disabled:opacity-60"
        >
          {busy ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              Ask
              <Send className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
