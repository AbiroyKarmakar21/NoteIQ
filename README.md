<div align="center">

<img src="docs/assets/banner.svg" alt="NoteIQ — Turn messy notes, PDFs & photos into sharp active recall" width="100%" />

<br />

<p>
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16.5-0D6E6E?style=for-the-badge&logo=next.js&logoColor=white" />
  <img alt="React 19" src="https://img.shields.io/badge/React-19.2-141B24?style=for-the-badge&logo=react&logoColor=2DD4BF" />
  <img alt="Google Gemini API" src="https://img.shields.io/badge/Gemini-Files%20API-D4672A?style=for-the-badge&logo=googlegemini&logoColor=white" />
  <img alt="Supabase Optional" src="https://img.shields.io/badge/Supabase-Optional%20Sync-15803D?style=for-the-badge&logo=supabase&logoColor=white" />
  <img alt="PDF Limit 100 MB" src="https://img.shields.io/badge/Multi--PDF-Up%20to%20100%20MB-BE123C?style=for-the-badge" />
</p>

<p>
  <a href="#interactive-walkthrough">Demo</a> ·
  <a href="#features">Features</a> ·
  <a href="#screenshots">Screenshots</a> ·
  <a href="#system-architecture">Architecture</a> ·
  <a href="#project-structure">Structure</a> ·
  <a href="#design-system">Design</a> ·
  <a href="#getting-started">Setup</a> ·
  <a href="#api-reference">API</a> ·
  <a href="#ownership--attribution">Ownership</a>
</p>

</div>

---

## Overview

**NoteIQ** is an active-recall study studio that transforms raw study material — pasted notes, `.txt`/`.md` files, **multiple PDFs (up to 6 files / 100 MB combined)**, and photos of handwritten pages — into tailored practice quizzes, interactive **3D flashcards**, and topic-level mastery analytics.

It is **local-first out of the box**: every visitor can immediately run curated sample decks, flip flashcards, track streaks, and inspect score trends via browser `localStorage`. Adding a `GEMINI_API_KEY` unlocks live multi-source AI generation (including automatic **Gemini Files API** resumable uploads for large PDFs), and adding Supabase credentials enables optional cloud accounts and cross-device syncing.

---

## Interactive Walkthrough

<div align="center">
  <img src="docs/assets/demo.gif" alt="NoteIQ interactive walkthrough across Quiz Studio PRO, Multi-PDF Queue, Dark Mode, Quiz Runner, Results, 3D Flashcards, and Dashboard" width="100%" />
  <p><sub>End-to-end walkthrough of NoteIQ: Quiz Studio PRO → Multi-PDF (100 MB) → Dark Mode → Custom Controls → Quiz Runner → Results → 3D Flashcards → Analytics Dashboard.</sub></p>
</div>

---

## Features

| Module | Capabilities |
| :--- | :--- |
| **Quiz Studio PRO** | Combine **pasted notes** (plus `.txt`/`.md` import & quick-fill samples), **up to 6 PDFs (100 MB combined)**, and **up to 4 photos** (client-side canvas JPEG compression) in one quiz. Live tab counters, context tray, duplicate file skipping, and payload budget gauge. |
| **Custom Exam Controls** | Preset or **Custom** question counts (**1–50 Qs**), preset or **Custom** timers (**1–180 min**), difficulty (`Easy` / `Medium` / `Hard`), format (`Mixed` / `MCQ` / `True / False`), mode (`Exam` / `Instant feedback`), and `Ctrl+Enter` shortcut to generate. |
| **Advanced AI Settings** | Choose cognitive style (`Balanced`, `Definitions`, `Deep analysis`, `Exam traps`), set a custom deck title, supply free-form AI focus instructions, and toggle **source document citations** inside answer explanations. |
| **Focused Quiz Runner** | Keyboard-first UX (`A–D`/`1–4`, `H` hint, `F` flag, `←`/`→` navigate), hint reveals, question flagging, pauseable countdown timer with warning/danger states and blur overlay, instant-feedback slide-ins, clickable navigator dots, and auto scroll-to-top per question. |
| **Results & Exports** | Animated SVG circular score ring, subtle confetti celebration for scores ≥ 80%, accuracy-by-topic horizontal bars, filterable breakdown (`All` / `Wrong` / `Correct` / `Flagged`), expand/collapse all, **Retry mistakes** drill, Markdown copy/download, and print stylesheet. |
| **3D Flashcard Mode** | Smooth CSS 3D flip cards built from any quiz or saved deck with shuffle, independent hint button, `Still learning` / `Got it` self-rating, keyboard shortcuts (`Space`, `1`/`2`, `←`/`→`), accessible backface focus handling, and missed-card review loops. |
| **Study Hub Dashboard** | 4 KPI cards (average score, best score, quizzes taken, study streak), interactive SVG trend chart (`Line` / `Bars` toggle, hover tooltips, 75% target line), topic mastery breakdown, searchable saved decks (`Quiz` / `Cards` / `Delete`), and recent attempt history. |
| **Zero-Key Sample Decks** | Built-in *Cell Biology: Bioenergetics*, *The First Industrial Revolution*, and *JavaScript Core Concepts* decks allow instant exploration without configuring API keys. |
| **Auth & Hybrid Storage** | Optional Supabase email/password auth, password reset, and profile editor inside a crisp modal. Safely degrades to `localStorage` when Supabase is unconfigured or the user is signed out. |
| **Dual Editorial Themes** | *Paper & Botanical Teal* light mode and *Obsidian & Seafoam* dark mode with system-preference detection, persistence, and a zero-flash pre-hydration script. |

