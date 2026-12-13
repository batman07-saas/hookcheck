"use client";

import { motion } from "framer-motion";

export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#07070A]"
    >
      <motion.div
        animate={{
          x: [0, 36, -24, 0],
          y: [0, -28, 20, 0],
          scale: [1, 1.08, 0.96, 1],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute -top-32 left-[-10%] h-[520px] w-[520px] rounded-full bg-violet-600/15 blur-[120px]"
      />

      <motion.div
        animate={{
          x: [0, -40, 25, 0],
          y: [0, 30, -20, 0],
          scale: [1, 0.94, 1.06, 1],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute top-[28%] right-[-8%] h-[480px] w-[480px] rounded-full bg-cyan-500/10 blur-[120px]"
      />

      <motion.div
        animate={{
          x: [0, 20, -25, 0],
          y: [0, -20, 15, 0],
        }}
        transition={{
          duration: 24,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute -bottom-40 left-[30%] h-[420px] w-[420px] rounded-full bg-violet-600/15 blur-[120px]"
      />
    </div>
  );
}
