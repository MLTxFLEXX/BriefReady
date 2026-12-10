"use client";

import type { BriefFields } from "@/types/brief";
import { AlertCircle, Check, FileText } from "lucide-react";

interface EditableBriefProps {
  draftBrief: BriefFields;
  onChangeField: (key: keyof BriefFields, value: string) => void;
}

const BRIEF_SECTIONS: {
  key: keyof BriefFields;
  label: string;
  hint: string;
}[] = [
  {
    key: "projectGoal",
    label: "Project Goal",
    hint: "Primary business outcome and user action",
  },
  {
    key: "deliverablesSummary",
    label: "Deliverables Summary",
    hint: "Pages, modules, forms, or integrations included",
  },
  {
    key: "targetAudience",
    label: "Target Audience",
    hint: "End users or buyer segment",
  },
  {
    key: "contentOwnership",
    label: "Content & Asset Ownership",
    hint: "Who supplies copywriting, logos, and photography",
  },
  {
    key: "timelineAndDeadline",
    label: "Timeline & Deadline",
    hint: "Kickoff date, review windows, and launch date",
  },
  {
    key: "budgetAndConstraints",
    label: "Budget & Technical Constraints",
    hint: "Approved budget cap, platform, domain, and hosting",
  },
  {
    key: "definitionOfDone",
    label: "Definition of Done",
    hint: "Included revisions, QA scope, and launch sign-off",
  },
];

function isToBeConfirmed(value: string): boolean {
  const lower = value.toLowerCase();
  return (
    lower.includes("to be confirmed") ||
    lower.includes("tbc") ||
    lower.trim().length === 0
  );
}

export function EditableBrief({
  draftBrief,
  onChangeField,
}: EditableBriefProps) {
  const tbcCount = BRIEF_SECTIONS.filter((s) =>
    isToBeConfirmed(draftBrief[s.key])
  ).length;

  return (
    <section
      aria-label="Inline Editable Draft Brief"
      className="card-surface overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] font-bold text-accent-400">03.</span>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-400">
            <FileText className="h-4 w-4" />
          </span>
          <h2 className="font-heading text-base font-bold tracking-tight text-ink">
            Inline Editable Draft Brief
          </h2>
        </div>

        <div className="flex items-center gap-2 text-xs">
          {tbcCount > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/15 px-2.5 py-1 font-medium text-amber-300">
              <AlertCircle className="w-3.5 h-3.5" />
              {tbcCount} {tbcCount === 1 ? "field" : "fields"} To be confirmed
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-400/15 px-2.5 py-1 font-medium text-emerald-300">
              <Check className="w-3.5 h-3.5" />
              All brief fields confirmed
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 px-5 py-5">
        {BRIEF_SECTIONS.map(({ key, label, hint }) => {
          const value = draftBrief[key];
          const tbc = isToBeConfirmed(value);

          return (
            <div
              key={key}
              className="rounded-xl border border-line bg-white/[0.03] p-3.5"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor={`brief-field-${key}`}
                  className="font-subheading text-xs font-semibold text-ink"
                >
                  {label}
                </label>
                <div className="flex items-center gap-2">
                  <span className="hidden text-[11px] text-ink-soft sm:inline">
                    {hint}
                  </span>
                  {tbc ? (
                    <span className="rounded-full border border-amber-400/30 bg-amber-400/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-amber-300">
                      To be confirmed
                    </span>
                  ) : (
                    <span className="rounded-full border border-emerald-400/30 bg-emerald-400/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-emerald-300">
                      Confirmed
                    </span>
                  )}
                </div>
              </div>

              <textarea
                id={`brief-field-${key}`}
                rows={2}
                value={value}
                onChange={(e) => onChangeField(key, e.target.value)}
                className="w-full resize-y rounded-xl border border-line bg-navy-950/60 px-3 py-2 text-sm text-ink transition-colors focus:border-accent-400 focus:outline-none focus:ring-2 focus:ring-accent/30"
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
