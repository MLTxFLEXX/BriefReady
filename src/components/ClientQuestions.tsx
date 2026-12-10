"use client";

import { useState, type FormEvent } from "react";
import type { ClientQuestion } from "@/types/brief";
import { Check, Copy, MessageSquare, Plus, Trash2 } from "lucide-react";

interface ClientQuestionsProps {
  questions: ClientQuestion[];
  copiedQuestions: boolean;
  onCopyQuestions: () => void;
  onUpdateQuestion: (id: string, question: string) => void;
  onTogglePriority: (id: string) => void;
  onDeleteQuestion: (id: string) => void;
  onAddQuestion: (question: string) => void;
}

export function ClientQuestions({
  questions,
  copiedQuestions,
  onCopyQuestions,
  onUpdateQuestion,
  onTogglePriority,
  onDeleteQuestion,
  onAddQuestion,
}: ClientQuestionsProps) {
  const [newQuestion, setNewQuestion] = useState("");

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newQuestion.trim();
    if (!trimmed) return;
    onAddQuestion(trimmed);
    setNewQuestion("");
  };

  return (
    <section
      aria-label="Prioritized Client Questions"
      className="card-surface overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] font-bold text-accent-400">05.</span>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-400">
            <MessageSquare className="h-4 w-4" />
          </span>
          <h2 className="font-heading text-base font-bold tracking-tight text-ink">
            Prioritized Client Questions
          </h2>
        </div>

        <button
          type="button"
          onClick={onCopyQuestions}
          className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-accent-dark"
        >
          {copiedQuestions ? (
            <>
              <Check className="w-3.5 h-3.5" />
              Copied Questions
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Copy Questions
            </>
          )}
        </button>
      </div>

      <div className="space-y-3 px-5 py-5">
        {questions.length === 0 ? (
          <p className="py-2 text-xs text-ink-soft">
            No open questions remaining. Add one below if you still need client
            sign-off on a detail.
          </p>
        ) : (
          <ol className="space-y-2.5">
            {questions.map((q, idx) => (
              <li
                key={q.id}
                className="space-y-2 rounded-xl border border-line bg-white/[0.03] p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-accent-400">
                      Q{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => onTogglePriority(q.id)}
                      title="Click to switch priority between High and Medium"
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors ${
                        q.priority === "High"
                          ? "border-rose-400/30 bg-rose-400/15 text-rose-300 hover:bg-rose-400/25"
                          : "border-amber-400/30 bg-amber-400/15 text-amber-300 hover:bg-amber-400/25"
                      }`}
                    >
                      {q.priority} Priority
                    </button>
                    <span className="rounded-full border border-line bg-white/5 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-soft">
                      {q.linkedGap}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteQuestion(q.id)}
                    aria-label="Remove question"
                    className="rounded-full p-1 text-ink-soft transition-colors hover:bg-rose-400/15 hover:text-rose-300"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <textarea
                  rows={2}
                  value={q.question}
                  onChange={(e) => onUpdateQuestion(q.id, e.target.value)}
                  aria-label={`Edit client question ${idx + 1}`}
                  className="w-full resize-y rounded-xl border border-line bg-navy-950/60 px-3 py-2 text-sm text-ink focus:border-accent-400 focus:outline-none focus:ring-2 focus:ring-accent/30"
                />
              </li>
            ))}
          </ol>
        )}

        <form onSubmit={handleAdd} className="flex gap-2 pt-1">
          <input
            type="text"
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            placeholder="Add another question for the client..."
            className="flex-1 rounded-full border border-line bg-navy-950/60 px-4 py-2 text-sm text-ink placeholder:text-ink-soft/70 focus:border-accent-400 focus:outline-none focus:ring-2 focus:ring-accent/30"
          />
          <button
            type="submit"
            disabled={!newQuestion.trim()}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Question
          </button>
        </form>
      </div>
    </section>
  );
}
