# HookCheck — AI Retention Strategist for Short-Form Creators

**Live App:** [hookcheck-sigma.vercel.app](https://hookcheck-sigma.vercel.app) *(No sign-up required)*

HookCheck analyzes YouTube Shorts, Instagram Reels, and TikTok scripts line-by-line to catch viewer drop-offs before you hit record—then surgically rewrites only the weak lines while keeping your high-retention lines and personal voice intact.

---

## What It Does

* **Line-by-Line Retention X-Ray:** Breaks your script into timed beats (`0:00–0:04`, `0:04–0:08`, etc.), scores each line (`0–100`), and flags drop-off triggers like *Throat-Clearing*, *Slow Buildup*, *Zero Open Loop*, and *Cognitive Friction*.
* **Retention Diagnostics:** Gives an overall retention score alongside separate **3s Hook**, **Mid Pacing**, and **Payoff** scores.
* **Surgical Script Rewriter:** Rewrites only the weak/bounce lines based on one-tap retention presets or your custom tweak instructions—locking strong lines verbatim so you never lose your voice.
* **Side-by-Side Redline Diff:** Shows exactly what changed line-by-line with one-click copy for your final script.
* **Native English & Hinglish Mirroring:** Automatically detects whether your script is in English or Romanized Hinglish and keeps all diagnostics and rewrites in that exact language.

---

## Tech Stack

* **Framework:** Next.js (App Router, TypeScript)
* **AI Engine:** Google Gemini API (`@google/genai` / REST) with local heuristic fallback
* **Styling:** Tailwind CSS
* **Hosting & Analytics:** Vercel

---


## Run Locally

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/batman07-saas/hookcheck.git](https://github.com/batman07-saas/hookcheck.git)
   cd hookcheck
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Create a `.env.local` file in the root directory and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open http://localhost:3000 in your browser.
