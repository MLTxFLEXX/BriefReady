import type {
  BriefFields,
  ClientQuestion,
  DeliverableTask,
} from "@/types/brief";

export function formatClientQuestionsText(questions: ClientQuestion[]): string {
  if (questions.length === 0) {
    return "No open client questions.";
  }

  const lines = ["Hi, thanks for sharing the details. Before I send a fixed scope and quote, could you confirm a few quick points?", ""];
  questions.forEach((q, idx) => {
    lines.push(`${idx + 1}. [${q.priority}] (${q.linkedGap}) ${q.question}`);
  });
  return lines.join("\n");
}

const BRIEF_FIELD_LABELS: { key: keyof BriefFields; label: string }[] = [
  { key: "projectGoal", label: "Project Goal" },
  { key: "deliverablesSummary", label: "Deliverables Summary" },
  { key: "targetAudience", label: "Target Audience" },
  { key: "contentOwnership", label: "Content & Asset Ownership" },
  { key: "timelineAndDeadline", label: "Timeline & Deadline" },
  { key: "budgetAndConstraints", label: "Budget & Technical Constraints" },
  { key: "definitionOfDone", label: "Definition of Done" },
];

export function formatFullBriefText(params: {
  originalRequest: string;
  draftBrief: BriefFields;
  checklist: DeliverableTask[];
  clientQuestions: ClientQuestion[];
}): string {
  const { originalRequest, draftBrief, checklist, clientQuestions } = params;

  const lines: string[] = [
    "PROJECT BRIEF (DRAFT)",
    "=====================",
    "",
  ];

  for (const field of BRIEF_FIELD_LABELS) {
    lines.push(`${field.label}:`);
    lines.push(draftBrief[field.key] || "To be confirmed");
    lines.push("");
  }

  lines.push("DELIVERABLES CHECKLIST");
  lines.push("----------------------");
  if (checklist.length === 0) {
    lines.push("- No deliverables listed");
  } else {
    checklist.forEach((task) => {
      const box = task.checked ? "[x]" : "[ ]";
      const status = task.confirmed ? "Confirmed" : "To be confirmed";
      lines.push(`${box} ${task.label} (${status})`);
    });
  }

  lines.push("");
  lines.push("PRIORITIZED CLIENT QUESTIONS");
  lines.push("----------------------------");
  if (clientQuestions.length === 0) {
    lines.push("- None");
  } else {
    clientQuestions.forEach((q, idx) => {
      lines.push(`${idx + 1}. [${q.priority}] (${q.linkedGap}) ${q.question}`);
    });
  }

  lines.push("");
  lines.push("ORIGINAL CLIENT REQUEST");
  lines.push("-----------------------");
  lines.push(`"${originalRequest.trim()}"`);

  return lines.join("\n");
}
