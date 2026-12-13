"use client";

import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { Zap, Eraser } from "lucide-react";
import { AmbientBackground } from "./AmbientBackground";
import { StudioHeader } from "./StudioHeader";
import { TourModal } from "./TourModal";
import { VibePillBar } from "./VibePillBar";
import { RetentionGauge } from "./RetentionGauge";
import { DiagnosticBreakdown } from "./DiagnosticBreakdown";
import { FixItStudio } from "./FixItStudio";
import { SurgicalDiffView } from "./SurgicalDiffView";
import { SAMPLE_SCRIPTS } from "@/lib/samples";
import type {
  AnalysisResult,
  FixChip,
  FixResponse,
  SampleScript,
  VibeId,
} from "@/lib/types";

export function HookCheckStudio() {
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [vibe, setVibe] = useState<VibeId>("auto");
  const [activeSampleId, setActiveSampleId] = useState<
    SampleScript["id"] | null
  >("horror");
  const [script, setScript] = useState<string>(SAMPLE_SCRIPTS[0].script);

  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeStatusIdx, setAnalyzeStatusIdx] = useState(0);

  const ANALYZE_STATUSES = [
    "Scanning 3s hook...",
    "Checking open loops...",
    "Locking retention...",
  ];

  useEffect(() => {
    if (!isAnalyzing) {
      setAnalyzeStatusIdx(0);
      return;
    }
    const id = setInterval(() => {
      setAnalyzeStatusIdx((prev) => (prev + 1) % ANALYZE_STATUSES.length);
    }, 450);
    return () => clearInterval(id);
  }, [isAnalyzing, ANALYZE_STATUSES.length]);

  const [selectedChipIds, setSelectedChipIds] = useState<string[]>([]);
  const [customInstruction, setCustomInstruction] = useState<string>("");
  const [fixResult, setFixResult] = useState<FixResponse | null>(null);
  const [isFixing, setIsFixing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runAnalysis = useCallback(
    async (targetScript: string, targetVibe: VibeId) => {
      const trimmed = targetScript.trim();
      if (!trimmed) {
        setError("Drop a script first so HookCheck can scan it.");
        return;
      }

      setError(null);
      setIsAnalyzing(true);
      setFixResult(null);
      setSelectedChipIds([]);
      setCustomInstruction("");

      try {
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ script: trimmed, vibe: targetVibe }),
        });
        if (!res.ok) {
          throw new Error("Analysis request failed");
        }
        const data = (await res.json()) as AnalysisResult;
        setAnalysis(data);
      } catch {
        setError("Could not analyze script right now. Please try again.");
      } finally {
        setIsAnalyzing(false);
      }
    },
    []
  );

  const handleLoadSample = useCallback(
    (sample: SampleScript, autoAnalyze = false) => {
      setActiveSampleId(sample.id);
      setScript(sample.script);
      setVibe(sample.vibe);
      setFixResult(null);
      setSelectedChipIds([]);
      setCustomInstruction("");
      setError(null);
      if (autoAnalyze) {
        void runAnalysis(sample.script, sample.vibe);
      }
    },
    [runAnalysis]
  );

  const handleTestWithSampleFromTour = useCallback(() => {
    setIsTourOpen(false);
    const sample = SAMPLE_SCRIPTS[0];
    handleLoadSample(sample, true);
  }, [handleLoadSample]);

  const handleToggleChip = useCallback((chip: FixChip) => {
    setSelectedChipIds((prev) => {
      const exists = prev.includes(chip.id);
      const next = exists
        ? prev.filter((id) => id !== chip.id)
        : [...prev, chip.id];

      setCustomInstruction((currentText) => {
        const parts = currentText
          .split(" • ")
          .map((p) => p.trim())
          .filter(Boolean);

        if (exists) {
          return parts.filter((p) => p !== chip.instruction).join(" • ");
        }
        if (!parts.includes(chip.instruction)) {
          return [...parts, chip.instruction].join(" • ");
        }
        return currentText;
      });

      return next;
    });
  }, []);

  const handleCookFix = useCallback(async () => {
    if (!analysis) return;
    setIsFixing(true);
    setError(null);

    try {
      const res = await fetch("/api/fix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          script,
          analysis,
          selectedChipIds,
          customInstruction,
        }),
      });
      if (!res.ok) {
        throw new Error("Fix request failed");
      }
      const data = (await res.json()) as FixResponse;
      setFixResult(data);
    } catch {
      setError("Could not cook surgical fix. Please try again.");
    } finally {
      setIsFixing(false);
    }
  }, [analysis, customInstruction, script, selectedChipIds]);

  const wordCount = script.trim()
    ? script.trim().split(/\s+/).filter(Boolean).length
    : 0;

  return (
    <div className="relative flex min-h-screen flex-col">
      <AmbientBackground />
      <StudioHeader onOpenTour={() => setIsTourOpen(true)} />

      <TourModal
        isOpen={isTourOpen}
        onClose={() => setIsTourOpen(false)}
        onTestWithSample={handleTestWithSampleFromTour}
      />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* Top Studio Controls + Script Editor */}
        <section className="glass-panel flex flex-col gap-5 p-5 sm:p-7">
          <VibePillBar value={vibe} onChange={setVibe} />

          {/* Quick-Tap Sample Chips */}
          <div className="flex flex-col gap-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Quick-Tap Sample Drafts
            </span>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_SCRIPTS.map((sample) => {
                const isActive = activeSampleId === sample.id;
                return (
                  <motion.button
                    key={sample.id}
                    type="button"
                    onClick={() => handleLoadSample(sample, true)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className={`relative inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                      isActive
                        ? "border-cyan-400/50 text-white"
                        : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeSamplePill"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-[#8B5CF6]/35 to-[#06B6D4]/35 shadow-[0_0_20px_-4px_rgba(6,182,212,0.5)]"
                      />
                    )}
                    <span className="relative z-10">{sample.emoji}</span>
                    <span className="relative z-10">{sample.chipLabel}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Script Textarea */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="hookcheck-script-editor"
                className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400"
              >
                Your Script Draft
              </label>
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-zinc-400">
                  {wordCount} words
                </span>
                {script && (
                  <motion.button
                    type="button"
                    onClick={() => {
                      setScript("");
                      setActiveSampleId(null);
                      setAnalysis(null);
                      setFixResult(null);
                    }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-zinc-400 hover:text-white"
                  >
                    <Eraser className="h-3 w-3" />
                    Clear
                  </motion.button>
                )}
              </div>
            </div>

            <textarea
              id="hookcheck-script-editor"
              rows={6}
              value={script}
              onChange={(e) => {
                setScript(e.target.value);
                setActiveSampleId(null);
              }}
              placeholder="Paste your rough TikTok, Reels, or Shorts script here (one beat per line works best)..."
              className="w-full resize-y rounded-2xl border border-white/10 bg-black/45 p-4 text-sm leading-relaxed text-zinc-100 placeholder:text-zinc-500 focus:border-violet-500/60 focus:outline-none focus:ring-1 focus:ring-cyan-400/40 sm:text-base"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-300">
              {error}
            </div>
          )}

          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-xs text-zinc-400">
              Scans every line for{" "}
              <span className="text-zinc-200">
                Throat-Clearing, Open Loops, Pacing Drops,
              </span>{" "}
              and{" "}
              <span className="text-zinc-200">Cognitive Friction</span>.
            </p>

            <motion.button
              type="button"
              onClick={() => runAnalysis(script, vibe)}
              disabled={isAnalyzing}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] via-[#06B6D4] to-[#A3E635] px-6 py-3.5 text-sm font-extrabold text-zinc-950 shadow-[0_0_32px_-6px_rgba(139,92,246,0.65)] transition-opacity disabled:opacity-60 sm:w-auto"
            >
              <Zap className="h-4 w-4 fill-current" />
              {isAnalyzing ? ANALYZE_STATUSES[analyzeStatusIdx] : "Analyze Script Retention"}
            </motion.button>
          </div>
        </section>

        {/* Results Workspace */}
        {analysis && (
          <section className="flex flex-col gap-8">
            <RetentionGauge analysis={analysis} />

            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <DiagnosticBreakdown lines={analysis.lines} />
              </div>

              <div className="flex flex-col gap-6 lg:col-span-5">
                <FixItStudio
                  detectedGenre={analysis.detectedGenre}
                  selectedChipIds={selectedChipIds}
                  onToggleChip={handleToggleChip}
                  customInstruction={customInstruction}
                  onCustomInstructionChange={setCustomInstruction}
                  onCookFix={handleCookFix}
                  isFixing={isFixing}
                />
              </div>
            </div>

            {fixResult && <SurgicalDiffView fixResult={fixResult} />}
          </section>
        )}
      </main>
    </div>
  );
}
