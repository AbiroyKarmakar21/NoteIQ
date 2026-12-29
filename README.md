# NoteIQ

Turn pasted study notes, PDFs, or photos of handwritten pages into interactive quizzes, 3D flashcards, and topic mastery analytics.

## What's Inside

- **Pro Quiz Studio Builder** — Combine pasted notes (plus `.txt`/`.md` import & quick sample notes), **up to 6 PDFs** (up to **100 MB** combined via automatic Gemini Files API upload for large documents, with live payload gauge & document queue), and up to 4 photo uploads in a single quiz.
- **Custom & Advanced Controls** — Preset or **Custom** question counts (`1–50`), preset or **Custom** timers (`1–180 min`), difficulty (`Easy` / `Medium` / `Hard`), format (`Mixed` / `MCQ` / `True/False`), mode (`Exam` / `Instant feedback`), question style (`Balanced` / `Definitions` / `Deep analysis` / `Exam traps`), source citations toggle, custom instructions, and `Ctrl+Enter` quick generate.
- **Focused Quiz Runner** — Keyboard shortcuts (`A–D` or `1–4` answer, `H` hint, `F` flag, `←/→` navigate), pauseable countdown timer with warning states, hint reveals, question flagging, and clickable navigator dots.
- **Instant Feedback & Detailed Review** — Animated circular score ring, subtle celebration for ≥80%, topic accuracy bars, filterable review breakdown (`All` / `Wrong` / `Correct` / `Flagged`), mistake retry drill, and Markdown copy/download + print export.
- **3D Flashcard Study Mode** — Smooth flip cards from any quiz or saved deck, shuffle toggle, hints, `Still learning` / `Got it` self-rating, keyboard controls (`Space`, `1`/`2`, `←/→`), and missed-card review loops.
- **Study Hub Dashboard** — 4 KPI cards (average score, best score, quizzes taken, study streak), interactive SVG trend chart (`Line` / `Bars` toggle with hover tooltips and 75% target line), topic mastery bars, searchable saved decks library, and attempt history.
- **Curated Sample Decks** — Three built-in sample decks (*Cell Biology*, *The First Industrial Revolution*, *JavaScript Core Concepts*) so visitors can explore the full experience before configuring API keys.
- **Light & Dark Themes** — Warm *Paper & Botanical Teal* light theme and *Obsidian & Seafoam* dark theme, persisted automatically.
- **Seamless Local + Cloud Storage** — Works immediately with browser `localStorage` and gracefully syncs to Supabase when configured (preserving the original `results` and `quizzes` table schema).

## Tech Stack

Next.js 16, React 19, Vanilla CSS design system, Google Gemini API, Supabase (optional).

## Run Locally

1. `npm install`
2. Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY` (and optional `GEMINI_MODEL`).
3. *(Optional)* Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to enable cloud accounts and cross-device sync using your `results` and `quizzes` tables.
4. `npm run dev`
