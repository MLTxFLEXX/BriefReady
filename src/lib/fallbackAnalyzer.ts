import type {
  AuditItem,
  BriefFields,
  BriefReviewResult,
  ClientQuestion,
  DeliverableTask,
} from "@/types/brief";
import { findVerbatimQuote, verifyBriefResult } from "@/lib/verifyBrief";

interface FuzzyRule {
  pattern: RegExp;
  category: string;
  point: string;
  reason: string;
  question: string;
  priority: "High" | "Medium";
}

const FUZZY_RULES: FuzzyRule[] = [
  {
    pattern: /\b(modern|clean|sleek|minimal|fresh|dated|trustworthy|professional|nice)\b/i,
    category: "Design Direction",
    point: "Subjective visual style wording",
    reason:
      "Terms like modern, clean, or trustworthy mean different things to different clients without reference sites or brand guidelines.",
    question:
      "Can you share 2 to 3 reference websites whose layout and visual style match what you have in mind?",
    priority: "Medium",
  },
  {
    pattern: /\b(quickly|asap|soon|urgent|immediately|holiday rush|next month)\b/i,
    category: "Timeline",
    point: "Imprecise delivery timeframe",
    reason:
      "No calendar launch date, feedback turnaround SLA, or intermediate milestone dates are specified.",
    question:
      "What is your exact target launch date, and how quickly can your team review drafts and provide feedback?",
    priority: "High",
  },
  {
    pattern: /\b(mobile-friendly|responsive|fast|slow|converts well|better)\b/i,
    category: "Quality Criteria",
    point: "Unmeasured performance or UX standard",
    reason:
      "Success criteria are not tied to measurable targets, supported devices, or specific conversion flows.",
    question:
      "Which devices, browsers, or specific performance/conversion metrics matter most for sign-off?",
    priority: "Medium",
  },
  {
    pattern: /\b(simple|easy|easily|basic|lightweight)\b/i,
    category: "Feature Scope",
    point: "Undefined scope simplicity",
    reason:
      "What feels simple to request may require custom integrations, admin editing, or multi-step logic.",
    question:
      "Do you need to edit content yourself after launch, or should this be a static build with no CMS?",
    priority: "Medium",
  },
  {
    pattern: /\b(around\s+\$[\d,]+|\$[\d,]+\s*\+?)\b/i,
    category: "Budget",
    point: "Approximate budget phrasing",
    reason:
      "An approximate figure does not clarify whether it is a strict cap, includes third-party app fees, or allows phased scope.",
    question:
      "Is that budget figure a strict maximum cap, and does it need to cover paid plugins, stock assets, or hosting?",
    priority: "High",
  },
];

interface FeatureExtractor {
  pattern: RegExp;
  category: string;
  pointFromMatch: (matchText: string) => string;
  checklistLabel: (matchText: string) => string;
}

