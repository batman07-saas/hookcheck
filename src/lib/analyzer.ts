import type {
  AnalysisResult,
  DetectedGenre,
  DiagnosticLine,
  LineStatus,
  PsychologyTag,
  VibeId,
} from "./types";

const GENRE_KEYWORDS: Record<DetectedGenre, RegExp[]> = {
  horror: [
    /\b(creepy|scary|horror|ghost|whisper|closet|monitor|basement|dark|shadow|blood|haunted|3\s*am|nightmare|eerie|footsteps|scream)\b/i,
  ],
  whatif: [
    /\b(what if|hypothetical|gravity|earth|universe|sun|disappear|suddenly turned off|million years|simulation|atom|black hole|humanity)\b/i,
  ],
  tech: [
    /\b(ai|automation|saas|code|app|workflow|money|dollars|income|side hustle|notion|crypto|finance|invest|algorithm|software|productivity)\b/i,
  ],
  storytime: [
    /\b(story|happened to me|ex|friend|boss|flight|crazy|drama|awkward|embarrassing|honestly|literally|last week)\b/i,
  ],
};

export function detectGenreFromText(text: string): DetectedGenre {
  const scores: Record<DetectedGenre, number> = {
    horror: 0,
    whatif: 0,
    tech: 0,
    storytime: 0,
  };

  (Object.keys(GENRE_KEYWORDS) as DetectedGenre[]).forEach((genre) => {
    for (const pattern of GENRE_KEYWORDS[genre]) {
      const matches = text.match(new RegExp(pattern.source, "gi"));
      if (matches) {
        scores[genre] += matches.length;
      }
    }
  });

  if (/^what\s+if\b/im.test(text) || /have you ever wondered/i.test(text)) {
    scores.whatif += 2;
  }

  let bestGenre: DetectedGenre = "storytime";
  let bestScore = -1;
  (Object.keys(scores) as DetectedGenre[]).forEach((genre) => {
    if (scores[genre] > bestScore) {
      bestScore = scores[genre];
      bestGenre = genre;
    }
  });

  return bestScore > 0 ? bestGenre : "storytime";
}

