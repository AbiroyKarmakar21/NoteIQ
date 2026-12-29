"use client";
import { useEffect, useState } from "react";
import Timer from "../Timer";
import {
  IconArrowLeft,
  IconArrowRight,
  IconCheck,
  IconFlag,
  IconLightbulb,
  IconSparkles,
  IconX,
} from "./Icons";

export default function QuizRunner({
  quiz,
  meta,
  picks,
  onPick,
  flags,
  onToggleFlag,
  currentIndex,
  onChangeIndex,
  minutes,
  onFinish,
  onExit,
  onAskTutor,
}) {
  const [showHint, setShowHint] = useState(false);
  const [paused, setPaused] = useState(false);
  const isLearn = meta?.mode === "learn";

  const q = quiz[currentIndex];
  const picked = picks[currentIndex];
  const answeredCount = quiz.reduce(
    (acc, _, idx) => acc + (picks[idx] !== undefined ? 1 : 0),
    0
  );
  const pct = Math.round(((currentIndex + 1) / quiz.length) * 100);
  const isLast = currentIndex === quiz.length - 1;
  const isFlagged = Boolean(flags[currentIndex]);
  const isTF =
    q?.options?.length === 2 &&
    q.options[0].toLowerCase() === "true" &&
    q.options[1].toLowerCase() === "false";
  const revealFeedback = isLearn && picked !== undefined;

  useEffect(() => {
    setShowHint(false);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [currentIndex]);

  useEffect(() => {
    const onKey = (e) => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) {
        return;
      }
      const k = e.key.toLowerCase();
      if (k === "arrowright" || (k === "enter" && picked !== undefined)) {
        e.preventDefault();
        if (isLast && picked !== undefined) onFinish();
        else if (!isLast) onChangeIndex(currentIndex + 1);
      } else if (k === "arrowleft" && currentIndex > 0) {
        e.preventDefault();
        onChangeIndex(currentIndex - 1);
      } else if (k === "h" && q?.hint) {
        e.preventDefault();
        setShowHint((s) => !s);
      } else if (k === "f") {
        e.preventDefault();
        onToggleFlag(currentIndex);
      } else if (["1", "2", "3", "4"].includes(k)) {
        const idx = Number(k) - 1;
        if (idx < q.options.length && !(isLearn && picked !== undefined)) {
          onPick(currentIndex, idx);
        }
      } else if (["a", "b", "c", "d"].includes(k)) {
        const idx = "abcd".indexOf(k);
        if (idx < q.options.length && !(isLearn && picked !== undefined)) {
          onPick(currentIndex, idx);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [currentIndex, isLast, isLearn, onChangeIndex, onFinish, onPick, onToggleFlag, picked, q]);

  if (!q) return null;

  return (
    <section className="runner-shell">
      <div className="runner-topbar">
        <button type="button" className="btn btn-ghost btn-sm" onClick={onExit}>
          <IconArrowLeft size={16} />
          <span>Exit</span>
        </button>

        <div className="runner-meta">
          <span className="mono runner-count">
            {currentIndex + 1} / {quiz.length}
          </span>
          <span className="runner-answered">{answeredCount} answered</span>
        </div>

        <div className="runner-right">
          {minutes > 0 && (
            <Timer
              minutes={minutes}
              paused={paused}
              onTogglePause={() => setPaused((p) => !p)}
              onEnd={onFinish}
            />
          )}
        </div>
      </div>

      <div className="progress-track" aria-label={`Progress ${pct}%`}>
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>

      <article key={currentIndex} className={`question-card question-enter${paused ? " is-paused" : ""}`}>
        {paused && (
          <div className="pause-overlay">
            <h3>Quiz paused</h3>
            <p>Take a breath. Your progress and timer are waiting.</p>
            <button type="button" className="btn btn-primary" onClick={() => setPaused(false)}>
              Resume quiz
            </button>
          </div>
        )}

        <div className="q-head">
          <div className="q-badges">
            {q.topic && <span className="badge badge-topic">{q.topic}</span>}
            {meta?.level && <span className="badge badge-subtle cap">{meta.level}</span>}
            <span className="badge badge-subtle">
              {isTF ? "True / False" : "Multiple Choice"}
            </span>
            {isLearn && <span className="badge badge-warm">Instant feedback</span>}
          </div>

          <div className="q-tools">
            {q.hint && (
              <button
                type="button"
                className={`tool-btn${showHint ? " active" : ""}`}
                onClick={() => setShowHint((s) => !s)}
                aria-expanded={showHint}
                title="Show hint (H)"
              >
                <IconLightbulb size={15} />
                <span>Hint</span>
              </button>
            )}
            <button
              type="button"
              className={`tool-btn flag-btn${isFlagged ? " active" : ""}`}
              onClick={() => onToggleFlag(currentIndex)}
              aria-pressed={isFlagged}
              title="Flag for review (F)"
            >
              <IconFlag size={15} filled={isFlagged} />
              <span>{isFlagged ? "Flagged" : "Flag"}</span>
            </button>
            {onAskTutor && (
              <button
                type="button"
                className="tool-btn tutor-tool-btn"
                onClick={() =>
                  onAskTutor(
                    picked !== undefined
                      ? "Explain why the correct answer is right for this question."
                      : "Give me a hint without spoiling it"
                  )
                }
                title="Ask NoteIQ Tutor (Ctrl+J)"
              >
                <IconSparkles size={14} />
                <span>Ask AI</span>
              </button>
            )}
          </div>
        </div>

        <h2 className="q-text">{q.question}</h2>

        {showHint && q.hint && (
          <div className="hint-box">
            <IconLightbulb size={16} />
            <span>{q.hint}</span>
          </div>
        )}

        <div className={`options-grid${isTF ? " tf-grid" : ""}`}>
          {q.options.map((opt, idx) => {
            const selected = picked === idx;
            const isCorrect = idx === q.answer;
            let stateClass = "";
            if (revealFeedback) {
              if (isCorrect) stateClass = " is-correct";
              else if (selected && !isCorrect) stateClass = " is-wrong";
              else stateClass = " is-dim";
            } else if (selected) {
              stateClass = " is-selected";
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={revealFeedback}
                className={`option-btn${stateClass}`}
                onClick={() => onPick(currentIndex, idx)}
                aria-pressed={selected}
              >
                <span className="keycap mono">{"ABCD"[idx]}</span>
                <span className="option-text">{opt}</span>
                {revealFeedback && isCorrect && (
                  <span className="opt-mark right">
                    <IconCheck size={16} />
                  </span>
                )}
                {revealFeedback && selected && !isCorrect && (
                  <span className="opt-mark wrong">
                    <IconX size={16} />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {revealFeedback && (
          <div
            className={`instant-feedback ${
              picked === q.answer ? "right" : "wrong"
            }`}
          >
            <strong>
              {picked === q.answer ? "Spot on!" : "Not quite — here's why:"}
            </strong>
            <p>{q.explanation || `The correct answer is ${q.options[q.answer]}.`}</p>
          </div>
        )}

        <div className="q-footer">
          <button
            type="button"
            className="btn btn-outline"
            disabled={currentIndex === 0}
            onClick={() => onChangeIndex(currentIndex - 1)}
          >
            <IconArrowLeft size={16} />
            <span>Previous</span>
          </button>

          {!isLast ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onChangeIndex(currentIndex + 1)}
            >
              <span>{picked === undefined ? "Skip" : "Next"}</span>
              <IconArrowRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={onFinish}
            >
              <IconCheck size={16} />
              <span>Finish & review</span>
            </button>
          )}
        </div>
      </article>

      <div className="navigator-strip" aria-label="Question navigator">
        {quiz.map((item, idx) => {
          const isCur = idx === currentIndex;
          const isDone = picks[idx] !== undefined;
          const isFl = Boolean(flags[idx]);
          let status = "";
          if (isLearn && isDone) {
            status = picks[idx] === item.answer ? " right" : " wrong";
          } else if (isDone) {
            status = " answered";
          }
          return (
            <button
              key={idx}
              type="button"
              className={`nav-dot mono${isCur ? " current" : ""}${status}${isFl ? " flagged" : ""}`}
              onClick={() => onChangeIndex(idx)}
              aria-label={`Jump to question ${idx + 1}${isFl ? " (flagged)" : ""}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      <p className="shortcut-hint">
        Shortcuts: <kbd>A–D</kbd> answer · <kbd>H</kbd> hint · <kbd>F</kbd> flag ·{" "}
        <kbd>←</kbd>/<kbd>→</kbd> navigate
      </p>
    </section>
  );
}
