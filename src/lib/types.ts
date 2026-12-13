export type VibeId = "auto" | "whatif" | "horror" | "storytime" | "tech";

export type DetectedGenre = "horror" | "whatif" | "storytime" | "tech";

export type LineStatus = "high" | "pacing" | "bounce";

export type PsychologyTag =
  | "Throat-Clearing"
  | "Zero Open Loop"
  | "Slow Buildup"
  | "Predictable Payoff"
  | "Cognitive Friction";

export interface DiagnosticLine {
  id: string;
  index: number;
  timestamp: string;
  text: string;
  status: LineStatus;
  score: number;
  psychologyTag?: PsychologyTag;
  explanation?: string;
}

export interface AnalysisResult {
  overallScore: number;
  hookScore: number;
  pacingScore: number;
  payoffScore: number;
  detectedGenre: DetectedGenre;
  summary: string;
  lines: DiagnosticLine[];
  engine: "local" | "llm";
}

export interface FixChip {
  id: string;
  emoji: string;
  label: string;
  instruction: string;
}

export interface SampleScript {
  id: "horror" | "whatif" | "tech";
  chipLabel: string;
  emoji: string;
  vibe: VibeId;
  title: string;
  script: string;
}

export interface FixResponse {
  originalScript: string;
  fixedScript: string;
  appliedInstructions: string[];
  preservedLinesCount: number;
  rewrittenLinesCount: number;
  engine: "local" | "llm";
}
