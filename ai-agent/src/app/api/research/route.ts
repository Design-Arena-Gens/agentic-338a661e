import { NextResponse } from "next/server";
import {
  type ResearchInput,
  type ResearchInsight,
  runHeuristicResearchAgent,
} from "@/lib/research-agent";

type Provider = "heuristic" | "openai" | "openai-fallback";

async function runOpenAIResearchAgent(
  input: ResearchInput,
): Promise<ResearchInsight | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return null;
  }

  const prompt = `
You are an elite digital product research analyst. Given the product context below, produce a JSON response with the following keys:
- summary: 2 sentence overview
- opportunityScore: integer 0-100
- marketSignals: array of 3 bullet strings
- personas: array of objects { title, painPoints[3], buyingTriggers[3] }
- competitorBriefs: array of objects { name, strengths[2], weaknesses[2] }
- recommendedFeatures: array of objects { title, rationale, successMetric }
- goToMarketMoves: array of 3 bullet strings
- riskWatchlist: array of 3 bullet strings
- researchFollowUps: array of 3 bullet strings

Product context:
Product Name: ${input.productName}
Description: ${input.productDescription}
Target Audience: ${input.targetAudience}
Primary Goal: ${input.primaryGoal}
Differentiators: ${input.differentiators ?? "Not provided"}
Competitors: ${input.competitors ?? "Not provided"}
Research Questions: ${input.researchQuestions ?? "Not provided"}
  `.trim();

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        response_format: { type: "json_object" },
        temperature: 0.6,
        messages: [
          {
            role: "system",
            content:
              "You are a senior product strategist who thinks in research-ready outputs.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
      }),
    });

    if (!response.ok) {
      console.error("OpenAI request failed", await response.text());
      return null;
    }

    const data = await response.json();
    const rawContent = data?.choices?.[0]?.message?.content;

    let content: string | null = null;
    if (typeof rawContent === "string") {
      content = rawContent;
    } else if (Array.isArray(rawContent)) {
      content = rawContent
        .map((part) => {
          if (typeof part === "string") return part;
          if (typeof part?.text === "string") return part.text;
          return "";
        })
        .join("\n")
        .trim();
    } else if (
      rawContent &&
      typeof rawContent === "object" &&
      typeof rawContent.text === "string"
    ) {
      content = rawContent.text;
    } else {
      const message = data?.choices?.[0]?.message;
      if (typeof message === "string") {
        content = message;
      }
    }

    if (!content) {
      return null;
    }

    const parsed = JSON.parse(content);
    return parsed as ResearchInsight;
  } catch (error) {
    console.error("OpenAI agent error", error);
    return null;
  }
}

function sanitizeInput(raw: Record<string, unknown>): ResearchInput {
  const cleaned = {
    productName: String(raw.productName ?? "").slice(0, 120),
    productDescription: String(raw.productDescription ?? "").slice(0, 1200),
    targetAudience: String(raw.targetAudience ?? "").slice(0, 600),
    primaryGoal: String(raw.primaryGoal ?? "").slice(0, 400),
    differentiators: raw.differentiators
      ? String(raw.differentiators).slice(0, 400)
      : undefined,
    competitors: raw.competitors ? String(raw.competitors).slice(0, 400) : undefined,
    researchQuestions: raw.researchQuestions
      ? String(raw.researchQuestions).slice(0, 400)
      : undefined,
  };

  const mandatory = [
    cleaned.productName,
    cleaned.productDescription,
    cleaned.targetAudience,
    cleaned.primaryGoal,
  ];

  if (mandatory.some((value) => value.trim().length === 0)) {
    throw new Error("Missing required fields.");
  }

  return cleaned;
}

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    const input = sanitizeInput(raw);

    let provider: Provider = "heuristic";
    let insight = runHeuristicResearchAgent(input);

    const openAIInsight = await runOpenAIResearchAgent(input);
    if (openAIInsight) {
      provider = "openai";
      insight = openAIInsight;
    } else if (process.env.OPENAI_API_KEY) {
      provider = "openai-fallback";
    }

    return NextResponse.json({ provider, insight });
  } catch (error) {
    console.error("Research agent failed", error);
    return NextResponse.json(
      { error: "Invalid request. Please check the submitted data." },
      { status: 400 },
    );
  }
}
