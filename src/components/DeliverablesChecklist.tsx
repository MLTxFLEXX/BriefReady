"use client";

import { useState, type FormEvent } from "react";
import type { DeliverableTask } from "@/types/brief";
import { CheckSquare, Plus, Trash2 } from "lucide-react";

interface DeliverablesChecklistProps {
  checklist: DeliverableTask[];
  onToggleChecked: (id: string) => void;
  onToggleConfirmed: (id: string) => void;
  onUpdateLabel: (id: string, label: string) => void;
  onDeleteTask: (id: string) => void;
  onAddTask: (label: string) => void;
}

export function DeliverablesChecklist({
  checklist,
  onToggleChecked,
  onToggleConfirmed,
  onUpdateLabel,
  onDeleteTask,
  onAddTask,
}: DeliverablesChecklistProps) {
  const [newLabel, setNewLabel] = useState("");

  const checkedCount = checklist.filter((t) => t.checked).length;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newLabel.trim();
    if (!trimmed) return;
    onAddTask(trimmed);
    setNewLabel("");
  };

  return (
    <section
      aria-label="Deliverables Checklist"
      className="card-surface overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] font-bold text-accent-400">04.</span>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-400">
            <CheckSquare className="h-4 w-4" />
          </span>
          <h2 className="font-heading text-base font-bold tracking-tight text-ink">
            Interactive Deliverables Checklist
          </h2>
        </div>
        <span className="rounded-full border border-line bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-ink-soft">
          {checkedCount} of {checklist.length} checked
        </span>
      </div>

      <div className="space-y-2.5 px-5 py-5">
        {checklist.length === 0 ? (
          <p className="py-2 text-xs text-ink-soft">
            No deliverables added yet. Use the form below to add scope items.
          </p>
        ) : (
          <ul className="space-y-2">
            {checklist.map((task) => (
              <li
                key={task.id}
                className="flex flex-wrap items-center gap-2.5 rounded-xl border border-line bg-white/[0.03] p-2.5 sm:flex-nowrap"
              >
                <input
                  type="checkbox"
                  checked={task.checked}
                  onChange={() => onToggleChecked(task.id)}
                  aria-label={`Mark "${task.label}" complete`}
                  className="h-4 w-4 shrink-0 cursor-pointer rounded accent-accent-400"
                />

                <input
                  type="text"
                  value={task.label}
                  onChange={(e) => onUpdateLabel(task.id, e.target.value)}
                  aria-label="Edit deliverable item"
                  className={`min-w-[180px] flex-1 rounded-lg border border-line bg-navy-950/60 px-2.5 py-1.5 text-sm focus:border-accent-400 focus:outline-none focus:ring-2 focus:ring-accent/30 ${
                    task.checked ? "text-ink-soft line-through" : "text-ink"
                  }`}
                />

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onToggleConfirmed(task.id)}
                    title="Toggle Confirmed / To be confirmed status"
                    className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors ${
                      task.confirmed
                        ? "border-emerald-400/30 bg-emerald-400/15 text-emerald-300 hover:bg-emerald-400/25"
                        : "border-amber-400/30 bg-amber-400/15 text-amber-300 hover:bg-amber-400/25"
                    }`}
                  >
                    {task.confirmed ? "Confirmed" : "To be confirmed"}
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    aria-label={`Remove "${task.label}"`}
                    className="rounded-full p-1.5 text-ink-soft transition-colors hover:bg-rose-400/15 hover:text-rose-300"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={handleSubmit} className="flex gap-2 pt-1">
          <input
            type="text"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="Add a deliverable or scoping task..."
            className="flex-1 rounded-full border border-line bg-navy-950/60 px-4 py-2 text-sm text-ink placeholder:text-ink-soft/70 focus:border-accent-400 focus:outline-none focus:ring-2 focus:ring-accent/30"
          />
          <button
            type="submit"
            disabled={!newLabel.trim()}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Item
          </button>
        </form>
      </div>
    </section>
  );
}
