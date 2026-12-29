"use client";
import { useMemo, useState } from "react";
import { buildMarkdownReport, computeTopics } from "../lib/storage";
import { AnimatedNumber } from "./Motion";
import {
  IconCheck,
  IconX,
  IconFlag,
  IconRefresh,
  IconLayers,
  IconDownload,
  IconCopy,
  IconPrinter,
  IconChevronDown,
  IconSparkles,
  IconTrophy,
} from "./Icons";

const CONFETTI = [
  { x: 10, color: "#0D6E6E", delay: 0, rot: -20 },
  { x: 20, color: "#D96B27", delay: 0.12, rot: 35 },
  { x: 32, color: "#15803D", delay: 0.05, rot: -15 },
  { x: 44, color: "#EAB308", delay: 0.18, rot: 25 },
  { x: 56, color: "#0D9488", delay: 0.08, rot: -30 },
  { x: 68, color: "#F97316", delay: 0.15, rot: 18 },
  { x: 80, color: "#2DD4BF", delay: 0.04, rot: -24 },
  { x: 90, color: "#D97706", delay: 0.2, rot: 40 },
  { x: 26, color: "#BE123C", delay: 0.24, rot: -10 },
  { x: 62, color: "#0F766E", delay: 0.22, rot: 28 },
];

