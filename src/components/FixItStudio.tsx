"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, Sparkles, SlidersHorizontal } from "lucide-react";
import type { DetectedGenre, FixChip } from "@/lib/types";
import { getFixChipsForGenre } from "@/lib/rewriter";

interface FixItStudioProps {
  detectedGenre: DetectedGenre;
  selectedChipIds: string[];
  onToggleChip: (chip: FixChip) => void;
  customInstruction: string;
  onCustomInstructionChange: (value: string) => void;
  onCookFix: () => void;
  isFixing: boolean;
}

export function FixItStudio({
  detectedGenre,
  selectedChipIds,
  onToggleChip,
  customInstruction,
  onCustomInstructionChange,
  onCookFix,
  isFixing,
}: FixItStudioProps) {
  const chips = getFixChipsForGenre(detectedGenre);
  const [fixStatusIdx, setFixStatusIdx] = useState(0);

  const FIX_STATUSES = [
    "Scanning 3s hook...",
    "Checking open loops...",
    "Locking retention...",
  ];

  useEffect(() => {
    if (!isFixing) {
      setFixStatusIdx(0);
      return;
    }
    const id = setInterval(() => {
      setFixStatusIdx((prev) => (prev + 1) % FIX_STATUSES.length);
    }, 450);
    return () => clearInterval(id);
  }, [isFixing, FIX_STATUSES.length]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="glass-panel flex flex-col gap-4 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-lg font-bold tracking-tight text-white">
            <SlidersHorizontal className="h-4 w-4 text-cyan-300" />
            Predictive Context-Aware Fix-It Box
          </h3>
          <p className="mt-0.5 text-xs text-zinc-400">
            Stack multiple AI surgical tweaks tailored to your script&apos;s
            detected vibe, or add your own note.
          </p>
        </div>

        <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
          {selectedChipIds.length} Selected
        </span>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        {chips.map((chip) => {
          const isSelected = selectedChipIds.includes(chip.id);
          return (
            <motion.button
              key={chip.id}
              type="button"
              onClick={() => onToggleChip(chip)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left text-xs font-semibold transition-all sm:text-sm ${
                isSelected
                  ? "border-[#A3E635]/70 bg-gradient-to-r from-[#8B5CF6]/20 via-[#06B6D4]/15 to-[#A3E635]/15 text-white shadow-[0_0_24px_-6px_rgba(163,230,53,0.45)]"
                  : "border-white/10 bg-white/[0.02] text-zinc-300 hover:border-white/25 hover:text-white"
              }`}
            >
              <span className="flex items-center gap-2">
                <span className="text-base">{chip.emoji}</span>
                <span>{chip.label}</span>
              </span>

              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                  isSelected
                    ? "border-[#A3E635] bg-[#A3E635] text-zinc-950"
                    : "border-white/20 bg-white/5 text-transparent"
                }`}
              >
                <Check className="h-3 w-3 stroke-[3]" />
              </span>
            </motion.button>
          );
        })}
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="custom-tweak-input"
          className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400"
        >
          Custom Tweak Prompt Bar
        </label>
        <input
          id="custom-tweak-input"
          type="text"
          value={customInstruction}
          onChange={(e) => onCustomInstructionChange(e.target.value)}
          placeholder="Tap Fix-It chips above or type your own vibe note (e.g. 'sound more deadpan, keep slang')..."
          className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-cyan-400/60 focus:outline-none focus:ring-1 focus:ring-cyan-400/40"
        />
      </div>

      <motion.button
        type="button"
        onClick={onCookFix}
        disabled={isFixing}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] via-[#06B6D4] to-[#A3E635] px-6 py-3.5 text-sm font-extrabold text-zinc-950 shadow-[0_0_32px_-6px_rgba(6,182,212,0.6)] transition-opacity disabled:opacity-60 sm:text-base"
      >
        <Sparkles className="h-4 w-4" />
        {isFixing ? FIX_STATUSES[fixStatusIdx] : "Cook Surgical Fix ✨"}
      </motion.button>
    </motion.div>
  );
}
