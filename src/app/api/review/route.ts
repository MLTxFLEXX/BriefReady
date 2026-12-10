import { NextResponse } from "next/server";
import { GoogleGenAI, Type, type Schema } from "@google/genai";
import type { BriefReviewResult } from "@/types/brief";
import { verifyBriefResult } from "@/lib/verifyBrief";
import { analyzeBriefLocally } from "@/lib/fallbackAnalyzer";

const MAX_INPUT_CHARS = 8000;
const MIN_INPUT_CHARS = 10;

const BRIEF_SCHEMA: Schema = {
  type: Type.OBJECT,
  required: [
    "confirmed",
    "unclear",
    "missing",
    "draftBrief",
    "checklist",
    "clientQuestions",
  ],
  properties: {
    confirmed: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["id", "category", "point", "quote"],
        properties: {
          id: { type: Type.STRING },
          category: { type: Type.STRING },
          point: { type: Type.STRING },
          quote: { type: Type.STRING },
          reason: { type: Type.STRING },
        },
      },
    },
    unclear: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["id", "category", "point", "quote", "reason"],
        properties: {
          id: { type: Type.STRING },
          category: { type: Type.STRING },
          point: { type: Type.STRING },
          quote: { type: Type.STRING },
          reason: { type: Type.STRING },
        },
      },
    },
    missing: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["id", "category", "point", "reason"],
        properties: {
          id: { type: Type.STRING },
          category: { type: Type.STRING },
          point: { type: Type.STRING },
          reason: { type: Type.STRING },
        },
      },
    },
    draftBrief: {
      type: Type.OBJECT,
      required: [
        "projectGoal",
        "deliverablesSummary",
        "targetAudience",
        "contentOwnership",
        "timelineAndDeadline",
        "budgetAndConstraints",
        "definitionOfDone",
      ],
      properties: {
        projectGoal: { type: Type.STRING },
        deliverablesSummary: { type: Type.STRING },
        targetAudience: { type: Type.STRING },
        contentOwnership: { type: Type.STRING },
        timelineAndDeadline: { type: Type.STRING },
        budgetAndConstraints: { type: Type.STRING },
        definitionOfDone: { type: Type.STRING },
      },
    },
    checklist: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["id", "label", "confirmed", "checked"],
        properties: {
          id: { type: Type.STRING },
          label: { type: Type.STRING },
          confirmed: { type: Type.BOOLEAN },
          checked: { type: Type.BOOLEAN },
        },
      },
    },
    clientQuestions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["id", "priority", "question", "linkedGap"],
        properties: {
          id: { type: Type.STRING },
          priority: { type: Type.STRING, enum: ["High", "Medium"] },
          question: { type: Type.STRING },
          linkedGap: { type: Type.STRING },
        },
      },
    },
  },
};

const SYSTEM_INSTRUCTION = `You are BriefReady, a strict project scoping auditor for freelancers and small agencies.
Your job is to separate verified client facts from ambiguous phrasing and unstated decisions without guessing or inventing requirements.

Rules:
1. Never assume missing facts. If something is not explicitly stated in the client message, put it in "missing" and write "To be confirmed" in the corresponding draftBrief field.
2. Every item in "confirmed" and "unclear" MUST include a "quote" field copied word-for-word (exact substring, exact spelling) from the input text. Keep quotes concise (a phrase or short clause) so they highlight cleanly.
3. Flag subjective or imprecise terms (such as "modern", "quickly", "clean", "simple", "ASAP", "around", "converts well") in "unclear" with a clear reason why they create scope risk.
4. Always check for these missing scoping pillars if absent: page/screen count, copywriting and photography ownership, exact target launch date, budget and payment milestones, domain/hosting/integrations, and Definition of Done (revisions and QA sign-off).
5. Build a practical deliverables checklist where confirmed deliverables have confirmed=true and unresolved scoping items have confirmed=false. Set checked=false on all items initially.
6. Write prioritized client questions ("High" or "Medium") directly tied to the unclear and missing items via "linkedGap".
7. Never use em dashes in any text.`;

export async function POST(request: Request) {
  let body: { text?: unknown };
  try {
    body = (await request.json()) as { text?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const rawText = typeof body.text === "string" ? body.text.trim() : "";
  if (rawText.length < MIN_INPUT_CHARS) {
    return NextResponse.json(
      {
        error: `Please enter at least ${MIN_INPUT_CHARS} characters from a client request.`,
      },
      { status: 400 }
    );
  }

  if (rawText.length > MAX_INPUT_CHARS) {
    return NextResponse.json(
      {
        error: `Request text exceeds the ${MAX_INPUT_CHARS} character limit.`,
      },
      { status: 400 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (apiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Audit this client project request and return structured JSON only:\n\n"""\n${rawText}\n"""`,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.1,
          responseMimeType: "application/json",
          responseSchema: BRIEF_SCHEMA,
        },
      });

      const responseText = response.text;
      if (responseText) {
        const parsed = JSON.parse(responseText) as Partial<BriefReviewResult>;
        const verified = verifyBriefResult(rawText, parsed);
        return NextResponse.json({ result: verified });
      }
    } catch (error) {
      console.error("Gemini review failed, using local quote-verified parser:", error);
    }
  }

  const localResult = analyzeBriefLocally(rawText);
  return NextResponse.json({ result: localResult });
}