const FEATURE_EXTRACTORS: FeatureExtractor[] = [
  {
    pattern:
      /\b(?:for my bakery,\s*[A-Za-z0-9 &'-]+|bakery|skincare store|payroll tool|landing page|website|web app|mobile app|Shopify skincare store|redesign)\b/i,
    category: "Project Type",
    pointFromMatch: (m) => `Requested project deliverable: "${m}"`,
    checklistLabel: (m) => `Core project setup (${m})`,
  },
  {
    pattern:
      /\b(?:daily pastry menu|menu|pricing table|hero section|FAQ|product pages|bundle discounts|loyalty rewards section|hours and address)\b/gi,
    category: "Content & Sections",
    pointFromMatch: (m) => `Explicitly requested section or feature: "${m}"`,
    checklistLabel: (m) => `Build ${m}`,
  },
  {
    pattern:
      /\b(?:custom cake inquiry contact form|interactive demo booking form|contact form|booking form|inquiry form|checkout)\b/gi,
    category: "Interactive Flow",
    pointFromMatch: (m) => `Interactive user workflow requested: "${m}"`,
    checklistLabel: (m) => `Implement and test ${m}`,
  },
  {
    pattern: /\b(?:local customers|small clinics|B2B|consumers|customers)\b/i,
    category: "Audience",
    pointFromMatch: (m) => `Target audience mentioned: "${m}"`,
    checklistLabel: (m) => `Align UX and messaging for ${m}`,
  },
  {
    pattern: /\b(?:Shopify|WordPress|Webflow|Next\.js|React|Stripe)\b/i,
    category: "Platform / Reference",
    pointFromMatch: (m) => `Specific platform or benchmark named: "${m}"`,
    checklistLabel: (m) => `Confirm ${m} setup and compatibility`,
  },
  {
    pattern: /\bwithin\s+\d+\s+(?:days?|weeks?|months?)\b/i,
    category: "Timeline",
    pointFromMatch: (m) => `Stated target duration: "${m}"`,
    checklistLabel: (m) => `Schedule milestones to deliver ${m}`,
  },
];

export function analyzeBriefLocally(originalText: string): BriefReviewResult {
  const confirmed: AuditItem[] = [];
  const unclear: AuditItem[] = [];
  const missing: AuditItem[] = [];
  const checklist: DeliverableTask[] = [];
  const clientQuestions: ClientQuestion[] = [];

  const seenConfirmedQuotes = new Set<string>();
  const seenChecklistLabels = new Set<string>();

  for (const extractor of FEATURE_EXTRACTORS) {
    const flags = extractor.pattern.flags.includes("g")
      ? extractor.pattern.flags
      : `${extractor.pattern.flags}g`;
    const regex = new RegExp(extractor.pattern.source, flags);
    let match: RegExpExecArray | null;
    while ((match = regex.exec(originalText)) !== null) {
      const matchedText = match[0].trim();
      const verbatim = findVerbatimQuote(originalText, matchedText);
      if (!verbatim) continue;
      const key = verbatim.toLowerCase();
      if (seenConfirmedQuotes.has(key)) continue;
      seenConfirmedQuotes.add(key);

      confirmed.push({
        id: `confirmed-${confirmed.length + 1}`,
        category: extractor.category,
        point: extractor.pointFromMatch(verbatim),
        quote: verbatim,
      });

      const taskLabel = extractor.checklistLabel(verbatim);
      if (!seenChecklistLabels.has(taskLabel.toLowerCase())) {
        seenChecklistLabels.add(taskLabel.toLowerCase());
        checklist.push({
          id: `task-${checklist.length + 1}`,
          label: taskLabel,
          confirmed: true,
          checked: false,
        });
      }
    }
  }

  // Fallback confirmed extraction if message uses phrasing outside our pattern list
  if (confirmed.length === 0) {
    const sentences = originalText
      .split(/(?<=[.!?])\s+|\n+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 12);
    sentences.slice(0, 3).forEach((sentence) => {
      const verbatim = findVerbatimQuote(originalText, sentence);
      if (verbatim) {
        confirmed.push({
          id: `confirmed-${confirmed.length + 1}`,
          category: "Client Request",
          point: "Direct statement from client inquiry",
          quote: verbatim,
        });
      }
    });
  }

  // Unclear detection
  const seenFuzzyQuotes = new Set<string>();
  for (const rule of FUZZY_RULES) {
    const flags = rule.pattern.flags.includes("g")
      ? rule.pattern.flags
      : `${rule.pattern.flags}g`;
    const regex = new RegExp(rule.pattern.source, flags);
    let match: RegExpExecArray | null;
    while ((match = regex.exec(originalText)) !== null) {
      const matchedText = match[0].trim();
      const verbatim = findVerbatimQuote(originalText, matchedText);
      if (!verbatim) continue;
      const key = verbatim.toLowerCase();
      if (seenFuzzyQuotes.has(key)) continue;
      seenFuzzyQuotes.add(key);

      unclear.push({
        id: `unclear-${unclear.length + 1}`,
        category: rule.category,
        point: `${rule.point} ("${verbatim}")`,
        quote: verbatim,
        reason: rule.reason,
      });

      if (
        !clientQuestions.some(
          (q) => q.linkedGap.toLowerCase() === rule.category.toLowerCase()
        )
      ) {
        clientQuestions.push({
          id: `question-${clientQuestions.length + 1}`,
          priority: rule.priority,
          question: rule.question,
          linkedGap: rule.category,
        });
      }
    }
  }

  // Missing checks
  const hasPageCount = /\b\d+\s*(?:pages?|screens?|views?)\b/i.test(
    originalText
  );
  const hasCopyOwner =
    /\b(?:copywriting|we will provide copy|text ready|photos ready|assets ready|brand guidelines)\b/i.test(
      originalText
    );
  const hasExactDate =
    /\b(?:january|february|march|april|may|june|july|august|september|october|november|december|\d{1,2}\/\d{1,2})\b/i.test(
      originalText
    );
  const hasBudget = /\$\s*\d[\d,]*/.test(originalText);
  const hasHostingOrDomain =
    /\b(?:domain|hosting|dns|vercel|netlify|cloudflare|aws|cpanel)\b/i.test(
      originalText
    );
  const hasDefinitionOfDone =
    /\b(?:revisions?|acceptance|qa|sign-off|launch checklist)\b/i.test(
      originalText
    );

  if (!hasPageCount) {
    missing.push({
      id: `missing-${missing.length + 1}`,
      category: "Page & Screen Count",
      point: "Exact number of pages or views not stated",
      reason:
        "Page count drives layout, navigation, and QA effort and cannot be assumed.",
    });
    checklist.push({
      id: `task-${checklist.length + 1}`,
      label: "Confirm exact page list / sitemap (To be confirmed)",
      confirmed: false,
      checked: false,
    });
    clientQuestions.push({
      id: `question-${clientQuestions.length + 1}`,
      priority: "High",
      question:
        "How many total pages or views are included in phase one, and what is the exact navigation list?",
      linkedGap: "Page & Screen Count",
    });
  }

  if (!hasCopyOwner) {
    missing.push({
      id: `missing-${missing.length + 1}`,
      category: "Content & Assets",
      point: "Owner of copywriting, photos, and branding is missing",
      reason:
        "Projects often stall when neither side clarifies who writes headlines, product descriptions, or provides photography.",
    });
    checklist.push({
      id: `task-${checklist.length + 1}`,
      label: "Receive final copy, logo files, and photography (To be confirmed)",
      confirmed: false,
      checked: false,
    });
    clientQuestions.push({
      id: `question-${clientQuestions.length + 1}`,
      priority: "High",
      question:
        "Will you supply all final copy, logos, and photography before kickoff, or do you need copywriting included in scope?",
      linkedGap: "Content & Assets",
    });
  }

  if (!hasExactDate) {
    missing.push({
      id: `missing-${missing.length + 1}`,
      category: "Launch Date",
      point: "Specific calendar deadline not confirmed",
      reason:
        "Without a fixed target date and review windows, delivery expectations remain open to misinterpretation.",
    });
  }

  if (!hasBudget) {
    missing.push({
      id: `missing-${missing.length + 1}`,
      category: "Budget & Payment",
      point: "Budget range and payment milestones omitted",
      reason:
        "No price range, deposit percentage, or milestone billing schedule is mentioned.",
    });
    clientQuestions.push({
      id: `question-${clientQuestions.length + 1}`,
      priority: "High",
      question:
        "What budget range are you targeting for this project, and are you comfortable with a standard 50% deposit / 50% launch schedule?",
      linkedGap: "Budget & Payment",
    });
  }

  if (!hasHostingOrDomain) {
    missing.push({
      id: `missing-${missing.length + 1}`,
      category: "Domain & Hosting",
      point: "Domain registrar, hosting, and account access unspecified",
      reason:
        "Deployment target, DNS ownership, and recurring hosting/plugin costs are not covered.",
    });
    checklist.push({
      id: `task-${checklist.length + 1}`,
      label: "Verify domain, hosting access, and form delivery email (To be confirmed)",
      confirmed: false,
      checked: false,
    });
    clientQuestions.push({
      id: `question-${clientQuestions.length + 1}`,
      priority: "Medium",
      question:
        "Do you already own your domain and hosting account, and where should form submissions or notifications be routed?",
      linkedGap: "Domain & Hosting",
    });
  }

  if (!hasDefinitionOfDone) {
    missing.push({
      id: `missing-${missing.length + 1}`,
      category: "Definition of Done",
      point: "Revision limits and launch sign-off criteria missing",
      reason:
        "Unbounded revisions lead to scope creep; the brief should lock down included feedback rounds and handoff tests.",
    });
    checklist.push({
      id: `task-${checklist.length + 1}`,
      label: "Agree on included revision rounds and launch QA sign-off (To be confirmed)",
      confirmed: false,
      checked: false,
    });
    clientQuestions.push({
      id: `question-${clientQuestions.length + 1}`,
      priority: "Medium",
      question:
        "Are two rounds of consolidated design revisions sufficient before final launch sign-off?",
      linkedGap: "Definition of Done",
    });
  }

  // Build Draft Brief strictly from confirmed quotes + explicit TBC markers
  const audienceMatch = confirmed.find((c) => c.category === "Audience");
  const projectTypeMatch = confirmed.find((c) => c.category === "Project Type");
  const timelineMatch = confirmed.find((c) => c.category === "Timeline");
  const contentDeliverables = confirmed
    .filter(
      (c) =>
        c.category === "Content & Sections" ||
        c.category === "Interactive Flow" ||
        c.category === "Platform / Reference"
    )
    .map((c) => c.quote)
    .filter(Boolean);

  const budgetMatch = originalText.match(/\b(?:around\s+)?\$[\d,]+/i);

  const draftBrief: BriefFields = {
    projectGoal: projectTypeMatch?.quote
      ? `Deliver "${projectTypeMatch.quote}" based on client inquiry. Exact conversion and success metrics: To be confirmed.`
      : "To be confirmed (core business objective and primary user action)",
    deliverablesSummary:
      contentDeliverables.length > 0
        ? `Confirmed items: ${contentDeliverables.join(", ")}. Total page count and unlisted views: To be confirmed.`
        : "To be confirmed (exact pages, features, and integrations)",
    targetAudience: audienceMatch?.quote
      ? `Stated audience: "${audienceMatch.quote}". Secondary personas and accessibility requirements: To be confirmed.`
      : "To be confirmed (primary user group and geographic focus)",
    contentOwnership: hasCopyOwner
      ? "Referenced in request; confirm final asset handoff deadline."
      : "To be confirmed (who writes page copy and supplies brand assets/photos)",
    timelineAndDeadline: timelineMatch?.quote
      ? `Stated window: "${timelineMatch.quote}". Exact kickoff date, review SLAs, and calendar launch date: To be confirmed.`
      : "To be confirmed (kickoff date, review milestones, and final launch date)",
    budgetAndConstraints: budgetMatch
      ? `Mentioned budget: "${budgetMatch[0]}". Fixed cap vs. estimate, payment schedule, and third-party tool fees: To be confirmed.`
      : "To be confirmed (approved budget range, payment milestones, and hosting/platform fees)",
    definitionOfDone:
      "To be confirmed (included revision rounds, mobile/browser QA targets, and launch handoff checklist)",
  };

  // Deduplicate and order High priority questions first
  const uniqueQuestions: ClientQuestion[] = [];
  const seenQ = new Set<string>();
  clientQuestions
    .sort((a, b) => (a.priority === b.priority ? 0 : a.priority === "High" ? -1 : 1))
    .forEach((q) => {
      const k = q.question.toLowerCase();
      if (!seenQ.has(k)) {
        seenQ.add(k);
        uniqueQuestions.push({
          ...q,
          id: `question-${uniqueQuestions.length + 1}`,
        });
      }
    });

  return verifyBriefResult(originalText, {
    confirmed,
    unclear,
    missing,
    draftBrief,
    checklist,
    clientQuestions: uniqueQuestions,
  });
}
