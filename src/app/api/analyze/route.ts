import { NextResponse } from "next/server";
import { analyzeScriptLocal } from "@/lib/analyzer";
import type { AnalysisResult, VibeId } from "@/lib/types";

interface AnalyzeBody {
  script?: string;
  vibe?: VibeId;
}

async function tryGeminiAnalyze(
  script: string,
  vibe: VibeId
): Promise<AnalysisResult | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

const prompt = `You are HookCheck, an elite short-form retention strategist for Gen-Z creators.
Analyze this script (vibe preference: ${vibe}).
LANGUAGE RULE: Detect the language of the input script. If the script is in English, write "summary" and "explanation" in 100% pure English with ZERO Hindi/Hinglish words. ONLY if the script itself contains Hindi/Hinglish words, write "summary" and "explanation" in conversational Hinglish using English/Latin letters only (never Devanagari). Always keep JSON keys and "psychologyTag" values in English.
Return ONLY valid JSON matching:
{
  "overallScore": number (0-100),
  "hookScore": number (0-100),
  "pacingScore": number (0-100),
  "payoffScore": number (0-100),
  "detectedGenre": "horror" | "whatif" | "storytime" | "tech",
  "summary": string,
  "lines": [
    {
      "id": "line-0",
      "index": 0,
      "timestamp": "0:00–0:04",
      "text": "exact line from script",
      "status": "high" | "pacing" | "bounce",
      "score": number (0-100),
      "psychologyTag": "Throat-Clearing" | "Zero Open Loop" | "Slow Buildup" | "Predictable Payoff" | "Cognitive Friction",
      "explanation": "Ultra-concise 1-sentence explanation (under 15 words) of why viewers swipe away and what trigger is missing (only for pacing/bounce)"
    }
  ]
}
Script:
${script}`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            maxOutputTokens: 2048,
          },
        }),
      }
    );
    if (!res.ok) {
      console.error("[HookCheck /api/analyze] Gemini API error:", res.status, await res.text());
      return null;
    }
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;
    const cleaned = rawText
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
    const parsed = JSON.parse(cleaned) as AnalysisResult;
    if (!Array.isArray(parsed.lines) || parsed.lines.length === 0) return null;
    return { ...parsed, engine: "llm" };
  } catch (err) {
    console.error("[HookCheck /api/analyze] Gemini request failed:", err);
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AnalyzeBody;
    const script = (body.script ?? "").trim();
    const vibe: VibeId = body.vibe ?? "auto";

    if (!script) {
      return NextResponse.json(
        { error: "Script cannot be empty." },
        { status: 400 }
      );
    }

    const llmResult = await tryGeminiAnalyze(script, vibe);
    if (llmResult) {
      return NextResponse.json(llmResult);
    }

    const localResult = analyzeScriptLocal(script, vibe);
    return NextResponse.json(localResult);
  } catch {
    return NextResponse.json(
      { error: "Failed to analyze script." },
      { status: 500 }
    );
  }
}
