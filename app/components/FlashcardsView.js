"use client";
import { useEffect, useState } from "react";
import {
  IconArrowLeft,
  IconArrowRight,
  IconCheck,
  IconLightbulb,
  IconRefresh,
  IconShuffle,
  IconSparkles,
  IconX,
} from "./Icons";

export default function FlashcardsView({ deck, title, onBack, onStartQuiz }) {
  const [cards, setCards] = useState(deck);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [ratings, setRatings] = useState({}); // idx -> "got" | "again"
  const [done, setDone] = useState(false);

  useEffect(() => {
    setCards(deck);
    setIdx(0);
    setFlipped(false);
    setShowHint(false);
    setRatings({});
    setDone(false);
  }, [deck]);

  const card = cards[idx];
  const gotCount = Object.values(ratings).filter((r) => r === "got").length;
  const againCards = cards.filter((_, i) => ratings[i] === "again");

  useEffect(() => {
    if (done) return;
    const onKey = (e) => {
      if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "1" && flipped) {
        rate("again");
      } else if (e.key === "2" && flipped) {
        rate("got");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function goPrev() {
    if (idx > 0) {
      setIdx(idx - 1);
      setFlipped(false);
      setShowHint(false);
    }
  }

  function goNext() {
    if (idx < cards.length - 1) {
      setIdx(idx + 1);
      setFlipped(false);
      setShowHint(false);
    } else {
      setDone(true);
    }
  }

  function rate(value) {
    setRatings((prev) => ({ ...prev, [idx]: value }));
    if (idx < cards.length - 1) {
      setIdx(idx + 1);
      setFlipped(false);
      setShowHint(false);
    } else {
      setDone(true);
    }
  }

  function shuffleDeck() {
    const copy = [...cards];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setCards(copy);
    setIdx(0);
    setFlipped(false);
    setShowHint(false);
    setRatings({});
    setDone(false);
  }

  function restart(subset = deck) {
    setCards(subset);
    setIdx(0);
    setFlipped(false);
    setShowHint(false);
    setRatings({});
    setDone(false);
  }

  if (!cards?.length) {
    return (
      <section className="empty-state">
        <h2>No flashcards loaded yet</h2>
        <p>Generate a quiz or pick a sample deck to study it as interactive flashcards.</p>
        <button type="button" className="btn btn-primary" onClick={onBack}>
          Go to Studio
        </button>
      </section>
    );
  }

  if (done) {
    const pct = Math.round((gotCount / cards.length) * 100);
    return (
      <section className="flash-shell">
        <div className="panel-card flash-complete view-enter">
          <span className="eyebrow">
            <IconSparkles size={14} /> Deck complete
          </span>
          <h2>
            You mastered {gotCount} of {cards.length} cards ({pct}%)
          </h2>
          <p>
            {againCards.length
              ? `Keep momentum going — review the ${againCards.length} card${againCards.length === 1 ? "" : "s"} you marked for another pass.`
              : "You felt confident on every card in this deck!"}
          </p>
          <div className="flash-complete-actions">
            {againCards.length > 0 && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => restart(againCards)}
              >
                <IconRefresh size={16} /> Review {againCards.length} still learning
              </button>
            )}
            <button type="button" className="btn btn-secondary" onClick={() => restart(deck)}>
              <IconRefresh size={15} /> Restart full deck
            </button>
            <button type="button" className="btn btn-outline" onClick={onStartQuiz}>
              Take as quiz
            </button>
          </div>
        </div>
      </section>
    );
  }

  const pct = Math.round(((idx + 1) / cards.length) * 100);

  return (
    <section className="flash-shell">
      <div className="flash-topbar">
        <button type="button" className="btn btn-ghost btn-sm" onClick={onBack}>
          <IconArrowLeft size={16} />
          <span>Back</span>
        </button>

        <div className="flash-title-wrap">
          <strong>{title || "Flashcards"}</strong>
          <span className="mono">
            Card {idx + 1} / {cards.length} · {gotCount} mastered
          </span>
        </div>

        <button type="button" className="btn btn-outline btn-sm" onClick={shuffleDeck}>
          <IconShuffle size={14} />
          <span>Shuffle</span>
        </button>
      </div>

      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>

      <div className="flash-stage">
        <div key={idx} className={`flash-card flash-slide-in${flipped ? " flipped" : ""}`}>
          <div className="flash-face flash-front" aria-hidden={flipped}>
            <div className="flash-face-top">
              {card.topic && <span className="badge badge-topic">{card.topic}</span>}
              <span className="badge badge-subtle">Question</span>
            </div>
            <button
              type="button"
              className="flash-flip-surface"
              tabIndex={flipped ? -1 : 0}
              aria-label="Flip card to reveal answer"
              onClick={() => setFlipped(true)}
            >
              <span className="flash-question">{card.question}</span>
            </button>
            {showHint && card.hint && (
              <div className="hint-box anim-reveal-down">
                <IconLightbulb size={15} />
                <span>{card.hint}</span>
              </div>
            )}
            <div className="flash-face-bottom">
              {card.hint ? (
                <button
                  type="button"
                  className="tool-btn"
                  tabIndex={flipped ? -1 : 0}
                  onClick={() => setShowHint((s) => !s)}
                >
                  <IconLightbulb size={14} />
                  <span>{showHint ? "Hide hint" : "Show hint"}</span>
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                className="tap-cue-btn"
                tabIndex={flipped ? -1 : 0}
                onClick={() => setFlipped(true)}
              >
                Tap or press Space to flip
              </button>
            </div>
          </div>

          <div className="flash-face flash-back" aria-hidden={!flipped}>
            <div className="flash-face-top">
              <span className="badge badge-good">Answer</span>
              {card.topic && <span className="badge badge-subtle">{card.topic}</span>}
            </div>
            <button
              type="button"
              className="flash-flip-surface"
              tabIndex={flipped ? 0 : -1}
              aria-label="Flip card back to question"
              onClick={() => setFlipped(false)}
            >
              <span className="flash-answer">{card.options[card.answer]}</span>
              {card.explanation && (
                <span className="flash-explanation">{card.explanation}</span>
              )}
            </button>
            <div className="flash-face-bottom">
              <button
                type="button"
                className="tap-cue-btn"
                tabIndex={flipped ? 0 : -1}
                onClick={() => setFlipped(false)}
              >
                Tap to show question · Rate recall below
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flash-controls">
        <button
          type="button"
          className="icon-btn"
          disabled={idx === 0}
          onClick={goPrev}
          aria-label="Previous card"
        >
          <IconArrowLeft size={18} />
        </button>

        {flipped ? (
          <div className="rate-group">
            <button
              type="button"
              className="btn rate-again"
              onClick={() => rate("again")}
            >
              <IconX size={16} />
              <span>Still learning</span>
            </button>
            <button
              type="button"
              className="btn rate-got"
              onClick={() => rate("got")}
            >
              <IconCheck size={16} />
              <span>Got it</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setFlipped(true)}
          >
            Reveal answer
          </button>
        )}

        <button
          type="button"
          className="icon-btn"
          onClick={goNext}
          aria-label="Next card"
        >
          <IconArrowRight size={18} />
        </button>
      </div>

      <p className="shortcut-hint">
        Shortcuts: <kbd>Space</kbd> flip · <kbd>1</kbd> still learning · <kbd>2</kbd> got it ·{" "}
        <kbd>←</kbd>/<kbd>→</kbd> move
      </p>
    </section>
  );
}