export default function ResultsView({
  quiz,
  picks,
  flags,
  meta,
  elapsedSeconds,
  onRetryWrong,
  onRetakeAll,
  onOpenFlashcards,
  onNewQuiz,
  onNotify,
  onAskTutor,
}) {
  const [filter, setFilter] = useState("all"); // all | wrong | correct | flagged
  const [expanded, setExpanded] = useState(() => {
    const init = {};
    quiz.forEach((q, n) => {
      if (picks[n] !== q.answer) init[n] = true;
    });
    return init;
  });

  const stats = useMemo(() => {
    let correct = 0;
    let skipped = 0;
    let flaggedCount = 0;
    quiz.forEach((q, n) => {
      if (picks[n] === undefined) skipped += 1;
      else if (picks[n] === q.answer) correct += 1;
      if (flags[n]) flaggedCount += 1;
    });
    const wrong = quiz.length - correct;
    const pct = quiz.length ? Math.round((correct / quiz.length) * 100) : 0;
    return { correct, wrong, skipped, flaggedCount, pct };
  }, [quiz, picks, flags]);

  const topicBreakdown = useMemo(() => {
    const map = computeTopics(quiz, picks);
    return Object.entries(map)
      .map(([name, [c, t]]) => ({
        name,
        correct: c,
        total: t,
        pct: Math.round((c / t) * 100),
      }))
      .sort((a, b) => a.pct - b.pct);
  }, [quiz, picks]);

  const wrongQuestions = quiz.filter((q, n) => picks[n] !== q.answer);

  const visibleItems = quiz
    .map((q, idx) => ({
      q,
      idx,
      right: picks[idx] === q.answer,
      flagged: Boolean(flags[idx]),
    }))
    .filter((item) => {
      if (filter === "wrong") return !item.right;
      if (filter === "correct") return item.right;
      if (filter === "flagged") return item.flagged;
      return true;
    });

  const headline =
    stats.pct === 100
      ? "Flawless mastery"
      : stats.pct >= 80
      ? "Outstanding work"
      : stats.pct >= 60
      ? "Solid progress"
      : "Good warm-up";

  const subline =
    stats.pct === 100
      ? "Every single question nailed. Ready to level up the difficulty?"
      : stats.pct >= 80
      ? "Strong recall across the board. Polish the remaining gaps below."
      : stats.pct >= 60
      ? "You have the core down. Review your missed explanations to lock it in."
      : "Active recall works best when it stretches you. Retry mistakes or flip flashcards.";

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (stats.pct / 100) * circumference;
  const ringTone =
    stats.pct >= 80 ? "good" : stats.pct >= 55 ? "mid" : "low";

  const formatTime = (s) => {
    if (!s || s < 1) return "—";
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return m ? `${m}m ${rem}s` : `${rem}s`;
  };

  async function handleCopy() {
    const md = buildMarkdownReport(quiz, picks, meta?.title || "NoteIQ Review");
    try {
      await navigator.clipboard.writeText(md);
      onNotify?.("Review copied as Markdown", "success");
    } catch {
      onNotify?.("Could not access clipboard", "error");
    }
  }

  function handleDownload() {
    const md = buildMarkdownReport(quiz, picks, meta?.title || "NoteIQ Review");
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(meta?.title || "noteiq-review").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.md`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify?.("Downloaded Markdown review", "success");
  }

  const allExpanded = visibleItems.every((i) => expanded[i.idx]);
  function toggleAll() {
    const next = { ...expanded };
    visibleItems.forEach((i) => {
      next[i.idx] = !allExpanded;
    });
    setExpanded(next);
  }

  return (
    <section className="results-shell">
      <div className="results-hero">
        {stats.pct >= 80 && (
          <div className="confetti-layer" aria-hidden="true">
            {CONFETTI.map((c, idx) => (
              <span
                key={idx}
                style={{
                  left: `${c.x}%`,
                  background: c.color,
                  animationDelay: `${c.delay}s`,
                  "--rot": `${c.rot}deg`,
                }}
              />
            ))}
          </div>
        )}

        <div className="ring-wrap">
          <svg width="144" height="144" viewBox="0 0 144 144" className="score-ring">
            <circle className="ring-track" cx="72" cy="72" r={radius} strokeWidth="11" />
            <circle
              className={`ring-value ${ringTone}`}
              cx="72"
              cy="72"
              r={radius}
              strokeWidth="11"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
          </svg>
          <div className="ring-center">
            <span className="ring-pct mono">
              <AnimatedNumber value={stats.pct} suffix="%" duration={820} />
            </span>
            <span className="ring-frac mono">
              {stats.correct}/{quiz.length}
            </span>
          </div>
        </div>

        <div className="results-copy">
          <span className="eyebrow">
            <IconTrophy size={14} /> Session Complete
          </span>
          <h1>{headline}</h1>
          <p>{subline}</p>

          <div className="summary-pills">
            <span className="sum-pill good">
              <IconCheck size={14} /> {stats.correct} Correct
            </span>
            <span className="sum-pill bad">
              <IconX size={14} /> {stats.wrong - stats.skipped} Incorrect
            </span>
            {stats.skipped > 0 && (
              <span className="sum-pill muted">{stats.skipped} Skipped</span>
            )}
            <span className="sum-pill muted mono">Time: {formatTime(elapsedSeconds)}</span>
          </div>
        </div>
      </div>

      <div className="results-actions">
        {wrongQuestions.length > 0 && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onRetryWrong(wrongQuestions)}
          >
            <IconRefresh size={16} />
            <span>Retry {wrongQuestions.length} mistake{wrongQuestions.length === 1 ? "" : "s"}</span>
          </button>
        )}
        <button type="button" className="btn btn-secondary" onClick={onOpenFlashcards}>
          <IconLayers size={16} />
          <span>Study flashcards</span>
        </button>
        <button type="button" className="btn btn-outline" onClick={onRetakeAll}>
          <IconRefresh size={15} />
          <span>Retake all</span>
        </button>
        <button type="button" className="btn btn-outline" onClick={onNewQuiz}>
          <IconSparkles size={15} />
          <span>New quiz</span>
        </button>
        {onAskTutor && wrongQuestions.length > 0 && (
          <button
            type="button"
            className="btn btn-outline tutor-cta-btn"
            onClick={() => onAskTutor("Summarize my mistakes and explain how to fix them.")}
          >
            <IconSparkles size={15} />
            <span>Explain mistakes</span>
          </button>
        )}

        <div className="export-group">
          <button
            type="button"
            className="icon-btn"
            onClick={handleCopy}
            title="Copy review as Markdown"
            aria-label="Copy review as Markdown"
          >
            <IconCopy size={16} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={handleDownload}
            title="Download Markdown review"
            aria-label="Download Markdown review"
          >
            <IconDownload size={16} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => window.print()}
            title="Print report"
            aria-label="Print report"
          >
            <IconPrinter size={16} />
          </button>
        </div>
      </div>

      {topicBreakdown.length > 0 && (
        <div className="panel-card">
          <h2 className="section-label">Accuracy by topic</h2>
          <div className="topic-bars">
            {topicBreakdown.map((t) => (
              <div key={t.name} className="topic-bar-row">
                <div className="topic-bar-head">
                  <strong>{t.name}</strong>
                  <span className="mono">
                    {t.correct}/{t.total} ({t.pct}%)
                  </span>
                </div>
                <div className="hbar-track">
                  <span
                    className={`hbar-fill bar-fill-anim ${
                      t.pct >= 80 ? "good" : t.pct >= 55 ? "mid" : "low"
                    }`}
                    style={{ width: `${Math.max(4, t.pct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="review-header">
        <h2>Question breakdown</h2>
        <div className="review-controls">
          <div className="filter-pills">
            {[
              { id: "all", label: `All (${quiz.length})` },
              { id: "wrong", label: `Wrong (${stats.wrong})` },
              { id: "correct", label: `Correct (${stats.correct})` },
              { id: "flagged", label: `Flagged (${stats.flaggedCount})` },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                className={`chip-btn${filter === f.id ? " active" : ""}`}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
          {visibleItems.length > 0 && (
            <button type="button" className="text-btn" onClick={toggleAll}>
              {allExpanded ? "Collapse all" : "Expand all"}
            </button>
          )}
        </div>
      </div>

      {visibleItems.length === 0 ? (
        <div className="empty-mini">No questions match this filter.</div>
      ) : (
        <div key={filter} className="review-list">
          {visibleItems.map(({ q, idx, right, flagged }, order) => {
            const isOpen = Boolean(expanded[idx]);
            return (
              <div
                key={idx}
                className={`review-item stagger-item ${right ? "right" : "wrong"}`}
                style={{ "--i": Math.min(order, 10) }}
              >
                <button
                  type="button"
                  className="review-summary"
                  aria-expanded={isOpen}
                  onClick={() =>
                    setExpanded((prev) => ({ ...prev, [idx]: !prev[idx] }))
                  }
                >
                  <span className={`rev-status ${right ? "right" : "wrong"}`}>
                    {right ? <IconCheck size={15} /> : <IconX size={15} />}
                  </span>
                  <span className="rev-title">
                    <span className="mono rev-num">Q{idx + 1}</span>
                    <span>{q.question}</span>
                  </span>
                  <span className="rev-right-meta">
                    {flagged && (
                      <span className="flag-tag" title="Flagged">
                        <IconFlag size={13} filled />
                      </span>
                    )}
                    {q.topic && <span className="badge badge-subtle hide-sm">{q.topic}</span>}
                    <IconChevronDown
                      size={16}
                      className={isOpen ? "chevron open" : "chevron"}
                    />
                  </span>
                </button>

                {isOpen && (
                  <div className="review-body anim-reveal-down">
                    <div className="answer-compare">
                      <div className={`ans-box ${right ? "good" : "bad"}`}>
                        <small>Your answer</small>
                        <strong>{q.options[picks[idx]] ?? "Not answered"}</strong>
                      </div>
                      {!right && (
                        <div className="ans-box good">
                          <small>Correct answer</small>
                          <strong>{q.options[q.answer]}</strong>
                        </div>
                      )}
                    </div>
                    {q.explanation && (
                      <p className="rev-explanation">{q.explanation}</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