function splitScriptIntoBlocks(script: string): string[] {
  const rawLines = script
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const blocks: string[] = [];
  for (const line of rawLines) {
    // If a single line has multiple distinct sentences and is long, split by sentence boundaries
    if (line.length > 155) {
      const sentences = line
        .split(/(?<=[.!?])\s+(?=[A-Z0-9"'])/)
        .map((s) => s.trim())
        .filter(Boolean);
      blocks.push(...sentences);
    } else {
      blocks.push(line);
    }
  }
  return blocks;
}

function formatTimestamp(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

interface LineEvaluation {
  status: LineStatus;
  score: number;
  psychologyTag?: PsychologyTag;
  explanation?: string;
}

function evaluateLine(
  text: string,
  index: number,
  total: number,
  genre: DetectedGenre
): LineEvaluation {
  const lower = text.toLowerCase();
  const wordCount = text.split(/\s+/).filter(Boolean).length;

  const isThroatClearing =
    /^(hey guys|what's up|whats up|welcome back|so today|in this video|before we start|have you ever wondered|let me explain|a lot of people think)/i.test(
      lower
    ) ||
    /(welcome back to my channel|today i want to talk about|today i want to tell you)/i.test(
      lower
    );

  const isWeakCta =
    /(follow me|like and subscribe|check the link in my bio|link in bio|comment below)/i.test(
      lower
    ) && index >= total - 2;

  const isSlowFiller =
    /(just sitting|folding laundry|watching tv|for like an hour|really slowly|basically,|so let me explain|the basics of|it was a tuesday)/i.test(
      lower
    ) || wordCount > 28;

  const hasTensionOrContrast =
    /(weird because|don't even have|suddenly|instantly|ripping|crashes|fifteen hundred|twelve seconds|whispered|closet|escaped|game over|over a thousand)/i.test(
      lower
    );

  // First line check (0-3s hook is make-or-break)
  if (index === 0) {
    if (isThroatClearing) {
      return {
        status: "bounce",
        score: 26,
        psychologyTag: "Throat-Clearing",
        explanation:
          "Viewers decide in the first 1.5 seconds if your video is worth their scroll, and warm-up intros signal low stakes immediately. You're missing a pattern-interrupt or curiosity gap that drops them straight into the tension.",
      };
    }
    if (!hasTensionOrContrast && wordCount > 18) {
      return {
        status: "pacing",
        score: 54,
        psychologyTag: "Zero Open Loop",
        explanation:
          "This opener states the premise cleanly, but it doesn't force a question the viewer's brain needs answered right now. Tighten the word count and lead with the weirdest or highest-stakes detail.",
      };
    }
  }

  if (isThroatClearing) {
    return {
      status: "bounce",
      score: 31,
      psychologyTag: "Throat-Clearing",
      explanation:
        "Meta-commentary like explaining what you're about to explain kills momentum right when attention is most fragile. Cut the preamble and let the concrete action or stakes carry the beat.",
    };
  }

  if (isWeakCta) {
    return {
      status: "bounce",
      score: 34,
      psychologyTag: "Predictable Payoff",
      explanation:
        "Generic 'follow and check link in bio' outros trigger an instant swipe-away before the loop even closes. Earn the follow by dropping a sharp final twist or an irresistible next-step curiosity hook.",
    };
  }

  if (isSlowFiller) {
    const tag: PsychologyTag =
      wordCount > 28 ? "Cognitive Friction" : "Slow Buildup";
    return {
      status: "pacing",
      score: 52,
      psychologyTag: tag,
      explanation:
        tag === "Cognitive Friction"
          ? "Packing too many clauses into one breath forces the viewer's brain to work overtime while watching at 1.2x mental speed. Split or trim the fluff so every word earns its screen time."
          : genre === "horror"
            ? "Over-explaining mundane routine drains the eerie dread before the threat even appears. Compress the setup into one vivid sensory detail and snap straight to the anomaly."
            : "Lingering on low-stakes setup stalls the dopamine curve right after the hook. Trim the filler words so the story jumps straight to the friction or payoff.",
    };
  }

  if (index === total - 1 && !hasTensionOrContrast) {
    return {
      status: "pacing",
      score: 58,
      psychologyTag: "Predictable Payoff",
      explanation:
        "The ending resolves too neatly, which gives viewers zero reason to rewatch or debate in the comments. Sharpen the final image so it lands like a punchline or lingering shock.",
    };
  }

  if (!hasTensionOrContrast && index < total - 1 && wordCount < 14) {
    return {
      status: "pacing",
      score: 61,
      psychologyTag: "Zero Open Loop",
      explanation:
        "This beat moves fast, but it reads like a flat transition without an unresolved question pulling the viewer forward. Add a quick micro-cliffhanger or sensory contrast to bridge into the next line.",
    };
  }

  return {
    status: "high",
    score: hasTensionOrContrast ? 91 : 84,
  };
}

export function analyzeScriptLocal(
  script: string,
  selectedVibe: VibeId
): AnalysisResult {
  const detectedGenre: DetectedGenre =
    selectedVibe === "auto" ? detectGenreFromText(script) : selectedVibe;

  const blocks = splitScriptIntoBlocks(script);
  let cursorSeconds = 0;

  const lines: DiagnosticLine[] = blocks.map((text, index) => {
    const words = text.split(/\s+/).filter(Boolean).length;
    const duration = Math.max(2, Math.round(words / 2.6));
    const startLabel = formatTimestamp(cursorSeconds);
    const endLabel = formatTimestamp(cursorSeconds + duration);
    cursorSeconds += duration;

    const evaluation = evaluateLine(text, index, blocks.length, detectedGenre);
    return {
      id: `line-${index}`,
      index,
      timestamp: `${startLabel}–${endLabel}`,
      text,
      status: evaluation.status,
      score: evaluation.score,
      psychologyTag: evaluation.psychologyTag,
      explanation: evaluation.explanation,
    };
  });

  const avgScore =
    lines.length > 0
      ? Math.round(lines.reduce((acc, l) => acc + l.score, 0) / lines.length)
      : 0;

  const hookScore = lines[0]?.score ?? 0;
  const middleLines = lines.slice(1, Math.max(2, lines.length - 1));
  const pacingScore =
    middleLines.length > 0
      ? Math.round(
          middleLines.reduce((acc, l) => acc + l.score, 0) / middleLines.length
        )
      : hookScore;
  const payoffScore = lines[lines.length - 1]?.score ?? hookScore;

  const bounceCount = lines.filter((l) => l.status === "bounce").length;
  const pacingCount = lines.filter((l) => l.status === "pacing").length;

  let summary = "Strong retention spine — only micro-tweaks needed.";
  if (bounceCount > 0) {
    summary = `Found ${bounceCount} viewer bounce trap${bounceCount > 1 ? "s" : ""} and ${pacingCount} pacing dip${pacingCount !== 1 ? "s" : ""}. Fix the opener & filler without touching your best lines.`;
  } else if (pacingCount > 0) {
    summary = `Solid hook energy, with ${pacingCount} pacing dip${pacingCount > 1 ? "s" : ""} slowing down the mid-roll.`;
  }

  return {
    overallScore: avgScore,
    hookScore,
    pacingScore,
    payoffScore,
    detectedGenre,
    summary,
    lines,
    engine: "local",
  };
}
