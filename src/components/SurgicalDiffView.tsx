"use client";

import { useMemo, useState } from "react";
import { diffWords } from "diff";
import { motion, AnimatePresence } from "framer-motion";
import { Copy, Check, GitCompareArrows } from "lucide-react";
import type { FixResponse } from "@/lib/types";

interface SurgicalDiffViewProps {
  fixResult: FixResponse;
}

export function SurgicalDiffView({ fixResult }: SurgicalDiffViewProps) {
  const [copied, setCopied] = useState(false);

  const wordParts = useMemo(
    () => diffWords(fixResult.originalScript, fixResult.fixedScript),
    [fixResult.originalScript, fixResult.fixedScript]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fixResult.fixedScript);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="glass-panel flex flex-col gap-5 p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <GitCompareArrows className="h-5 w-5 text-[#A3E635]" />
            <h3 className="text-lg font-bold tracking-tight text-white sm:text-xl">
              Surgical Side-by-Side Diff
            </h3>
            <span
              className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                fixResult.engine === "llm"
                  ? "border-emerald-400/35 bg-emerald-400/10 text-emerald-300"
                  : "border-amber-400/30 bg-amber-400/10 text-amber-300"
              }`}
            >
              {fixResult.engine === "llm" ? "Live Gemini AI" : "Local Fallback"}
            </span>
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            <span className="font-mono text-emerald-300">
              {fixResult.preservedLinesCount}
            </span>{" "}
            strong lines kept verbatim •{" "}
            <span className="font-mono text-cyan-300">
              {fixResult.rewrittenLinesCount}
            </span>{" "}
            weak lines surgically upgraded
          </p>
        </div>

        <motion.button
          type="button"
          onClick={handleCopy}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${
            copied
              ? "bg-[#A3E635] text-zinc-950 shadow-[0_0_24px_-4px_rgba(163,230,53,0.7)]"
              : "border border-white/15 bg-white/10 text-white hover:border-cyan-400/50 hover:bg-white/15"
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            {copied ? (
              <motion.span
                key="copied"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="flex items-center gap-1.5"
              >
                <Check className="h-4 w-4 stroke-[3]" />
                Copied! 🔥
              </motion.span>
            ) : (
              <motion.span
                key="copy"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="flex items-center gap-1.5"
              >
                <Copy className="h-4 w-4" />
                Copy Final Script
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Left Column: Original Script with Coral-Red Removals */}
        <div className="flex flex-col gap-2 rounded-2xl border border-rose-500/20 bg-black/35 p-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-rose-300">
              Original Script
            </span>
            <span className="rounded bg-rose-500/20 px-2 py-0.5 font-mono text-[10px] text-rose-300">
              Weak / Cut Words
            </span>
          </div>

          <div className="whitespace-pre-wrap text-sm leading-7 text-zinc-300">
            {wordParts.map((part, idx) => {
              if (part.added) return null;
              if (part.removed) {
                return (
                  <span
                    key={`orig-${idx}`}
                    className="bg-rose-500/20 text-rose-300 line-through rounded px-1"
                  >
                    {part.value}
                  </span>
                );
              }
              return <span key={`orig-${idx}`}>{part.value}</span>;
            })}
          </div>
        </div>

        {/* Right Column: Surgically Edited Script with Electric Lime-Cyan Additions */}
        <div className="flex flex-col gap-2 rounded-2xl border border-emerald-400/25 bg-black/35 p-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-300">
              Surgically Edited Script
            </span>
            <span className="rounded bg-emerald-400/20 px-2 py-0.5 font-mono text-[10px] text-emerald-200">
              New Surgical Upgrades
            </span>
          </div>

          <div className="whitespace-pre-wrap text-sm leading-7 text-zinc-100">
            {wordParts.map((part, idx) => {
              if (part.removed) return null;
              if (part.added) {
                return (
                  <span
                    key={`new-${idx}`}
                    className="bg-emerald-400/20 text-emerald-200 border-b border-emerald-400/50 rounded px-1"
                  >
                    {part.value}
                  </span>
                );
              }
              return <span key={`new-${idx}`}>{part.value}</span>;
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
