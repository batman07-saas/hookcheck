"use client";

import { motion } from "framer-motion";
import type { VibeId } from "@/lib/types";

interface VibeOption {
  id: VibeId;
  label: string;
}

const VIBE_OPTIONS: VibeOption[] = [
  { id: "auto", label: "Auto-Detect Vibe" },
  { id: "whatif", label: "What-If / Hypothetical" },
  { id: "horror", label: "Horror / Creepy" },
  { id: "storytime", label: "Storytime / Drama" },
  { id: "tech", label: "Tech / Finance" },
];

interface VibePillBarProps {
  value: VibeId;
  onChange: (vibe: VibeId) => void;
}

export function VibePillBar({ value, onChange }: VibePillBarProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          Script Vibe Mode
        </span>
        <span className="font-mono text-[11px] text-cyan-400/80">
          Tap to lock niche
        </span>
      </div>

      <div
        role="radiogroup"
        aria-label="Script Vibe Mode"
        className="flex flex-wrap gap-1.5 rounded-2xl border border-white/10 bg-white/[0.03] p-1.5 backdrop-blur-xl"
      >
        {VIBE_OPTIONS.map((option) => {
          const isActive = value === option.id;
          return (
            <motion.button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isActive}
              onClick={() => onChange(option.id)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className={`relative rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                isActive ? "text-white" : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="activeVibePill"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#8B5CF6]/90 to-[#06B6D4]/90 shadow-[0_0_24px_-4px_rgba(139,92,246,0.65)]"
                />
              )}
              <span className="relative z-10 whitespace-nowrap">
                {option.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
