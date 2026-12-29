"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "./supabase";
import { shrink } from "./shrink";
import { SAMPLE_QUIZZES } from "./lib/samples";
import {
  aggregateTopics,
  getStoredTheme,
  setStoredTheme,
  saveQuiz,
  saveResult,
  makeId,
  loadDashboardData,
} from "./lib/storage";
import Navbar from "./components/Navbar";
import QuizForm from "./components/QuizForm";
import QuizRunner from "./components/QuizRunner";
import ResultsView from "./components/ResultsView";
import FlashcardsView from "./components/FlashcardsView";
import DashboardView from "./components/DashboardView";
import AuthModal from "./components/AuthModal";
import ToastStack from "./components/Toast";
import ChatWidget from "./components/ChatWidget";
import { ScrollReveal, onSpotlightMove } from "./components/Motion";
import {
  IconBookOpen,
  IconChart,
  IconLayers,
  IconPlay,
  IconSparkles,
  IconTarget,
  IconZap,
  IconFileText,
} from "./components/Icons";

export default function Home() {
  const [view, setView] = useState("studio"); // studio | quiz | results | flashcards | dashboard
  const [theme, setTheme] = useState("light");
  const [user, setUser] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [dashRefresh, setDashRefresh] = useState(0);

  // Active quiz state
  const [quiz, setQuiz] = useState([]);
  const [quizMeta, setQuizMeta] = useState({
    title: "",
    level: "medium",
    mode: "exam",
    minutes: 0,
    isDemo: false,
  });
  const [picks, setPicks] = useState([]);
  const [flags, setFlags] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const startedAtRef = useRef(0);
  const savedAttemptRef = useRef(false);

  // Flashcards deck state
  const [deck, setDeck] = useState([]);
  const [deckTitle, setDeckTitle] = useState("");
  const [returnView, setReturnView] = useState("studio");

  // Generator state
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // AI Tutor Chatbot state
  const [chatOpen, setChatOpen] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState("");
  const [dashSummary, setDashSummary] = useState({ weakTopics: [], averageScore: 0, quizzesTaken: 0 });

  const notify = useCallback((message, tone = "info") => {
    const id = makeId();
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const initial = getStoredTheme();
    setTheme(initial);
    document.documentElement.setAttribute("data-theme", initial);
  }, []);

  useEffect(() => {
    loadDashboardData(user).then((res) => {
      const rows = res.results || [];
      const correct = rows.reduce((a, r) => a + (Number(r.score) || 0), 0);
      const total = rows.reduce((a, r) => a + (Number(r.total) || 0), 0);
      const topics = aggregateTopics(rows).filter((t) => t.accuracy < 75);
      setDashSummary({
        weakTopics: topics.slice(0, 6),
        averageScore: total ? Math.round((correct / total) * 100) : 0,
        quizzesTaken: rows.length,
      });
    });
  }, [user, dashRefresh]);

  const askTutor = useCallback(
    (prompt = "") => {
      if (view === "quiz") return;
      setChatOpen(true);
      if (prompt) setPendingPrompt(prompt);
    },
    [view]
  );

  // Exam Integrity: automatically close Tutor whenever entering an active test
  useEffect(() => {
    if (view === "quiz") {
      setChatOpen(false);
      setPendingPrompt("");
    }
  }, [view]);

  const chatContext = useMemo(() => {
    if (view === "quiz" && quiz[currentIndex]) {
      const q = quiz[currentIndex];
      return {
        view,
        quizTitle: quizMeta.title,
        currentQuestion: {
          question: q.question,
          topic: q.topic,
          options: q.options,
          hint: q.hint,
          explanation: picks[currentIndex] !== undefined ? q.explanation : "",
          answered: picks[currentIndex] !== undefined,
        },
      };
    }
    if (view === "results" && quiz.length) {
      const missed = quiz
        .map((q, n) => ({ q, n }))
        .filter(({ q, n }) => picks[n] !== q.answer)
        .map(({ q }) => ({
          question: q.question,
          topic: q.topic,
          correct: q.options[q.answer],
          explanation: q.explanation,
        }));
      const correct = quiz.length - missed.length;
      return {
        view,
        quizTitle: quizMeta.title,
        scorePct: Math.round((correct / quiz.length) * 100),
        correct,
        total: quiz.length,
        missedQuestions: missed,
      };
    }
    if (view === "flashcards" && deck[0]) {
      return {
        view,
        quizTitle: deckTitle,
        currentCard: {
          question: deck[0].question,
          topic: deck[0].topic,
        },
      };
    }
    if (view === "dashboard") {
      return {
        view,
        weakTopics: dashSummary.weakTopics,
        averageScore: dashSummary.averageScore,
        quizzesTaken: dashSummary.quizzesTaken,
      };
    }
    return { view };
  }, [view, quiz, currentIndex, quizMeta.title, picks, deck, deckTitle, dashSummary]);

  useEffect(() => {
    if (!supabase) return;
    const isReset = window.location.search.includes("reset=1");
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (
        session &&
        ((isReset && event === "INITIAL_SESSION") || event === "PASSWORD_RECOVERY")
      ) {
        setAuthOpen(true);
      }
    });
    return () => data.subscription.unsubscribe();
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    setStoredTheme(next);
    document.documentElement.setAttribute("data-theme", next);
  }

  const startQuiz = useCallback(
    (questions, meta = {}) => {
      if (!questions?.length) return;
      const mergedMeta = {
        title:
          meta.title ||
          [...new Set(questions.map((q) => q.topic).filter(Boolean))]
            .slice(0, 3)
            .join(", ") ||
          "Practice Quiz",
        level: meta.level || "medium",
        mode: meta.mode || "exam",
        minutes: meta.minutes || 0,
        isDemo: Boolean(meta.isDemo),
      };
      setQuiz(questions);
      setQuizMeta(mergedMeta);
      setDeck(questions);
      setDeckTitle(mergedMeta.title);
      setPicks([]);
      setFlags({});
      setCurrentIndex(0);
      setElapsedSeconds(0);
      startedAtRef.current = Date.now();
      savedAttemptRef.current = false;
      setView("quiz");
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    []
  );

  const handleFinishQuiz = useCallback(async () => {
    if (savedAttemptRef.current) {
      setView("results");
      return;
    }
    savedAttemptRef.current = true;
    const secs = Math.max(
      1,
      Math.round((Date.now() - (startedAtRef.current || Date.now())) / 1000)
    );
    setElapsedSeconds(secs);
    setView("results");
    window.scrollTo({ top: 0, behavior: "smooth" });

    const res = await saveResult(quiz, picks, quizMeta);
    setDashRefresh((n) => n + 1);
    if (!res.ok && res.error) {
      notify(`Cloud save failed (${res.error}) — stored locally instead`, "error");
    } else if (res.target === "cloud") {
      notify("Score synced to your cloud dashboard", "success");
    }
  }, [notify, picks, quiz, quizMeta]);

  async function handleGenerate(opts) {
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      if (opts.notes?.trim()) form.append("notes", opts.notes);
      for (const pdf of opts.pdfFiles || []) {
        form.append("files", pdf, pdf.name || "document.pdf");
      }
      if (opts.photoFiles?.length) {
        if (opts.photoFiles.length > 4) throw new Error("Choose up to 4 photos.");
        for (const file of opts.photoFiles) {
          form.append("photos", await shrink(file), "page.jpg");
        }
      }
      form.append("count", String(opts.count));
      form.append("level", opts.level);
      form.append("qtype", opts.qtype);
      form.append("style", opts.style || "balanced");
      form.append("cite", opts.citeSources ? "1" : "0");
      if (opts.focus) form.append("focus", opts.focus);

      const res = await fetch("/api/quiz", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create the quiz.");

      const quizTitle =
        opts.title ||
        (opts.pdfFiles?.length === 1
          ? opts.pdfFiles[0].name.replace(/\.pdf$/i, "")
          : "") ||
        [...new Set(data.questions.map((q) => q.topic).filter(Boolean))]
          .slice(0, 3)
          .join(", ") ||
        "Study Quiz";

      await saveQuiz(data.questions, {
        title: quizTitle,
        level: opts.level,
        isDemo: false,
      });
      setDashRefresh((n) => n + 1);
      notify(`Created ${data.questions.length} questions — deck saved!`, "success");
      startQuiz(data.questions, {
        title: quizTitle,
        level: opts.level,
        mode: opts.studyMode,
        minutes: opts.minutes,
        isDemo: false,
      });
    } catch (err) {
      setError(err.message || "Could not make the quiz. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleStartSample(sample, mode = "learn") {
    await saveQuiz(sample.questions, {
      title: sample.title,
      level: sample.level,
      isDemo: true,
    });
    setDashRefresh((n) => n + 1);
    startQuiz(sample.questions, {
      title: sample.title,
      level: sample.level,
      mode,
      minutes: 0,
      isDemo: true,
    });
  }

  function handleNavigate(target) {
    if (view === "quiz" && target !== "quiz") {
      if (!window.confirm("Leave your current quiz session? Unfinished progress won't be scored.")) {
        return;
      }
    }
    if (target === "flashcards") {
      setReturnView(view === "results" ? "results" : "studio");
    }
    setView(target);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleOpenFlashcards(customDeck = null, customTitle = "", from = null) {
    const nextDeck = customDeck || deck;
    if (!nextDeck?.length) return;
    setDeck(nextDeck);
    setDeckTitle(customTitle || deckTitle || quizMeta.title);
    setReturnView(from || view);
    setView("flashcards");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handlePick(index, choice) {
    setPicks((prev) => {
      const next = [...prev];
      next[index] = choice;
      return next;
    });
  }

  function handleToggleFlag(index) {
    setFlags((prev) => ({ ...prev, [index]: !prev[index] }));
  }

  return (
    <div className="app-frame">
      <div className="ambient-aurora" aria-hidden="true">
        <span className="orb orb-1" />
        <span className="orb orb-2" />
        <span className="orb orb-3" />
      </div>

      <Navbar
        view={view}
        quizActive={view === "quiz" || view === "results"}
        onNavigate={handleNavigate}
        hasDeck={deck.length > 0}
        theme={theme}
        onToggleTheme={toggleTheme}
        user={user}
        onOpenAuth={() => setAuthOpen(true)}
      />

      <main className="page-main">
        <div key={view} className="view-enter">
        {view === "studio" && (
          <div className="studio-view">
            <section className="hero-split">
              <div className="hero-copy hero-stagger">
                <span className="eyebrow">
                  <IconSparkles size={14} /> Active Recall Studio
                </span>
                <h1 className="display-title">
                  Turn messy notes into <em>sharp</em> recall.
                </h1>
                <p className="hero-lead">
                  Stop passively re-reading pages. Drop in text, PDFs, or photos of
                  handwritten notes to build tailored quizzes, 3D flashcards, and
                  topic-level mastery tracking.
                </p>

                <div className="hero-features">
                  <div className="feat-chip">
                    <IconFileText size={15} /> Up to 6 PDFs + Notes
                  </div>
                  <div className="feat-chip">
                    <IconLayers size={15} /> 3D Flashcards
                  </div>
                  <div className="feat-chip">
                    <IconZap size={15} /> Custom 1–50 Qs
                  </div>
                  <div className="feat-chip">
                    <IconTarget size={15} /> Weak-Topic Radar
                  </div>
                </div>

                <div className="demo-strip">
                  <div className="demo-strip-head">
                    <strong>No notes handy?</strong>
                    <span>Try a curated sample deck immediately</span>
                  </div>
                  <div className="demo-cards">
                    {SAMPLE_QUIZZES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        className="demo-card spotlight-card"
                        onPointerMove={onSpotlightMove}
                        onClick={() => handleStartSample(s, "learn")}
                      >
                        <div className="demo-card-top">
                          <strong>{s.title}</strong>
                          <span className="demo-play" aria-hidden="true">
                            <IconPlay size={12} />
                          </span>
                        </div>
                        <small>{s.description}</small>
                        <span className="demo-meta mono">
                          {s.questions.length} Qs · {s.level}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="hero-builder">
                <QuizForm
                  onGenerate={handleGenerate}
                  busy={busy}
                  error={error}
                  onClearError={() => setError("")}
                />
              </div>
            </section>

            <ScrollReveal className="how-section">
              <div className="section-head">
                <span className="eyebrow">Simple Workflow</span>
                <h2>From raw notes to exam confidence in three steps</h2>
              </div>

              <div className="steps-grid">
                <article className="step-card spotlight-card stagger-item" style={{ "--i": 0 }} onPointerMove={onSpotlightMove}>
                  <span className="step-num mono">01</span>
                  <span className="step-icon teal">
                    <IconBookOpen size={20} />
                  </span>
                  <h3>Bring your material</h3>
                  <p>
                    Paste lecture outlines, import Markdown or text files, upload up to 6
                    PDFs (100 MB combined), or snap up to 4 photos of handwritten pages.
                  </p>
                </article>

                <article className="step-card spotlight-card stagger-item" style={{ "--i": 1 }} onPointerMove={onSpotlightMove}>
                  <span className="step-num mono">02</span>
                  <span className="step-icon amber">
                    <IconZap size={20} />
                  </span>
                  <h3>Test with real friction</h3>
                  <p>
                    Choose Exam Mode with an optional timer or Instant Feedback Mode with
                    hints, flags, keyboard shortcuts, and 3D flashcards.
                  </p>
                </article>

                <article className="step-card spotlight-card stagger-item" style={{ "--i": 2 }} onPointerMove={onSpotlightMove}>
                  <span className="step-num mono">03</span>
                  <span className="step-icon green">
                    <IconChart size={20} />
                  </span>
                  <h3>Target your weak spots</h3>
                  <p>
                    Visualize accuracy trends, retry only missed questions, export clean
                    Markdown reviews, and keep every deck in your study hub.
                  </p>
                </article>
              </div>
            </ScrollReveal>

            <footer className="site-footer">
              <p>
                Built for focused learners · Works locally out of the box, with optional
                Gemini &amp; Supabase sync. AI questions can occasionally miss nuance —
                always cross-check against your notes.
              </p>
            </footer>
          </div>
        )}

        {view === "quiz" && (
          <QuizRunner
            quiz={quiz}
            meta={quizMeta}
            picks={picks}
            onPick={handlePick}
            flags={flags}
            onToggleFlag={handleToggleFlag}
            currentIndex={currentIndex}
            onChangeIndex={setCurrentIndex}
            minutes={quizMeta.minutes}
            onFinish={handleFinishQuiz}
            onExit={() => handleNavigate("studio")}
          />
        )}

        {view === "results" && (
          <ResultsView
            quiz={quiz}
            picks={picks}
            flags={flags}
            meta={quizMeta}
            elapsedSeconds={elapsedSeconds}
            onRetryWrong={(wrongQs) =>
              startQuiz(wrongQs, {
                ...quizMeta,
                title: `${quizMeta.title} — Mistake Drill`,
                minutes: 0,
              })
            }
            onRetakeAll={() => startQuiz(quiz, quizMeta)}
            onOpenFlashcards={() => handleOpenFlashcards(quiz, quizMeta.title, "results")}
            onNewQuiz={() => setView("studio")}
            onNotify={notify}
            onAskTutor={askTutor}
          />
        )}

        {view === "flashcards" && (
          <FlashcardsView
            deck={deck}
            title={deckTitle}
            onBack={() => setView(returnView)}
            onStartQuiz={() =>
              startQuiz(deck, {
                title: deckTitle,
                level: quizMeta.level,
                mode: "learn",
                minutes: 0,
              })
            }
          />
        )}

        {view === "dashboard" && (
          <DashboardView
            user={user}
            refreshKey={dashRefresh}
            onRetakeQuiz={(qs, t, lvl, isDemo) =>
              startQuiz(qs, { title: t, level: lvl || "medium", mode: "exam", minutes: 0, isDemo })
            }
            onStudyFlashcards={(qs, t) => handleOpenFlashcards(qs, t, "dashboard")}
            onGoStudio={() => setView("studio")}
            onOpenAuth={() => setAuthOpen(true)}
            onNotify={notify}
          />
        )}
        </div>
      </main>

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        user={user}
        onNotify={notify}
        onDataChanged={() => setDashRefresh((n) => n + 1)}
      />

      {view !== "quiz" && (
        <ChatWidget
          open={chatOpen}
          onToggle={(next) =>
            setChatOpen((prev) => (typeof next === "boolean" ? next : !prev))
          }
          context={chatContext}
          pendingPrompt={pendingPrompt}
          onConsumePendingPrompt={() => setPendingPrompt("")}
          onNotify={notify}
        />
      )}

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
