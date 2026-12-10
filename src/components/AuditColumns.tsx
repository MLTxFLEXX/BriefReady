"use client";

import type { AuditItem } from "@/types/brief";
import {
  AlertTriangle,
  ArrowDownRight,
  CheckCircle2,
  Columns3,
  HelpCircle,
  Maximize2,
  Minimize2,
} from "lucide-react";

export type AuditColumnFocus = "all" | "confirmed" | "unclear" | "missing";

interface AuditColumnsProps {
  confirmed: AuditItem[];
  unclear: AuditItem[];
  missing: AuditItem[];
  focusedColumn: AuditColumnFocus;
  onChangeFocusedColumn: (col: AuditColumnFocus) => void;
  activeAuditId: string | null;
  selectedAuditId: string | null;
  onHoverAuditId: (id: string | null) => void;
  onSelectAuditId: (id: string | null) => void;
  onInspectMissingItem?: (item: AuditItem) => void;
}

export function AuditColumns({
  confirmed,
  unclear,
  missing,
  focusedColumn,
  onChangeFocusedColumn,
  activeAuditId,
  selectedAuditId,
  onHoverAuditId,
  onSelectAuditId,
  onInspectMissingItem,
}: AuditColumnsProps) {
  const toggleFocus = (col: Exclude<AuditColumnFocus, "all">) => {
    onChangeFocusedColumn(focusedColumn === col ? "all" : col);
  };

  const renderInteractiveCard = (
    item: AuditItem,
    variant: "confirmed" | "unclear"
  ) => {
    const isActive = activeAuditId === item.id;
    const isSelected = selectedAuditId === item.id;

    const palette =
      variant === "confirmed"
        ? isActive
          ? "border-emerald-400/60 bg-emerald-400/15 ring-2 ring-emerald-400/30"
          : "border-line bg-white/[0.03] hover:border-emerald-400/40 hover:bg-emerald-400/10"
        : isActive
          ? "border-amber-400/60 bg-amber-400/15 ring-2 ring-amber-400/30"
          : "border-line bg-white/[0.03] hover:border-amber-400/40 hover:bg-amber-400/10";

    const tagPalette =
      variant === "confirmed"
        ? "border-emerald-400/30 bg-emerald-400/15 text-emerald-300"
        : "border-amber-400/30 bg-amber-400/15 text-amber-300";

    return (
      <button
        key={item.id}
        type="button"
        onMouseEnter={() => onHoverAuditId(item.id)}
        onMouseLeave={() => onHoverAuditId(null)}
        onClick={() => onSelectAuditId(isSelected ? null : item.id)}
        className={`w-full cursor-pointer rounded-xl border p-3 text-left transition-colors ${palette}`}
      >
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span
            className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] ${tagPalette}`}
          >
            {item.category}
          </span>
          {isSelected && (
            <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-soft">
              Pinned
            </span>
          )}
        </div>
        <p className="text-xs font-medium leading-relaxed text-ink">
          {item.point}
        </p>
        {item.quote && (
          <p className="mt-2 rounded-lg border border-line bg-white/[0.06] px-2 py-1 font-mono text-[11px] text-ink/80 break-words">
            &ldquo;{item.quote}&rdquo;
          </p>
        )}
        {item.reason && (
          <p className="mt-1.5 text-[11px] leading-snug text-ink-soft">
            {item.reason}
          </p>
        )}
      </button>
    );
  };

  const renderMissingCard = (item: AuditItem) => {
    const isSelected = selectedAuditId === item.id;

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => {
          onSelectAuditId(isSelected ? null : item.id);
          if (!isSelected && onInspectMissingItem) {
            onInspectMissingItem(item);
          }
        }}
        className={`w-full cursor-pointer rounded-xl border p-3 text-left transition-colors ${
          isSelected
            ? "border-rose-400/60 bg-rose-400/15 ring-2 ring-rose-400/30"
            : "border-line bg-white/[0.03] hover:border-rose-400/40 hover:bg-rose-400/10"
        }`}
      >
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="inline-block rounded-full border border-rose-400/30 bg-rose-400/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-rose-300">
            {item.category}
          </span>
          <span className="inline-flex items-center gap-0.5 text-[10px] font-medium uppercase tracking-[0.08em] text-rose-300">
            Open gap
            <ArrowDownRight className="w-3 h-3" />
          </span>
        </div>
        <p className="text-xs font-medium leading-relaxed text-ink">
          {item.point}
        </p>
        {item.reason && (
          <p className="mt-1.5 text-[11px] leading-snug text-ink-soft">
            {item.reason}
          </p>
        )}
      </button>
    );
  };

  const isSingleColumn = focusedColumn !== "all";
  const showConfirmed = focusedColumn === "all" || focusedColumn === "confirmed";
  const showUnclear = focusedColumn === "all" || focusedColumn === "unclear";
  const showMissing = focusedColumn === "all" || focusedColumn === "missing";

  const columnHeader = (
    key: Exclude<AuditColumnFocus, "all">,
    label: string,
    sub: string,
    Icon: typeof CheckCircle2,
    tone: "emerald" | "amber" | "rose",
    count: number
  ) => {
    const isFocused = focusedColumn === key;
    const styles = {
      emerald: {
        active: "bg-emerald-600 text-white",
        idle: "text-ink hover:bg-white/5",
        iconOn: "bg-white/20 text-white",
        iconOff: "bg-emerald-600 text-white",
        countOn: "border-white/30 bg-white/20 text-white",
        countOff: "border-white/15 bg-white/5 text-ink",
      },
      amber: {
        active: "bg-amber-500 text-slate-950",
        idle: "text-ink hover:bg-white/5",
        iconOn: "bg-slate-950/15 text-slate-950",
        iconOff: "bg-amber-500 text-slate-950",
        countOn: "border-slate-950/20 bg-white text-amber-950",
        countOff: "border-white/15 bg-white/5 text-ink",
      },
      rose: {
        active: "bg-rose-600 text-white",
        idle: "text-ink hover:bg-white/5",
        iconOn: "bg-white/20 text-white",
        iconOff: "bg-rose-600 text-white",
        countOn: "border-white/30 bg-white/20 text-white",
        countOff: "border-white/15 bg-white/5 text-ink",
      },
    }[tone];

    return (
      <button
        type="button"
        onClick={() => toggleFocus(key)}
        aria-pressed={isFocused}
        className={`flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-3 text-left transition-colors ${
          isFocused ? styles.active : styles.idle
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
              isFocused ? styles.iconOn : styles.iconOff
            }`}
          >
            <Icon className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h3 className="font-heading text-sm font-bold leading-tight tracking-tight">
              {label}
            </h3>
            <div
              className={`truncate text-[11px] font-medium ${
                isFocused ? "text-white/75" : "text-ink-soft"
              }`}
            >
              {isFocused ? "Focused view (click to reset)" : sub}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span
            className={`rounded-full border px-2 py-0.5 font-mono text-xs font-bold ${
              isFocused ? styles.countOn : styles.countOff
            }`}
          >
            {count}
          </span>
          {isFocused ? (
            <Minimize2 className="h-3.5 w-3.5 opacity-90" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5 opacity-50" />
          )}
        </div>
      </button>
    );
  };

  return (
    <section
      id="scope-audit"
      aria-label="Three-Column Scope Audit"
      className="card-surface overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] font-bold text-accent-400">02.</span>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-400">
            <Columns3 className="h-4 w-4" />
          </span>
          <h2 className="font-heading text-base font-bold tracking-tight text-ink">
            Three-Column Scope Audit
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {isSingleColumn ? (
            <button
              type="button"
              onClick={() => onChangeFocusedColumn("all")}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-white/5 px-3 py-1 text-[11px] font-semibold text-ink transition-colors hover:bg-white/10"
            >
              Show All 3 Columns
            </button>
          ) : (
            <span className="hidden max-w-[240px] text-[11px] leading-snug text-ink-soft sm:inline">
              Click any column title to focus, or hover badges to highlight quotes
            </span>
          )}
        </div>
      </div>

      <div
        className={`grid gap-3.5 px-5 py-5 ${
          isSingleColumn ? "grid-cols-1" : "grid-cols-1 md:grid-cols-3"
        }`}
      >
        {/* Column 1: Confirmed */}
        {showConfirmed && (
          <div className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
            <span className="block h-1 w-full bg-emerald-500" />
            {columnHeader(
              "confirmed",
              "Confirmed",
              "Verified client facts",
              CheckCircle2,
              "emerald",
              confirmed.length
            )}
            <div className="flex-1 border-t border-line p-3">
              {confirmed.length === 0 ? (
                <p className="py-2 text-xs text-ink-soft">
                  No concrete verbatim requirements confirmed yet.
                </p>
              ) : (
                <div
                  className={`grid gap-2 ${
                    isSingleColumn ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
                  }`}
                >
                  {confirmed.map((item) =>
                    renderInteractiveCard(item, "confirmed")
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Column 2: Unclear */}
        {showUnclear && (
          <div className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
            <span className="block h-1 w-full bg-amber-400" />
            {columnHeader(
              "unclear",
              "Unclear",
              "Vague wording flagged",
              AlertTriangle,
              "amber",
              unclear.length
            )}
            <div className="flex-1 border-t border-line p-3">
              {unclear.length === 0 ? (
                <p className="py-2 text-xs text-ink-soft">
                  No vague or subjective terms flagged.
                </p>
              ) : (
                <div
                  className={`grid gap-2 ${
                    isSingleColumn ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
                  }`}
                >
                  {unclear.map((item) =>
                    renderInteractiveCard(item, "unclear")
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Column 3: Missing */}
        {showMissing && (
          <div className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
            <span className="block h-1 w-full bg-rose-500" />
            {columnHeader(
              "missing",
              "Missing",
              "Undecided scope items",
              HelpCircle,
              "rose",
              missing.length
            )}
            <div className="flex-1 border-t border-line p-3">
              {missing.length === 0 ? (
                <p className="py-2 text-xs text-ink-soft">
                  All core scoping decisions appear covered.
                </p>
              ) : (
                <div
                  className={`grid gap-2 ${
                    isSingleColumn ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
                  }`}
                >
                  {missing.map((item) => renderMissingCard(item))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
