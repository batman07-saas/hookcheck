"use client";

import { motion } from "framer-motion";
import { Sparkles, PlayCircle } from "lucide-react";

interface StudioHeaderProps {
  onOpenTour: () => void;
}

export function StudioHeader({ onOpenTour }: StudioHeaderProps) {
  return (
    <header className="relative z-10 w-full border-b border-white/10 bg-white/[0.02] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-3">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] via-[#06B6D4] to-[#A3E635] p-[1px] shadow-[0_0_24px_-4px_rgba(139,92,246,0.65)]">
              <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-[#07070A]">
                <Sparkles className="h-4 w-4 text-cyan-300" />
              </div>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              <span className="bg-gradient-to-r from-[#8B5CF6] via-[#06B6D4] to-[#A3E635] bg-clip-text text-transparent drop-shadow-[0_0_24px_rgba(139,92,246,0.45)]">
                HookCheck
              </span>
            </h1>
            <span className="hidden rounded-full border border-lime-400/30 bg-lime-400/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#A3E635] sm:inline-flex">
              Creator Studio
            </span>
          </div>
          <p className="text-sm text-zinc-400 sm:text-base">
            Turn mid scripts into high-retention bangers without losing your voice
          </p>
        </div>

        <motion.button
          type="button"
          onClick={onOpenTour}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className="group relative inline-flex items-center justify-center gap-2 self-start rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#06B6D4] to-[#A3E635] p-[1px] shadow-[0_0_28px_-6px_rgba(6,182,212,0.55)] transition-shadow hover:shadow-[0_0_36px_-4px_rgba(139,92,246,0.75)] sm:self-auto"
        >
          <span className="flex items-center gap-2 rounded-full bg-[#07070A]/90 px-4 py-2 text-sm font-semibold text-white transition-colors group-hover:bg-[#07070A]/75">
            <PlayCircle className="h-4 w-4 text-cyan-300" />
            How It Works (1-Click Tour)
          </span>
        </motion.button>
      </div>
    </header>
  );
}
