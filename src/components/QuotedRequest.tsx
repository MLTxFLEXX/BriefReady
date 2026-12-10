"use client";

import type { AuditItem } from "@/types/brief";
import { Quote } from "lucide-react";

type HighlightKind = "confirmed" | "unclear";

interface HighlightMatch {
  start: number;
  end: number;
  id: string;
  kind: HighlightKind;
  item: AuditItem;
}

interface Segment {
  text: string;
  match?: HighlightMatch;
}

interface QuotedRequestProps {
  originalRequest: string;
  confirmed: AuditItem[];
  unclear: AuditItem[];
  activeAuditId: string | null;
  selectedAuditId: string | null;
  onHoverAuditId: (id: string | null) => void;
  onSelectAuditId: (id: string | null) => void;
}

function findQuoteRange(
  text: string,
  quote?: string
): { start: number; end: number } | null {
  if (!quote || !quote.trim()) return null;
  const clean = quote.trim();
  const exactIdx = text.indexOf(clean);
  if (exactIdx !== -1) {
    return { start: exactIdx, end: exactIdx + clean.length };
  }
  const lowerIdx = text.toLowerCase().indexOf(clean.toLowerCase());
  if (lowerIdx !== -1) {
    return { start: lowerIdx, end: lowerIdx + clean.length };
  }
  return null;
}

function buildSegments(
  text: string,
  confirmed: AuditItem[],
  unclear: AuditItem[],
  activeAuditId: string | null
): Segment[] {
  if (!text) return [];

  const rawMatches: HighlightMatch[] = [];
  for (const item of confirmed) {
    const range = findQuoteRange(text, item.quote);
    if (range) {
      rawMatches.push({
        ...range,
        id: item.id,
        kind: "confirmed",
        item,
      });
    }
  }
  for (const item of unclear) {
    const range = findQuoteRange(text, item.quote);
    if (range) {
      rawMatches.push({
        ...range,
        id: item.id,
        kind: "unclear",
        item,
      });
    }
  }

  // Prioritize active item first so overlapping quotes always highlight the focused item
  rawMatches.sort((a, b) => {
    const aActive = a.id === activeAuditId ? 1 : 0;
    const bActive = b.id === activeAuditId ? 1 : 0;
    if (aActive !== bActive) return bActive - aActive;
    if (a.start !== b.start) return a.start - b.start;
    return b.end - b.start - (a.end - a.start);
  });

  const accepted: HighlightMatch[] = [];
  for (const candidate of rawMatches) {
    const overlaps = accepted.some(
      (existing) =>
        candidate.start < existing.end && candidate.end > existing.start
    );
    if (!overlaps) {
      accepted.push(candidate);
    }
  }

  accepted.sort((a, b) => a.start - b.start);

  const segments: Segment[] = [];
  let cursor = 0;

  for (const match of accepted) {
    if (match.start > cursor) {
      segments.push({ text: text.slice(cursor, match.start) });
    }
    segments.push({
      text: text.slice(match.start, match.end),
      match,
    });
    cursor = match.end;
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor) });
  }

  return segments;
}

export function QuotedRequest({
  originalRequest,
  confirmed,
  unclear,
  activeAuditId,
  selectedAuditId,
  onHoverAuditId,
  onSelectAuditId,
}: QuotedRequestProps) {
  const segments = buildSegments(
    originalRequest,
    confirmed,
    unclear,
    activeAuditId
  );

  const activeItem =
    confirmed.find((i) => i.id === activeAuditId) ||
    unclear.find((i) => i.id === activeAuditId) ||
    null;

  return (
    <div className="card-surface overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] font-bold text-accent-400">01.</span>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-400">
            <Quote className="h-4 w-4" />
          </span>
          <h2 className="font-heading text-base font-bold tracking-tight text-ink">
            Quoted Original Request
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-soft">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Confirmed
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-soft">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-400" />
            Unclear
          </span>
        </div>
      </div>

      <div className="px-5 py-5">
        <div className="rounded-xl border border-line bg-white/[0.03] p-4">
          {originalRequest.trim().length === 0 ? (
            <p className="text-sm text-ink-soft">
              Paste a client message above or choose a sample request to inspect
              verbatim quote highlights.
            </p>
          ) : (
            <blockquote className="whitespace-pre-wrap border-l-2 border-accent/30 pl-3.5 text-sm leading-7 text-ink/85">
              {segments.map((segment, idx) => {
                if (!segment.match) {
                  return <span key={idx}>{segment.text}</span>;
                }
                const { id, kind } = segment.match;
                const isActive = activeAuditId === id;
                const isSelected = selectedAuditId === id;

                const baseStyle =
                  kind === "confirmed"
                    ? isActive
                      ? "bg-emerald-400/40 text-white ring-2 ring-emerald-300 font-medium"
                      : "bg-emerald-400/20 text-emerald-100 border-b-2 border-emerald-400/70 hover:bg-emerald-400/30"
                    : isActive
                      ? "bg-amber-400/40 text-white ring-2 ring-amber-300 font-medium"
                      : "bg-amber-400/20 text-amber-100 border-b-2 border-amber-400/70 hover:bg-amber-400/30";

                return (
                  <mark
                    key={`${id}-${idx}`}
                    role="button"
                    tabIndex={0}
                    onMouseEnter={() => onHoverAuditId(id)}
                    onMouseLeave={() => onHoverAuditId(null)}
                    onClick={() => onSelectAuditId(isSelected ? null : id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectAuditId(isSelected ? null : id);
                      }
                    }}
                    className={`cursor-pointer rounded-sm px-0.5 py-0.5 transition-colors ${baseStyle}`}
                  >
                    {segment.text}
                  </mark>
                );
              })}
            </blockquote>
          )}
        </div>

        <div className="mt-4 flex min-h-[2.25rem] items-center justify-between gap-3 border-t border-line pt-3 text-xs">
          {activeItem ? (
            <div className="leading-relaxed text-ink-soft">
              <span className="font-semibold text-ink">
                [{activeItem.category}]
              </span>{" "}
              {activeItem.point}
              {activeItem.reason ? ` (${activeItem.reason})` : ""}
            </div>
          ) : (
            <span className="text-ink-soft">
              Hover or click any Confirmed or Unclear badge on the right to
              spotlight its exact quote here.
            </span>
          )}
          {selectedAuditId && (
            <button
              type="button"
              onClick={() => onSelectAuditId(null)}
              className="shrink-0 text-xs font-semibold text-accent underline underline-offset-2 hover:text-white"
            >
              Clear pin
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