---

## Screenshots

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/assets/studio-light.png" alt="Quiz Studio PRO Light Mode" />
      <br /><sub><b>Quiz Studio PRO (Light Mode)</b> — Hero, sample decks & bento builder</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/assets/multi-pdf-light.png" alt="Multi-PDF Upload Queue up to 100 MB" />
      <br /><sub><b>Multi-PDF Queue (100 MB)</b> — Up to 6 PDFs with live budget bar</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/assets/studio-dark.png" alt="Quiz Studio PRO Dark Mode" />
      <br /><sub><b>Dark Mode (Obsidian &amp; Seafoam)</b> — High-contrast multi-PDF queue</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/assets/studio-advanced.png" alt="Custom steppers and advanced studio settings" />
      <br /><sub><b>Custom Controls &amp; Advanced Settings</b> — 1–50 Qs, custom timer &amp; styles</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/assets/quiz-runner.png" alt="Quiz Runner with hint, flag, and instant feedback" />
      <br /><sub><b>Quiz Runner</b> — Hint reveal, flagging &amp; instant green feedback</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/assets/results-view.png" alt="Results view with circular score ring and topic breakdown" />
      <br /><sub><b>Results View</b> — Score ring, topic bars, filters &amp; Markdown export</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/assets/flashcards-front.png" alt="3D Flashcard Front" />
      <br /><sub><b>3D Flashcards (Front)</b> — Active recall prompt with independent hint</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/assets/flashcards-back.png" alt="3D Flashcard Back" />
      <br /><sub><b>3D Flashcards (Back)</b> — Answer, explanation &amp; self-rating</sub>
    </td>
  </tr>
  <tr>
    <td width="64%" align="center">
      <img src="docs/assets/dashboard-light.png" alt="Study Hub Analytics Dashboard" />
      <br /><sub><b>Study Hub Dashboard</b> — KPI cards, SVG trend chart &amp; topic mastery</sub>
    </td>
    <td width="36%" align="center">
      <img src="docs/assets/mobile-studio.png" alt="Mobile responsive view at 390px" width="240" />
      <br /><sub><b>Mobile Responsive (390px)</b> — Single-row tabs &amp; zero overflow</sub>
    </td>
  </tr>
</table>

---

## System Architecture

<div align="center">
  <img src="docs/assets/architecture.svg" alt="NoteIQ System Architecture Diagram" width="100%" />
</div>

### High-Level Component Flow

```mermaid
flowchart LR
    subgraph Sources["1. Study Sources"]
        S1["Pasted Notes / .txt / .md"]
        S2["Up to 6 PDFs (<= 100 MB)"]
        S3["Up to 4 Photos (JPEG shrink)"]
        S4["3 Built-in Sample Decks"]
    end

    subgraph Client["2. Next.js Client UI (React 19)"]
        UI1["QuizForm (Pro Studio)"]
        UI2["QuizRunner + Timer"]
        UI3["ResultsView + Export"]
        UI4["FlashcardsView (3D)"]
        UI5["DashboardView + AuthModal"]
        Store["lib/storage.js"]
    end

    subgraph Server["3. Route Handler"]
        API["POST /api/quiz"]
        Route{"Total PDF > 15 MB?"}
    end

    subgraph External["4. External Services"]
        Inline["Gemini generateContent (inlineData)"]
        Files["Gemini Files API (Resumable Upload)"]
        DB["Supabase (Optional Cloud DB)"]
        Local["Browser localStorage"]
    end

    S1 & S2 & S3 --> UI1
    S4 --> UI2
    UI1 -- "multipart/form-data" --> API
    API --> Route
    Route -- "No (<= 15 MB)" --> Inline
    Route -- "Yes (> 15 MB)" --> Files
    Files -- "fileUri + cleanup DELETE" --> Inline
    Inline -- "Validated JSON Questions" --> UI2
    UI2 --> UI3
    UI2 & UI3 --> UI4
    UI1 & UI3 & UI5 <--> Store
    Store -- "Signed in + Configured" --> DB
    Store -- "Guest / Fallback" --> Local
```

