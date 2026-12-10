"use client";

import { useState, useSyncExternalStore } from "react";
import type { BriefFields, BriefReviewResult } from "@/types/brief";
import { SAMPLE_REQUESTS, type SampleRequest } from "@/lib/samples";
import { analyzeBriefLocally } from "@/lib/fallbackAnalyzer";
import {
  formatClientQuestionsText,
  formatFullBriefText,
} from "@/lib/formatExport";
import { QuotedRequest } from "@/components/QuotedRequest";
import {
  AuditColumns,
  type AuditColumnFocus,
} from "@/components/AuditColumns";
import { EditableBrief } from "@/components/EditableBrief";
import { DeliverablesChecklist } from "@/components/DeliverablesChecklist";
import { ClientQuestions } from "@/components/ClientQuestions";
import {
  AlertCircle,
  Check,
  ClipboardCopy,
  Copy,
  Eraser,
  Loader2,
  Play,
  RotateCcw,
} from "lucide-react";

const STORAGE_KEY = "briefready:workspace:v1";
const MAX_CHARS = 8000;

interface PersistedWorkspace {
  inputText: string;
  analyzedText: string;
  result: BriefReviewResult;
}

const DEFAULT_SAMPLE = SAMPLE_REQUESTS[0];
const DEFAULT_WORKSPACE: PersistedWorkspace = {
  inputText: DEFAULT_SAMPLE.text,
  analyzedText: DEFAULT_SAMPLE.text,
  result: analyzeBriefLocally(DEFAULT_SAMPLE.text),
};

const listeners = new Set<() => void>();
let cachedSnapshot: PersistedWorkspace | null = null;

function readWorkspaceSnapshot(): PersistedWorkspace {
  if (cachedSnapshot) return cachedSnapshot;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<PersistedWorkspace>;
      if (
        typeof parsed.inputText === "string" &&
        typeof parsed.analyzedText === "string" &&
        parsed.result &&
        parsed.result.draftBrief
      ) {
        cachedSnapshot = {
          inputText: parsed.inputText,
          analyzedText: parsed.analyzedText,
          result: parsed.result,
        };
        return cachedSnapshot;
      }
    }
  } catch {
    // Ignore malformed browser storage
  }
  cachedSnapshot = DEFAULT_WORKSPACE;
  return cachedSnapshot;
}

