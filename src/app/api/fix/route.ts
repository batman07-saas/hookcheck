import { NextResponse } from "next/server";
import { rewriteScriptLocal } from "@/lib/rewriter";
import type { AnalysisResult } from "@/lib/types";

interface FixBody {
  script?: string;
  analysis?: AnalysisResult;
  selectedChipIds?: string[];
  customInstruction?: string;
}

async function tryGeminiFix(
  analysis: AnalysisResult,
  instructions: string[]
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const linesPrompt = analysis.lines
    .map(
      (l) =>
        `[${l.status.toUpperCase()}] ${l.text}`
    )
    .join("\n");

const prompt = `You are HookCheck's viral script surgeon for top YouTube & Reels creators.
Your job is to make weak lines hit like a viral hook—NEVER make timid 2-word edits.

Rules:
1. COLD OPEN UPGRADE: If the opening lines are [BOUNCE] or [PACING], cut the fluff and engineer a high-contrast, curiosity-gap hook using the best shock/detail from the early script (e.g. flip the setting vs. shock, or drop straight into the stakes). Never start with "That's when", "So", or "Basically".
2. NO DUPLICATES: If you pull a detail or event from a [HIGH] line into the opening hook, delete or merge that original line so the story never repeats itself.
3. VISCERAL REWRITES: Rewrite every remaining [PACING] and [BOUNCE] line with vivid, high-tension, conversational storytelling (show physical reaction, stakes, or urgency—never bland summary like "I panicked a lot").
4. PROTECT THE PAYOFF: Keep the final payoff/twist line 100% verbatim untouched unless explicitly instructed to change it.
5. Apply these user tweaks: ${instructions.join("; ") || "Maximize hook and pacing"}.
6. LANGUAGE MIRRORING (CRITICAL): Detect the language of the input script. If the input script is in pure English, your rewritten lines MUST be 100% pure English with ZERO Hindi/Hinglish words. ONLY if the input script is in Hinglish (Hindi written in Latin/English letters), keep all rewritten lines in natural conversational Hinglish using English/Latin letters only (never Devanagari and never translate to English).

Return ONLY the final edited script lines separated by newlines (no brackets, no commentary).

Lines:
${linesPrompt}`;


  const models: Array<{
    name: string;
    generationConfig?: Record<string, unknown>;
  }> = [
    {
      name: "gemini-3.6-flash",
      generationConfig: {
        thinkingConfig: {
          thinkingLevel: "LOW",
        },
      },
    },
    {
      name: "gemini-3.5-flash-lite",
    },
  ];

  for (const model of models) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model.name}:generateContent?key=${apiKey}`,
        {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(5000),
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          ...(model.generationConfig
            ? { generationConfig: model.generationConfig }
            : {}),
        }),
      }
    );
      if (!res.ok) {
        console.error(
          `[HookCheck /api/fix] Gemini API error (${model.name}):`,
          res.status,
          await res.text()
        );
        continue;
      }
      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (rawText) return rawText;
    } catch (err) {
      console.error(
        `[HookCheck /api/fix] Gemini request failed (${model.name}):`,
        err
      );
    }
  }

  return null;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as FixBody;
    const script = (body.script ?? "").trim();
    const analysis = body.analysis;

    if (!script || !analysis) {
      return NextResponse.json(
        { error: "Script and analysis are required." },
        { status: 400 }
      );
    }

    const selectedChipIds = body.selectedChipIds ?? [];
    const customInstruction = body.customInstruction ?? "";

    const localFix = rewriteScriptLocal(
      script,
      analysis,
      selectedChipIds,
      customInstruction
    );

    const llmFixedScript = await tryGeminiFix(
      analysis,
      localFix.appliedInstructions
    );

    if (llmFixedScript) {
      return NextResponse.json({
        ...localFix,
        fixedScript: llmFixedScript,
        engine: "llm",
      });
    }

    return NextResponse.json(localFix);
  } catch {
    return NextResponse.json(
      { error: "Failed to cook surgical fix." },
      { status: 500 }
    );
  }
}