### Large Multi-PDF Request Sequence (`> 15 MB`)

```mermaid
sequenceDiagram
    actor User
    participant UI as QuizForm (Client)
    participant API as POST /api/quiz
    participant Files as Gemini Files API
    participant Gen as Gemini generateContent

    User->>UI: Attach up to 6 PDFs (up to 100 MB) + Custom Settings
    UI->>API: multipart/form-data (notes, files[], photos[], count, style, cite)
    API->>API: Validate counts, MIME types, sizes & construct prompt
    loop For each attached PDF (when total > 15 MB)
        API->>Files: POST /upload/v1beta/files (resumable start)
        Files-->>API: x-goog-upload-url
        API->>Files: POST uploadUrl (binary bytes, upload + finalize)
        Files-->>API: file { name, uri, state }
        opt While state == PROCESSING
            API->>Files: GET /v1beta/{name} (poll 1.5s, max 20x)
        end
    end
    API->>Gen: POST :generateContent (fileData URIs + JSON responseSchema)
    Gen-->>API: Structured quiz JSON
    API->>API: Strip code fences, normalize & bounds-check answer indices
    API-->>Files: DELETE /v1beta/{name} (best-effort cleanup in finally)
    API-->>UI: 200 { questions }
    UI->>UI: Auto-save deck & launch QuizRunner
```

### Hybrid Persistence Strategy

NoteIQ uses a single persistence adapter ([app/lib/storage.js](app/lib/storage.js)) that preserves backward compatibility with the original Supabase table schema:

| Data | Local Mode (`localStorage`) | Cloud Mode (Supabase) |
| :--- | :--- | :--- |
| Quiz Results | `noteiq_results_v2` (up to 100 attempts) | `public.results` (`score`, `total`, `topics`) |
| Saved Decks | `noteiq_quizzes_v2` (up to 40 decks) | `public.quizzes` (`title`, `questions`) |
| Theme Preference | `noteiq_theme` (`light` \| `dark`) | Stored per browser |
| Sync Guard | Automatic when unconfigured or signed out | Falls back locally with toast if cloud insert fails |

---

## Project Structure

```text
NoteIQ/
├── .env.example                 # Template for Gemini & optional Supabase env vars
├── .gitignore                   # Excludes node_modules, .next, .env*.local
├── AGENTS.md                    # Next.js 16 agent conventions notice
├── package.json                 # Scripts & minimal runtime deps (Next 16, React 19, Supabase JS)
├── package-lock.json
├── README.md                    # Project documentation
├── docs/
│   └── assets/                  # README visuals (banner, diagrams, GIFs, screenshots)
│       ├── architecture.svg     # Vector system architecture overview
│       ├── banner.svg           # Custom GitHub hero banner
│       ├── demo.gif             # Animated product walkthrough GIF
│       ├── design-palette.svg   # Dual-theme palette & typography sheet
│       ├── theme-toggle.gif     # Light <-> Dark mode transition GIF
│       ├── studio-light.png     # Quiz Studio PRO (Light Mode)
│       ├── studio-dark.png      # Quiz Studio PRO (Dark Mode, 100 MB queue)
│       ├── multi-pdf-light.png  # Multi-PDF queue (2/6 files, 100 MB budget)
│       ├── studio-advanced.png  # Custom steppers & advanced settings
│       ├── quiz-runner.png      # Active quiz with hint, flag & feedback
│       ├── results-view.png     # Score ring, topic bars & breakdown
│       ├── flashcards-front.png # 3D flashcard front face
│       ├── flashcards-back.png  # 3D flashcard back face & ratings
│       ├── dashboard-light.png  # Study Hub analytics & chart
│       └── mobile-studio.png    # Mobile viewport (390px)
└── app/
    ├── layout.js                # Root layout, next/font/google fonts, theme boot script
    ├── globals.css              # Design tokens, Light/Dark themes, bento layout & print CSS
    ├── page.js                  # View orchestrator (Studio, Quiz, Results, Flashcards, Dashboard)
    ├── Timer.js                 # Pauseable countdown timer with warning states & ref guard
    ├── shrink.js                # Client-side canvas image resizer/compressor (JPEG 0.82)
    ├── supabase.js              # Crash-safe Supabase client initializer (nullable when unset)
    ├── api/
    │   └── quiz/
    │       └── route.js         # POST handler: validation, Files API upload, Gemini JSON parser
    ├── components/
    │   ├── AuthModal.js         # Sign in / Sign up / Reset / Profile modal & local cache controls
    │   ├── DashboardView.js     # KPI cards, SVG Line/Bar chart, mastery bars & saved decks
    │   ├── FlashcardsView.js    # 3D flip card study engine with shuffle, hints & rating loop
    │   ├── Icons.js             # Custom NoteIQ logo mark & Lucide-style inline SVG icon set
    │   ├── Navbar.js            # Sticky frosted header, nav pills, theme toggle & mobile drawer
    │   ├── QuizForm.js          # Pro Quiz Studio: multi-PDF queue, custom steppers & advanced panel
    │   ├── QuizRunner.js        # Keyboard-driven quiz view, instant feedback & navigator dots
    │   ├── ResultsView.js       # Score ring, confetti, topic breakdown, filters & Markdown export
    │   └── Toast.js             # Non-blocking accessible toast notification stack
    └── lib/
        ├── samples.js           # 3 sample note snippets & 3 full demo quiz decks
        └── storage.js           # Unified localStorage/Supabase adapter, streaks & Markdown report
```

