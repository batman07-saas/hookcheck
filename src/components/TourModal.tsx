"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, FileText, Radar, Wand2, ArrowRight } from "lucide-react";

interface TourModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTestWithSample: () => void;
}

const TOUR_STEPS = [
  {
    step: "01",
    title: "Drop Your Rough Draft",
    description:
      "Paste any raw TikTok, Reels, or Shorts script—or tap a preset vibe chip to load a real draft in one click.",
    badge: "Zero Friction Input",
    icon: FileText,
    accent: "from-[#8B5CF6] to-[#06B6D4]",
  },
  {
    step: "02",
    title: "Expose Drop-Off Traps",
    description:
      "See the exact retention psychology behind every slow or boring line—from Throat-Clearing to Zero Open Loops.",
    badge: "Line-by-Line X-Ray",
    icon: Radar,
    accent: "from-[#FB7185] to-[#FBBF24]",
  },
  {
    step: "03",
    title: "Surgical Glow-Up",
    description:
      "Tap smart context-aware Fix-It chips to rewrite only weak lines in a live color-coded side-by-side diff.",
    badge: "Voice Preserved",
    icon: Wand2,
    accent: "from-[#06B6D4] to-[#A3E635]",
  },
];

export function TourModal({
  isOpen,
  onClose,
  onTestWithSample,
}: TourModalProps) {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xl"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel relative w-full max-w-3xl overflow-hidden p-6 sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 font-mono text-xs font-medium text-violet-300">
                  1-CLICK STUDIO TOUR
                </span>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  How HookCheck Turns Mid Drafts Viral
                </h2>
              </div>

              <motion.button
                type="button"
                onClick={onClose}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                aria-label="Close tour modal"
                className="rounded-xl border border-white/10 bg-white/5 p-2 text-zinc-400 transition-colors hover:border-white/20 hover:text-white"
              >
                <X className="h-5 w-5" />
              </motion.button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {TOUR_STEPS.map((item, idx) => {
                const Icon = item.icon;
                const isActive = activeStep === idx;
                return (
                  <motion.button
                    key={item.step}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className={`relative flex flex-col items-start rounded-2xl border p-4 text-left transition-all ${
                      isActive
                        ? "border-cyan-400/50 bg-white/[0.06] shadow-[0_0_30px_-10px_rgba(6,182,212,0.45)]"
                        : "border-white/10 bg-white/[0.02] hover:border-white/20"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${item.accent} text-zinc-950 shadow-lg`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-mono text-xs font-bold text-zinc-500">
                        {item.step}
                      </span>
                    </div>

                    <h3 className="mt-4 text-base font-bold tracking-tight text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                      {item.description}
                    </p>
                    <span className="mt-4 inline-flex rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] font-medium text-cyan-300">
                      {item.badge}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            <div className="mt-7 flex flex-col-reverse items-center justify-between gap-3 border-t border-white/10 pt-5 sm:flex-row">
              <p className="text-xs text-zinc-400">
                Zero dropdowns. Zero robotic rewrites. 100% your creator voice.
              </p>

              <motion.button
                type="button"
                onClick={onTestWithSample}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] via-[#06B6D4] to-[#A3E635] px-5 py-3 text-sm font-bold text-zinc-950 shadow-[0_0_32px_-6px_rgba(163,230,53,0.55)] sm:w-auto"
              >
                Test It With a Sample Script
                <ArrowRight className="h-4 w-4" />
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
