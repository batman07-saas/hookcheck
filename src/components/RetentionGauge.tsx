"use client";

import { useEffect, useState } from "react";
import { motion, animate } from "framer-motion";
import type { AnalysisResult, DetectedGenre } from "@/lib/types";

interface RetentionGaugeProps {
  analysis: AnalysisResult;
}

const GENRE_LABELS: Record<DetectedGenre, string> = {
  horror: "Horror / Mystery",
  whatif: "What-If / Hypothetical",
  storytime: "Storytime / Drama",
  tech: "Tech / Finance",
};

export function RetentionGauge({ analysis }: RetentionGaugeProps) {
  const [displayScore, setDisplayScore] = useState(0);

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const clampedScore = Math.max(0, Math.min(100, analysis.overallScore));
  const targetOffset = circumference - (clampedScore / 100) * circumference;

  useEffect(() => {
    const controls = animate(0, clampedScore, {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplayScore(Math.round(latest)),
    });
    return () => controls.stop();
  }, [clampedScore]);

  const scoreTone =
    clampedScore >= 78
      ? "text-[#A3E635]"
      : clampedScore >= 55
        ? "text-[#FBBF24]"
        : "text-[#FB7185]";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="glass-panel flex flex-col gap-6 p-6 sm:flex-row sm:items-center"
    >
      <div className="relative flex h-36 w-36 shrink-0 items-center justify-center self-center sm:self-auto">
        <svg className="h-36 w-36 -rotate-90" viewBox="0 0 140 140">
          <defs>
            <linearGradient
              id="hookcheckGaugeGrad"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#8B5CF6" />
              <stop offset="50%" stopColor="#06B6D4" />
              <stop offset="100%" stopColor="#A3E635" />
            </linearGradient>
          </defs>
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="10"
          />
          <motion.circle
            key={clampedScore}
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="url(#hookcheckGaugeGrad)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: targetOffset }}
            transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={`font-mono text-3xl font-bold tracking-tight ${scoreTone}`}
          >
            {displayScore}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
            Retention
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-violet-500/30 bg-violet-500/15 px-3 py-1 font-mono text-xs font-semibold text-violet-200">
            Vibe: {GENRE_LABELS[analysis.detectedGenre]}
          </span>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-xs text-zinc-400">
            {analysis.lines.length} Beats Analyzed
          </span>
          <span
            className={`rounded-full border px-3 py-1 font-mono text-xs font-semibold ${
              analysis.engine === "llm"
                ? "border-emerald-400/35 bg-emerald-400/10 text-emerald-300"
                : "border-amber-400/30 bg-amber-400/10 text-amber-300"
            }`}
          >
            {analysis.engine === "llm" ? "Live Gemini AI" : "Local Fallback"}
          </span>
        </div>

        <p className="text-sm leading-relaxed text-zinc-200 sm:text-base">
          {analysis.summary}
        </p>

        <div className="grid grid-cols-3 gap-2 pt-1">
          {[
            { label: "3s Hook", value: analysis.hookScore },
            { label: "Mid Pacing", value: analysis.pacingScore },
            { label: "Payoff", value: analysis.payoffScore },
          ].map((metric) => (
            <div
              key={metric.label}
              className="rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2"
            >
              <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                {metric.label}
              </div>
              <div className="mt-0.5 font-mono text-lg font-bold text-white">
                {metric.value}
                <span className="text-xs text-zinc-500">/100</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
