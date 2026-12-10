import type {
  AuditItem,
  BriefFields,
  BriefReviewResult,
  ClientQuestion,
  DeliverableTask,
} from "@/types/brief";

function normalizeText(input: string): string {
  return input
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Finds the exact verbatim substring inside `originalText` matching `candidateQuote`,
 * allowing minor whitespace or smart-quote differences while returning the exact slice
 * from `originalText` so UI highlighting matches character-for-character.
 */
export function findVerbatimQuote(
  originalText: string,
  candidateQuote?: string
): string | undefined {
  if (!candidateQuote || !candidateQuote.trim()) return undefined;
  const trimmed = candidateQuote.trim().replace(/^["']|["']$/g, "");
  if (trimmed.length < 2) return undefined;

  // 1. Exact direct match
  const directIdx = originalText.indexOf(trimmed);
  if (directIdx !== -1) {
    return originalText.slice(directIdx, directIdx + trimmed.length);
  }

  // 2. Case-insensitive direct match
  const lowerOriginal = originalText.toLowerCase();
  const lowerTrimmed = trimmed.toLowerCase();
  const ciIdx = lowerOriginal.indexOf(lowerTrimmed);
  if (ciIdx !== -1) {
    return originalText.slice(ciIdx, ciIdx + trimmed.length);
  }

  // 3. Whitespace-tolerant regex match against originalText
  const words = normalizeText(trimmed).split(" ").filter(Boolean);
  if (words.length === 0) return undefined;
  const escapedWords = words.map((w) =>
    w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  );
  const pattern = new RegExp(escapedWords.join("\\s+"), "i");
  const match = pattern.exec(originalText);
  if (match && match[0]) {
    return match[0];
  }

  return undefined;
}

function sanitizeString(value: unknown, fallback: string): string {
  if (typeof value === "string" && value.trim().length > 0) {
    return value.replace(/\u2014/g, " - ").trim();
  }
  return fallback;
}

function ensureNoEmDash(text: string): string {
  return text.replace(/\u2014/g, " - ");
}

/**
 * Quote Lie-Detector: verifies every cited quote against `originalText`.
 * Any `confirmed` claim whose quote cannot be verified verbatim is downgraded
 * to `missing` so ungrounded assumptions never pass as confirmed requirements.
 */
export function verifyBriefResult(
  originalText: string,
  raw: Partial<BriefReviewResult>
): BriefReviewResult {
  const confirmed: AuditItem[] = [];
  const unclear: AuditItem[] = [];
  const missing: AuditItem[] = [];

  const rawConfirmed = Array.isArray(raw.confirmed) ? raw.confirmed : [];
  const rawUnclear = Array.isArray(raw.unclear) ? raw.unclear : [];
  const rawMissing = Array.isArray(raw.missing) ? raw.missing : [];

  rawConfirmed.forEach((item, idx) => {
    const matchedQuote = findVerbatimQuote(originalText, item?.quote);
    if (matchedQuote) {
      confirmed.push({
        id: sanitizeString(item?.id, `confirmed-${idx + 1}`),
        category: ensureNoEmDash(sanitizeString(item?.category, "Scope")),
        point: ensureNoEmDash(sanitizeString(item?.point, "Confirmed detail")),
        quote: matchedQuote,
        reason: item?.reason ? ensureNoEmDash(item.reason) : undefined,
      });
    } else {
      missing.push({
        id: `downgraded-${idx + 1}`,
        category: ensureNoEmDash(sanitizeString(item?.category, "Scope")),
        point: ensureNoEmDash(
          sanitizeString(item?.point, "Unverified requirement")
        ),
        reason:
          "Marked To be confirmed because no verbatim quote in the client message supported this claim.",
      });
    }
  });

  rawUnclear.forEach((item, idx) => {
    const matchedQuote = findVerbatimQuote(originalText, item?.quote);
    unclear.push({
      id: sanitizeString(item?.id, `unclear-${idx + 1}`),
      category: ensureNoEmDash(sanitizeString(item?.category, "Ambiguity")),
      point: ensureNoEmDash(sanitizeString(item?.point, "Needs clarification")),
      quote: matchedQuote,
      reason: ensureNoEmDash(
        sanitizeString(
          item?.reason,
          "Subjective or imprecise phrasing that needs concrete criteria."
        )
      ),
    });
  });

  rawMissing.forEach((item, idx) => {
    missing.push({
      id: sanitizeString(item?.id, `missing-${idx + 1}`),
      category: ensureNoEmDash(sanitizeString(item?.category, "Missing Detail")),
      point: ensureNoEmDash(sanitizeString(item?.point, "Undecided item")),
      reason: ensureNoEmDash(
        sanitizeString(
          item?.reason,
          "Not specified in the original request."
        )
      ),
    });
  });

  const rawDraft = (raw.draftBrief || {}) as Partial<BriefFields>;
  const draftBrief: BriefFields = {
    projectGoal: ensureNoEmDash(
      sanitizeString(rawDraft.projectGoal, "To be confirmed")
    ),
    deliverablesSummary: ensureNoEmDash(
      sanitizeString(rawDraft.deliverablesSummary, "To be confirmed")
    ),
    targetAudience: ensureNoEmDash(
      sanitizeString(rawDraft.targetAudience, "To be confirmed")
    ),
    contentOwnership: ensureNoEmDash(
      sanitizeString(
        rawDraft.contentOwnership,
        "To be confirmed (who provides copy, branding, and photography)"
      )
    ),
    timelineAndDeadline: ensureNoEmDash(
      sanitizeString(
        rawDraft.timelineAndDeadline,
        "To be confirmed (exact launch date and review milestones)"
      )
    ),
    budgetAndConstraints: ensureNoEmDash(
      sanitizeString(
        rawDraft.budgetAndConstraints,
        "To be confirmed (budget cap, hosting, and technical constraints)"
      )
    ),
    definitionOfDone: ensureNoEmDash(
      sanitizeString(
        rawDraft.definitionOfDone,
        "To be confirmed (acceptance criteria, browser support, and revision rounds)"
      )
    ),
  };

  const rawChecklist = Array.isArray(raw.checklist) ? raw.checklist : [];
  const checklist: DeliverableTask[] = rawChecklist
    .filter((task) => task && typeof task.label === "string" && task.label.trim())
    .map((task, idx) => ({
      id: sanitizeString(task.id, `task-${idx + 1}`),
      label: ensureNoEmDash(task.label.trim()),
      confirmed: Boolean(task.confirmed),
      checked: Boolean(task.checked),
    }));

  const rawQuestions = Array.isArray(raw.clientQuestions)
    ? raw.clientQuestions
    : [];
  const clientQuestions: ClientQuestion[] = rawQuestions
    .filter((q) => q && typeof q.question === "string" && q.question.trim())
    .map((q, idx) => ({
      id: sanitizeString(q.id, `question-${idx + 1}`),
      priority: q.priority === "Medium" ? "Medium" : "High",
      question: ensureNoEmDash(q.question.trim()),
      linkedGap: ensureNoEmDash(sanitizeString(q.linkedGap, "Scope Gap")),
    }));

  return {
    confirmed,
    unclear,
    missing,
    draftBrief,
    checklist,
    clientQuestions,
  };
}