---

## Design System

<div align="center">
  <img src="docs/assets/design-palette.svg" alt="NoteIQ Dual Theme Design Palette and Typography" width="100%" />
</div>

<br />

<div align="center">
  <img src="docs/assets/theme-toggle.gif" alt="Smooth transition between Light Paper & Ink and Dark Obsidian & Seafoam themes" width="84%" />
  <p><sub>Seamless theme switching between <b>Paper &amp; Botanical Teal</b> (Light) and <b>Obsidian &amp; Seafoam</b> (Dark), with zero-flash pre-hydration loading.</sub></p>
</div>

### Design Principles
- **Editorial Academic Aesthetic** — Moves away from generic neon gradients toward warm paper texture (`#F6F3EC`), crisp ink typography (`#141B24`), botanical teal primary actions (`#0D6E6E`), and warm amber semantic highlights (`#D4672A`).
- **Tactile Precision Controls** — Recessed bento tiles for configuration, live pill badges for attached sources, subtle dot indicators for difficulty (`Easy` green, `Medium` amber, `Hard` crimson), and glass-frosted sticky navigation.
- **High-Contrast Dark Mode** — Primary button ink switches automatically from `#FFFFFF` (light mode) to `#072420` (dark mode) against `#2DD4BF` seafoam accents so contrast stays crisp.
- **Accessibility & Motion** — Semantic `aria-*` roles, non-nested interactive controls (flashcard flip surface and hint button are siblings with backface `tabIndex`/`aria-hidden` management), visible focus outlines, `prefers-reduced-motion` support, and clean `@media print` stylesheets.

### Keyboard Shortcuts

| Context | Key | Action |
| :--- | :--- | :--- |
| **Quiz Studio** | `Ctrl` + `Enter` / `⌘` + `Enter` | Generate quiz |
| **Quiz Runner** | `A–D` or `1–4` | Select option |
| **Quiz Runner** | `H` / `F` | Toggle hint / Flag question |
| **Quiz Runner** | `←` / `→` / `Enter` | Navigate or finish |
| **Flashcards** | `Space` | Flip card |
| **Flashcards** | `1` / `2` | Rate *Still learning* / *Got it* |
| **Flashcards** | `←` / `→` | Previous / Next card |
| **Modals** | `Esc` | Close Auth/Profile modal |

---

## API Reference

### `POST /api/quiz`

Accepts `multipart/form-data` and returns structured quiz questions grounded strictly in the provided material.

| Field | Type | Default | Constraints / Description |
| :--- | :--- | :--- | :--- |
| `notes` | `string` | `""` | Up to `45,000` chars (min `100` if no PDFs or photos are attached) |
| `files` | `File[]` | `[]` | Up to `6` PDFs, max **100 MB** per file & **100 MB** combined (also accepts legacy `file`) |
| `photos` | `File[]` | `[]` | Up to `4` images, max `4 MB` each (auto-compressed client-side) |
| `count` | `number` | `5` | Integer between `1` and `50` |
| `level` | `enum` | `"medium"` | `"easy"` \| `"medium"` \| `"hard"` |
| `qtype` | `enum` | `"mixed"` | `"mixed"` \| `"mcq"` \| `"tf"` |
| `style` | `enum` | `"balanced"` | `"balanced"` \| `"recall"` \| `"analysis"` \| `"traps"` |
| `cite` | `"0" \| "1"` | `"0"` | `"1"` instructs Gemini to cite source PDF/sections in explanations |
| `focus` | `string` | `""` | Optional custom instructions (up to `600` chars) |