function subscribeWorkspace(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getServerWorkspaceSnapshot(): PersistedWorkspace {
  return DEFAULT_WORKSPACE;
}

function updateWorkspaceStore(
  updater: (prev: PersistedWorkspace) => PersistedWorkspace
) {
  const next = updater(readWorkspaceSnapshot());
  cachedSnapshot = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  listeners.forEach((listener) => listener());
}

export function BriefWorkspace() {
  const workspace = useSyncExternalStore(
    subscribeWorkspace,
    readWorkspaceSnapshot,
    getServerWorkspaceSnapshot
  );
  const { inputText, analyzedText, result } = workspace;

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hoveredAuditId, setHoveredAuditId] = useState<string | null>(null);
  const [selectedAuditId, setSelectedAuditId] = useState<string | null>(null);
  const [focusedColumn, setFocusedColumn] =
    useState<AuditColumnFocus>("all");
  const [copiedBrief, setCopiedBrief] = useState<boolean>(false);
  const [copiedQuestions, setCopiedQuestions] = useState<boolean>(false);

  const activeAuditId = hoveredAuditId ?? selectedAuditId;
  const isDirty = inputText.trim() !== analyzedText.trim();

  function updateResult(updater: (prev: BriefReviewResult) => BriefReviewResult) {
    updateWorkspaceStore((prev) => ({
      ...prev,
      result: updater(prev.result),
    }));
  }

  async function runAudit(textToAudit: string) {
    const trimmed = textToAudit.trim();
    if (trimmed.length < 10) {
      setErrorMessage(
        "Please paste at least 10 characters from a client request before auditing."
      );
      return;
    }

    setErrorMessage(null);
    setIsLoading(true);
    setHoveredAuditId(null);
    setSelectedAuditId(null);

    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed }),
      });

      const data = (await res.json()) as {
        result?: BriefReviewResult;
        error?: string;
      };

      if (!res.ok || !data.result) {
        setErrorMessage(
          data.error || "Could not complete the audit. Please try again."
        );
        return;
      }

      const nextResult = data.result;
      updateWorkspaceStore((prev) => ({
        ...prev,
        analyzedText: trimmed,
        result: nextResult,
      }));
    } catch {
      setErrorMessage("Network error while auditing request. Please retry.");
    } finally {
      setIsLoading(false);
    }
  }

  function handleSelectSample(sample: SampleRequest) {
    updateWorkspaceStore((prev) => ({
      ...prev,
      inputText: sample.text,
    }));
    void runAudit(sample.text);
  }

  function handleClear() {
    updateWorkspaceStore((prev) => ({
      ...prev,
      inputText: "",
    }));
    setErrorMessage(null);
    setHoveredAuditId(null);
    setSelectedAuditId(null);
  }

  function handleResetDefault() {
    updateWorkspaceStore(() => ({
      inputText: DEFAULT_SAMPLE.text,
      analyzedText: DEFAULT_SAMPLE.text,
      result: analyzeBriefLocally(DEFAULT_SAMPLE.text),
    }));
    setErrorMessage(null);
    setHoveredAuditId(null);
    setSelectedAuditId(null);
  }

  function handleChangeBriefField(key: keyof BriefFields, value: string) {
    updateResult((prev) => ({
      ...prev,
      draftBrief: {
        ...prev.draftBrief,
        [key]: value,
      },
    }));
  }

  function handleToggleChecklistChecked(id: string) {
    updateResult((prev) => ({
      ...prev,
      checklist: prev.checklist.map((t) =>
        t.id === id ? { ...t, checked: !t.checked } : t
      ),
    }));
  }

  function handleToggleChecklistConfirmed(id: string) {
    updateResult((prev) => ({
      ...prev,
      checklist: prev.checklist.map((t) =>
        t.id === id ? { ...t, confirmed: !t.confirmed } : t
      ),
    }));
  }

  function handleUpdateChecklistLabel(id: string, label: string) {
    updateResult((prev) => ({
      ...prev,
      checklist: prev.checklist.map((t) =>
        t.id === id ? { ...t, label } : t
      ),
    }));
  }

  function handleDeleteChecklistTask(id: string) {
    updateResult((prev) => ({
      ...prev,
      checklist: prev.checklist.filter((t) => t.id !== id),
    }));
  }

  function handleAddChecklistTask(label: string) {
    updateResult((prev) => ({
      ...prev,
      checklist: [
        ...prev.checklist,
        {
          id: `task-${Date.now()}`,
          label,
          confirmed: false,
          checked: false,
        },
      ],
    }));
  }

  function handleUpdateQuestion(id: string, question: string) {
    updateResult((prev) => ({
      ...prev,
      clientQuestions: prev.clientQuestions.map((q) =>
        q.id === id ? { ...q, question } : q
      ),
    }));
  }

  function handleToggleQuestionPriority(id: string) {
    updateResult((prev) => ({
      ...prev,
      clientQuestions: prev.clientQuestions.map((q) =>
        q.id === id
          ? { ...q, priority: q.priority === "High" ? "Medium" : "High" }
          : q
      ),
    }));
  }

  function handleDeleteQuestion(id: string) {
    updateResult((prev) => ({
      ...prev,
      clientQuestions: prev.clientQuestions.filter((q) => q.id !== id),
    }));
  }

  function handleAddQuestion(question: string) {
    updateResult((prev) => ({
      ...prev,
      clientQuestions: [
        ...prev.clientQuestions,
        {
          id: `question-${Date.now()}`,
          priority: "Medium",
          question,
          linkedGap: "Custom Scope Check",
        },
      ],
    }));
  }

  async function copyToClipboard(text: string, kind: "brief" | "questions") {
    try {
      await navigator.clipboard.writeText(text);
      if (kind === "brief") {
        setCopiedBrief(true);
        setTimeout(() => setCopiedBrief(false), 2000);
      } else {
        setCopiedQuestions(true);
        setTimeout(() => setCopiedQuestions(false), 2000);
      }
    } catch {
      setErrorMessage("Clipboard access failed. You can select and copy manually.");
    }
  }

  function handleCopyQuestions() {
    const formatted = formatClientQuestionsText(result.clientQuestions);
    void copyToClipboard(formatted, "questions");
  }

  function handleCopyFullBrief() {
    const formatted = formatFullBriefText({
      originalRequest: analyzedText,
      draftBrief: result.draftBrief,
      checklist: result.checklist,
      clientQuestions: result.clientQuestions,
    });
    void copyToClipboard(formatted, "brief");
  }

  return (
    <>
      {/* HERO + INPUT */}
      <section aria-labelledby="workspace-title" className="hero-surface text-white">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-14">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 eyebrow text-accent-400">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-400" />
              Client Request Scope Audit
            </span>
            <h1
              id="workspace-title"
              className="mt-4 font-heading text-3xl sm:text-[2.75rem] font-bold leading-[1.06] tracking-tight text-white"
            >
              Paste the client&apos;s message.
              <br className="hidden sm:block" /> See what they never decided.
            </h1>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-white/60 max-w-xl">
              Paste a client message to separate confirmed facts from vague
              wording and missing decisions.
            </p>
          </div>

          <div className="mt-9 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Input card */}
            <div className="lg:col-span-8 rounded-3xl border border-white/12 bg-white/[0.06] p-4 sm:p-5 backdrop-blur-sm">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="client-request-textarea"
                  className="flex items-center gap-2 eyebrow text-white/55"
                >
                  <span className="font-mono text-[11px] text-white/35">01</span>
                  Original Client Request
                </label>
                <button
                  type="button"
                  onClick={handleResetDefault}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-2.5 py-1 text-[11px] font-medium text-white/60 transition-colors hover:border-white/25 hover:text-white"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset sample
                </button>
              </div>

              <textarea
                id="client-request-textarea"
                rows={7}
                maxLength={MAX_CHARS}
                value={inputText}
                onChange={(e) => {
                  const nextText = e.target.value;
                  updateWorkspaceStore((prev) => ({
                    ...prev,
                    inputText: nextText,
                  }));
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="Paste any messy client email, WhatsApp message, or job post here..."
                className="w-full resize-y rounded-2xl border border-white/12 bg-navy-950/50 p-4 text-sm leading-relaxed text-white placeholder:text-white/30 focus:border-accent-400 focus:outline-none focus:ring-2 focus:ring-accent/40"
              />

              <div className="mt-2 flex items-center justify-between text-[11px] text-white/40">
                <span>
                  {inputText.length} / {MAX_CHARS} characters
                </span>
                {isDirty && (
                  <span className="font-medium text-amber-300">
                    Edited since last audit
                  </span>
                )}
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="mt-3 flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 p-2.5 text-xs text-rose-100"
                >
                  <AlertCircle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void runAudit(inputText)}
                  disabled={isLoading || inputText.trim().length < 10}
                  className="inline-flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white shadow-[0_14px_30px_-14px_rgba(54,82,240,0.9)] transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Auditing Request...
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      Audit Request
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleClear}
                  disabled={isLoading || inputText.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-3 text-xs font-semibold text-white/70 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  Clear
                </button>
              </div>
            </div>

            {/* Sample picker */}
            <div className="lg:col-span-4 rounded-3xl border border-white/12 bg-white/[0.04] p-4 sm:p-5">
              <div className="eyebrow text-white/45">
                One-Click Sample Requests
              </div>
              <div className="mt-3 space-y-2">
                {SAMPLE_REQUESTS.map((sample) => {
                  const isCurrent = inputText.trim() === sample.text.trim();
                  return (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => handleSelectSample(sample)}
                      disabled={isLoading}
                      className={`w-full rounded-xl border px-3.5 py-3 text-left text-xs transition-colors ${
                        isCurrent
                          ? "border-accent-400/70 bg-white/15 text-white"
                          : "border-white/10 bg-white/[0.04] text-white/75 hover:border-white/25 hover:bg-white/10"
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate font-semibold">
                          {sample.label}
                        </span>
                        <span className="text-[11px] text-white/40">
                          {sample.channel}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WORKSPACE RESULTS */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT: quoted original request */}
          <div className="lg:col-span-5 lg:sticky lg:top-20">
            <QuotedRequest
              originalRequest={analyzedText}
              confirmed={result.confirmed}
              unclear={result.unclear}
              activeAuditId={activeAuditId}
              selectedAuditId={selectedAuditId}
              onHoverAuditId={setHoveredAuditId}
              onSelectAuditId={setSelectedAuditId}
            />
          </div>

          {/* RIGHT: audit, brief, checklist, questions */}
          <div className="lg:col-span-7 space-y-5">
            {/* Summary + export actions */}
            <div className="card-surface flex flex-wrap items-center justify-between gap-4 px-5 py-4">
              <div className="flex items-center divide-x divide-line">
                <div className="pr-4">
                  <div className="font-heading text-2xl font-bold leading-none text-emerald-400">
                    {result.confirmed.length}
                  </div>
                  <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
                    Confirmed
                  </div>
                </div>
                <div className="px-4">
                  <div className="font-heading text-2xl font-bold leading-none text-amber-300">
                    {result.unclear.length}
                  </div>
                  <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
                    Unclear
                  </div>
                </div>
                <div className="pl-4">
                  <div className="font-heading text-2xl font-bold leading-none text-rose-400">
                    {result.missing.length}
                  </div>
                  <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
                    Missing
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 hidden text-xs text-ink-soft sm:inline">
                  {result.clientQuestions.length} client{" "}
                  {result.clientQuestions.length === 1 ? "question" : "questions"}{" "}
                  ready
                </span>
                <button
                  type="button"
                  onClick={handleCopyQuestions}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/5 px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-white/10"
                >
                  {copiedQuestions ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-accent-400" />
                      Copied Questions
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-ink-soft" />
                      Copy Questions
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleCopyFullBrief}
                  className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-dark"
                >
                  {copiedBrief ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Copied Full Brief
                    </>
                  ) : (
                    <>
                      <ClipboardCopy className="w-3.5 h-3.5" />
                      Copy Full Brief
                    </>
                  )}
                </button>
              </div>
            </div>

            <AuditColumns
              confirmed={result.confirmed}
              unclear={result.unclear}
              missing={result.missing}
              focusedColumn={focusedColumn}
              onChangeFocusedColumn={setFocusedColumn}
              activeAuditId={activeAuditId}
              selectedAuditId={selectedAuditId}
              onHoverAuditId={setHoveredAuditId}
              onSelectAuditId={setSelectedAuditId}
            />

            <EditableBrief
              draftBrief={result.draftBrief}
              onChangeField={handleChangeBriefField}
            />

            <DeliverablesChecklist
              checklist={result.checklist}
              onToggleChecked={handleToggleChecklistChecked}
              onToggleConfirmed={handleToggleChecklistConfirmed}
              onUpdateLabel={handleUpdateChecklistLabel}
              onDeleteTask={handleDeleteChecklistTask}
              onAddTask={handleAddChecklistTask}
            />

            <ClientQuestions
              questions={result.clientQuestions}
              copiedQuestions={copiedQuestions}
              onCopyQuestions={handleCopyQuestions}
              onUpdateQuestion={handleUpdateQuestion}
              onTogglePriority={handleToggleQuestionPriority}
              onDeleteQuestion={handleDeleteQuestion}
              onAddQuestion={handleAddQuestion}
            />
          </div>
        </div>
      </main>
    </>
  );
}
