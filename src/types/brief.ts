export interface AuditItem {
  id: string;
  category: string;
  point: string;
  quote?: string;
  reason?: string;
}

export interface BriefFields {
  projectGoal: string;
  deliverablesSummary: string;
  targetAudience: string;
  contentOwnership: string;
  timelineAndDeadline: string;
  budgetAndConstraints: string;
  definitionOfDone: string;
}

export interface DeliverableTask {
  id: string;
  label: string;
  confirmed: boolean;
  checked: boolean;
}

export interface ClientQuestion {
  id: string;
  priority: "High" | "Medium";
  question: string;
  linkedGap: string;
}

export interface BriefReviewResult {
  confirmed: AuditItem[];
  unclear: AuditItem[];
  missing: AuditItem[];
  draftBrief: BriefFields;
  checklist: DeliverableTask[];
  clientQuestions: ClientQuestion[];
}
