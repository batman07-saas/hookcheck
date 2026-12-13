import type {
  AnalysisResult,
  DetectedGenre,
  FixChip,
  FixResponse,
} from "./types";

export function getFixChipsForGenre(genre: DetectedGenre): FixChip[] {
  if (genre === "horror") {
    return [
      {
        id: "horror-dread",
        emoji: "👻",
        label: "Crank up the dread & tension",
        instruction: "Crank up the dread & sensory tension without sounding corny",
      },
      {
        id: "horror-hook",
        emoji: "⚡",
        label: "Start right at the scary hook",
        instruction: "Start immediately at the eerie hook in the first 3 seconds",
      },
      {
        id: "horror-payoff",
        emoji: "😱",
        label: "Sharpen the shock payoff",
        instruction: "Sharpen the final shock payoff so it lingers",
      },
      {
        id: "horror-trim",
        emoji: "✂️",
        label: "Cut slow setup, keep my eerie tone",
        instruction: "Cut slow setup while keeping my natural eerie tone",
      },
    ];
  }

  if (genre === "whatif") {
    return [
      {
        id: "whatif-stakes",
        emoji: "🤯",
        label: "Make the stakes way crazier",
        instruction: "Escalate the existential stakes and visceral consequences",
      },
      {
        id: "whatif-loop",
        emoji: "🧲",
        label: "Open with an insane curiosity loop",
        instruction: "Open with an instant curiosity loop instead of a lecture",
      },
      {
        id: "whatif-imagery",
        emoji: "🎬",
        label: "Make the imagery more dramatic",
        instruction: "Use cinematic, punchy visual imagery",
      },
      {
        id: "whatif-trim",
        emoji: "✂️",
        label: "Trim the yap, keep my voice",
        instruction: "Trim explanatory yap while preserving my voice",
      },
    ];
  }

  // Storytime / Tech / Explainer
  return [
    {
      id: "explainer-hook",
      emoji: "🔥",
      label: "Hook in the first 3 seconds",
      instruction: "Drop a scroll-stopping 3-second hook right at line 1",
    },
    {
      id: "explainer-pacing",
      emoji: "⚡",
      label: "Faster pacing & punchier lines",
      instruction: "Speed up pacing with shorter, punchier sentences",
    },
    {
      id: "explainer-climax",
      emoji: "🎯",
      label: "Tease the climax earlier",
      instruction: "Tease the payoff or result earlier to open a curiosity loop",
    },
    {
      id: "explainer-preserve",
      emoji: "✂️",
      label: "Keep 90% my words, just fix weak lines",
      instruction: "Keep 90% of my original words and only surgically fix weak lines",
    },
  ];
}