**Success Response (`200 OK`)**
```json
{
  "questions": [
    {
      "question": "What is the main function of cristae?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": 0,
      "topic": "Mitochondria",
      "hint": "Think about folded surface area.",
      "explanation": "Cristae expand inner membrane surface area for ATP synthesis."
    }
  ]
}
```

**Error Codes:** `400` invalid input/size/MIME · `422` content blocked by safety filter · `429` API rate limit · `502` upstream Gemini/upload failure · `503` missing `GEMINI_API_KEY`.

---

## Getting Started

### Prerequisites
- **Node.js 18+** (tested on Node 26)
- A **Google Gemini API key** (required for live generation; optional if only exploring sample decks)
- A **Supabase project** (optional, for cloud accounts & cross-device sync)

### Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/AbiroyKarmakar21/NoteIQ.git
cd NoteIQ

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env.local
# Edit .env.local with your GEMINI_API_KEY (and optional Supabase values)

# 4. Run in development mode
npm run dev

# Or build & run production mode
npm run build
npm run start
```

Open **http://localhost:3000** (or pass `-p <port>` to `next start`).

### Environment Variables

| Variable | Required | Description |
| :--- | :---: | :--- |
| `GEMINI_API_KEY` | For live AI | Google AI Studio API key used by `POST /api/quiz` |
| `GEMINI_MODEL` | No | Defaults to `gemini-3.5-flash-lite` |
| `NEXT_PUBLIC_SUPABASE_URL` | No | Supabase project URL for optional cloud sync |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | No | Supabase publishable/anon key (also checks `NEXT_PUBLIC_SUPABASE_ANON_KEY`) |

### Optional Supabase Schema

If enabling cloud sync, create the `results` and `quizzes` tables with Row-Level Security (RLS) scoped to `auth.uid()`:

```sql
create table public.results (
  id uuid default gen_random_uuid() primary key,
  user_id uuid default auth.uid() not null,
  score integer not null,
  total integer not null,
  topics jsonb not null default '{}'::jsonb,
  created_at timestamptz default now()
);

create table public.quizzes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid default auth.uid() not null,
  title text not null,
  questions jsonb not null,
  created_at timestamptz default now()
);

alter table public.results enable row level security;
alter table public.quizzes enable row level security;

create policy "Users manage own results" on public.results
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own quizzes" on public.quizzes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
```

### Deployment Notes

> **Large PDF Upload Note (100 MB):** Self-hosted Node.js deployments and local servers support the full **100 MB** PDF upload limit via automatic Gemini Files API resumable uploads. If deploying to serverless platforms such as **Vercel**, platform-level request body limits (~4.5 MB on standard serverless functions) apply unless files are uploaded directly from the client to object storage or the Gemini Files API.

---

## Ownership & Attribution

| Role | Name / Handle | Responsibilities |
| :--- | :--- | :--- |
| **Repository Owner & Original Author** | [**AbiroyKarmakar21**](https://github.com/AbiroyKarmakar21) | Original NoteIQ concept, initial Next.js + Gemini + Supabase foundation, repository stewardship |
| **Redesign & Feature Engineering** | [**Abhranil Singha Roy**](mailto:abhranilsingharoy@gmail.com) | Pro Quiz Studio UI/UX redesign, Dual Editorial themes, multi-PDF (100 MB) Files API pipeline, Custom 1–50 Q / 1–180 min controls, 3D Flashcards, Study Hub analytics, local-first storage adapter, accessibility fixes & documentation |

> **AI Assistance Disclosure:** Portions of NoteIQ and its documentation were built with the assistance of AI coding tools. AI-generated quiz questions can occasionally miss nuance or contain mistakes — always cross-check important answers against your primary study notes.

### Contributing
1. Fork the repository and create a feature branch (`git checkout -b feat/your-feature`).
2. Keep dependencies minimal and preserve compatibility with both local mode (`localStorage`) and Supabase mode (`results` / `quizzes`).
3. Verify `npm run build` passes cleanly before opening a Pull Request.

### License
No explicit open-source `LICENSE` file is currently included in this repository. All rights remain reserved by the repository owner (**AbiroyKarmakar21**) unless a license is added.

---

<div align="center">
  <sub>Built for focused learners · Stop re-reading passively — test what you actually know.</sub>
</div>
