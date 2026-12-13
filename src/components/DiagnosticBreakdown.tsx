"use client";

import { motion } from "framer-motion";
import type { DiagnosticLine, LineStatus } from "@/lib/types";

interface DiagnosticBreakdownProps {
  lines: DiagnosticLine[];
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: "easeOut" as const },
  },
};

const STATUS_CONFIG: Record<
  LineStatus,
  { label: string; pillClass: string; borderClass: string }
> = {
  high: {
    label: "🔥 High Retention",
    pillClass:
      "border-lime-400/35 bg-lime-400/10 text-[#A3E635] shadow-[0_0_16px_-4px_rgba(163,230,53,0.4)]",
    borderClass: "border-white/10 hover:border-lime-400/30",
  },
  pacing: {
    label: "⚠️ Pacing Drop",
    pillClass:
      "border-amber-400/35 bg-amber-400/10 text-[#FBBF24] shadow-[0_0_16px_-4px_rgba(251,191,36,0.35)]",
    borderClass: "border-amber-400/25 hover:border-amber-400/45",
  },
  bounce: {
    label: "💀 Viewer Bounce",
    pillClass:
      "border-rose-400/40 bg-rose-500/15 text-[#FB7185] shadow-[0_0_16px_-4px_rgba(251,113,133,0.4)]",
    borderClass: "border-rose-400/30 hover:border-rose-400/50",
  },
};

export function DiagnosticBreakdown({ lines }: DiagnosticBreakdownProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold tracking-tight text-white sm:text-xl">
          Line-by-Line Retention X-Ray
        </h2>
        <span className="font-mono text-xs text-zinc-400">
          Priority #1 Diagnostics
        </span>
      </div>

      <motion.div
        key={lines.map((l) => l.id + l.text.slice(0, 8)).join("|")}
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="flex flex-col gap-3"
      >
        {lines.map((line) => {
          const cfg = STATUS_CONFIG[line.status];
          return (
            <motion.div
              key={line.id}
              variants={cardVariants}
              className={`glass-panel p-4 transition-colors sm:p-5 ${cfg.borderClass}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-xs font-semibold text-cyan-300">
                    {line.timestamp}
                  </span>
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-bold ${cfg.pillClass}`}
                  >
                    {cfg.label}
                  </span>
                </div>

                <span className="font-mono text-xs font-semibold text-zinc-400">
                  Score: <span className="text-white">{line.score}</span>/100
                </span>
              </div>

              <p className="mt-3 text-sm font-medium leading-relaxed text-zinc-100 sm:text-base">
                &ldquo;{line.text}&rdquo;
              </p>

              {(line.status === "pacing" || line.status === "bounce") &&
                line.psychologyTag &&
                line.explanation && (
                  <div className="mt-3.5 rounded-xl border border-white/10 bg-black/30 p-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-md px-2 py-0.5 font-mono text-xs font-extrabold uppercase tracking-wide ${
                          line.status === "bounce"
                            ? "bg-rose-500/20 text-[#FB7185]"
                            : "bg-amber-400/20 text-[#FBBF24]"
                        }`}
                      >
                        {line.psychologyTag}
                      </span>
                      <span className="font-mono text-[11px] text-zinc-500">
                        Drop-off Psychology
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                      {line.explanation}
                    </p>
                  </div>
                )}
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