function rewriteWeakLine(
  text: string,
  index: number,
  total: number,
  genre: DetectedGenre,
  instructionsText: string
): string {
  const lower = text.toLowerCase();
  const wantsFastPacing = /faster|trim|cut|keep 90%/i.test(instructionsText);
  const wantsDread = /dread|eerie|shock|scary/i.test(instructionsText);
  const wantsCrazierStakes = /stakes|dramatic|curiosity/i.test(instructionsText);

  // Strip common throat-clearing openers cleanly while preserving creator nouns/topic
  const cleaned = text
    .replace(
      /^(hey guys,?\s*|welcome back to my channel,?\s*|so today i want to (talk about|tell you)\s*|in this video,?\s*we are going to\s*|have you ever wondered\s*)/i,
      ""
    )
    .replace(
      /^(a lot of people think\s*[^,]+,\s*so let me explain\s*)/i,
      ""
    )
    .trim();

  if (index === 0) {
    if (genre === "horror") {
      if (lower.includes("winter") || lower.includes("creepy story")) {
        return wantsDread
          ? "Last winter, my baby monitor turned on at 3:14 AM—and I live completely alone."
          : "Last winter, I heard breathing through a baby monitor I never bought.";
      }
      return wantsDread
        ? `At 3 AM, something inside my house broke the silence: ${cleaned.charAt(0).toLowerCase() + cleaned.slice(1)}`
        : `This happened in three seconds flat: ${cleaned}`;
    }

    if (genre === "whatif") {
      if (lower.includes("gravity")) {
        return wantsCrazierStakes
          ? "If gravity shut off for just five seconds, you wouldn't float—you'd be launched sideways at 1,000 MPH."
          : "What happens the exact millisecond gravity shuts off on Earth for five seconds?";
      }
      return `Stop scrolling—${cleaned.charAt(0).toLowerCase() + cleaned.slice(1)}`;
    }

    if (genre === "tech") {
      if (lower.includes("ai tools") || lower.includes("make some extra money")) {
        return "I built a $0 AI workflow in ten minutes that agencies are quietly paying $1,500 for.";
      }
      return `Here is the exact shortcut nobody talks about: ${cleaned}`;
    }

    return cleaned.length > 10
      ? `Nobody believed me when this happened: ${cleaned}`
      : text;
  }

  // Mid-script slow buildup or cognitive friction
  if (lower.includes("folding laundry") || lower.includes("tuesday night")) {
    return wantsFastPacing
      ? "The house was dead silent—until the hallway went freezing cold."
      : "It was dead silent at midnight when the hallway lights flickered once.";
  }

  if (lower.includes("break down the science") || lower.includes("keeps us on the ground")) {
    return "Here is what actually happens in the first second—and it gets brutal fast.";
  }

  if (lower.includes("basics of automation") || lower.includes("expensive software")) {
    return "Zero paid subscriptions. Just one local trigger that does the heavy lifting.";
  }

  if (lower.includes("walked up the stairs really slowly") || lower.includes("spare bedroom")) {
    return wantsDread
      ? "Every step up those stairs felt like something was waiting at the top."
      : "I crept up the stairs toward the spare room—and the static suddenly cut out.";
  }

  // Weak CTA or predictable ending
  if (index === total - 1) {
    if (lower.includes("follow me") || lower.includes("link in my bio")) {
      return "Save this before I drop the exact template in tomorrow's breakdown.";
    }
    if (genre === "horror" && lower.includes("ran out of the house")) {
      return wantsDread
        ? "When I cracked the closet door, a voice whispered my name—from right behind my ear."
        : "The closet was empty—because the voice whispered my name from right behind me.";
    }
  }

  // Generic surgical tightening for any remaining weak line
  const tightened = cleaned
    .replace(/\b(really|basically|just|actually|kind of|sort of|maybe|random)\b/gi, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.!?])/g, "$1")
    .trim();

  if (tightened !== text && tightened.length > 8) {
    return tightened.charAt(0).toUpperCase() + tightened.slice(1);
  }

  return text;
}

export function rewriteScriptLocal(
  script: string,
  analysis: AnalysisResult,
  selectedChipIds: string[],
  customInstruction: string
): FixResponse {
  const genre: DetectedGenre = analysis.detectedGenre;
  const availableChips = getFixChipsForGenre(genre);
  const activeChips = availableChips.filter((c) =>
    selectedChipIds.includes(c.id)
  );
  const appliedInstructions = [
    ...activeChips.map((c) => c.instruction),
    ...(customInstruction.trim() ? [customInstruction.trim()] : []),
  ];

  const instructionsJoined = appliedInstructions.join(" | ");
  let preservedLinesCount = 0;
  let rewrittenLinesCount = 0;

  const updatedLines = analysis.lines.map((line) => {
    if (line.status === "high") {
      preservedLinesCount += 1;
      return line.text;
    }

    const rewritten = rewriteWeakLine(
      line.text,
      line.index,
      analysis.lines.length,
      genre,
      instructionsJoined
    );

    if (rewritten === line.text) {
      preservedLinesCount += 1;
    } else {
      rewrittenLinesCount += 1;
    }
    return rewritten;
  });

  return {
    originalScript: analysis.lines.map((l) => l.text).join("\n"),
    fixedScript: updatedLines.join("\n"),
    appliedInstructions,
    preservedLinesCount,
    rewrittenLinesCount,
    engine: "local",
  };
}
