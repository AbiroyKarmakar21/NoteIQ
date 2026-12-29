"use client";
import { useEffect, useMemo, useState } from "react";
import {
  aggregateTopics,
  computeStreak,
  deleteSavedQuiz,
  loadDashboardData,
} from "../lib/storage";
import { SAMPLE_QUIZZES } from "../lib/samples";
import { AnimatedNumber, ScrollReveal, onSpotlightMove } from "./Motion";
import {
  IconChart,
  IconCloud,
  IconFlame,
  IconHardDrive,
  IconLayers,
  IconPlay,
  IconSearch,
  IconSparkles,
  IconTarget,
  IconTrash,
  IconTrophy,
} from "./Icons";

export default function DashboardView({
  user,
  refreshKey,
  onRetakeQuiz,
  onStudyFlashcards,
  onGoStudio,
  onOpenAuth,
  onNotify,
}) {
  const [data, setData] = useState({
    source: "local",
    results: [],
    savedQuizzes: [],
    error: "",
  });
  const [loading, setLoading] = useState(true);
  const [chartType, setChartType] = useState("line"); // line | bar
  const [hoverIdx, setHoverIdx] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    loadDashboardData(user).then((res) => {
      if (!active) return;
      setData(res);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [user, refreshKey]);

  const metrics = useMemo(() => {
    const rows = data.results;
    const totalCorrect = rows.reduce((a, r) => a + (Number(r.score) || 0), 0);
    const totalQs = rows.reduce((a, r) => a + (Number(r.total) || 0), 0);
    const avg = totalQs ? Math.round((totalCorrect / totalQs) * 100) : 0;
    const best = rows.length
      ? Math.max(
          ...rows.map((r) => (r.total ? Math.round((r.score / r.total) * 100) : 0))
        )
      : 0;
    const streak = computeStreak(rows);
    return { count: rows.length, totalQs, avg, best, streak };
  }, [data.results]);

  const topics = useMemo(() => aggregateTopics(data.results), [data.results]);
  const weakTopics = topics.filter((t) => t.accuracy < 75);

  const chartSeries = useMemo(() => {
    return [...data.results]
      .slice(0, 12)
      .reverse()
      .map((r, idx) => ({
        id: r.id || idx,
        pct: r.total ? Math.round((r.score / r.total) * 100) : 0,
        score: r.score,
        total: r.total,
        date: r.created_at
          ? new Date(r.created_at).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            })
          : `#${idx + 1}`,
      }));
  }, [data.results]);

  const filteredSaved = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return data.savedQuizzes;
    return data.savedQuizzes.filter((s) =>
      (s.title || "").toLowerCase().includes(q)
    );
  }, [data.savedQuizzes, search]);

  async function handleDelete(item) {
    if (!window.confirm(`Remove "${item.title}" from your saved quizzes?`)) return;
    const res = await deleteSavedQuiz(item.id, user);
    if (!res.ok) return onNotify?.(res.error || "Could not delete quiz", "error");
    setData((prev) => ({
      ...prev,
      savedQuizzes: prev.savedQuizzes.filter((q) => q.id !== item.id),
    }));
    onNotify?.("Saved quiz removed", "info");
  }

  return (
    <section className="dash-shell">
      <div className="dash-header">
        <div>
          <span className="eyebrow">
            <IconChart size={14} /> Learning Analytics
          </span>
          <h1>
            {user?.user_metadata?.name
              ? `${user.user_metadata.name.split(" ")[0]}'s study hub`
              : "Your study hub"}
          </h1>
          <p className="muted-copy">
            Track accuracy trends, identify weak topics, and jump back into saved decks.
          </p>
        </div>

        <div className="dash-header-right">
          <button
            type="button"
            className={`sync-pill ${data.source}`}
            onClick={onOpenAuth}
          >
            {data.source === "cloud" ? (
              <>
                <IconCloud size={14} /> Cloud synced
              </>
            ) : (
              <>
                <IconHardDrive size={14} /> Local mode
              </>
            )}
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={onGoStudio}>
            <IconSparkles size={15} /> New quiz
          </button>
        </div>
      </div>

      {data.error && (
        <p className="callout callout-error" role="alert">
          Could not load cloud data: {data.error}
        </p>
      )}

      <div className="kpi-grid">
        <div className="kpi-card spotlight-card" onPointerMove={onSpotlightMove}>
          <span className="kpi-icon teal">
            <IconTarget size={18} />
          </span>
          <div>
            <small>Average score</small>
            <strong className="mono">
              <AnimatedNumber value={metrics.avg} suffix="%" />
            </strong>
            <span className="kpi-sub">{metrics.totalQs} questions answered</span>
          </div>
        </div>

        <div className="kpi-card spotlight-card" onPointerMove={onSpotlightMove}>
          <span className="kpi-icon amber">
            <IconTrophy size={18} />
          </span>
          <div>
            <small>Best score</small>
            <strong className="mono">
              <AnimatedNumber value={metrics.best} suffix="%" />
            </strong>
            <span className="kpi-sub">Personal high</span>
          </div>
        </div>

        <div className="kpi-card spotlight-card" onPointerMove={onSpotlightMove}>
          <span className="kpi-icon green">
            <IconChart size={18} />
          </span>
          <div>
            <small>Quizzes taken</small>
            <strong className="mono">
              <AnimatedNumber value={metrics.count} />
            </strong>
            <span className="kpi-sub">{data.savedQuizzes.length} saved decks</span>
          </div>
        </div>

        <div className="kpi-card spotlight-card" onPointerMove={onSpotlightMove}>
          <span className="kpi-icon rose">
            <IconFlame size={18} />
          </span>
          <div>
            <small>Study streak</small>
            <strong className="mono">
              <AnimatedNumber value={metrics.streak} /> {metrics.streak === 1 ? "day" : "days"}
            </strong>
            <span className="kpi-sub">
              {metrics.streak > 0 ? "Keep it going!" : "Complete a quiz today"}
            </span>
          </div>
        </div>
      </div>

      <div className="dash-grid">
        <div className="panel-card chart-card">
          <div className="panel-head">
            <div>
              <h2>Score trend</h2>
              <p className="tiny-muted">Your last {Math.max(chartSeries.length, 1)} completed sessions</p>
            </div>
            <div className="segmented compact-seg">
              <button
                type="button"
                className={chartType === "line" ? "active" : ""}
                onClick={() => setChartType("line")}
              >
                Line
              </button>
              <button
                type="button"
                className={chartType === "bar" ? "active" : ""}
                onClick={() => setChartType("bar")}
              >
                Bars
              </button>
            </div>
          </div>

          {loading ? (
            <div className="empty-mini">Loading analytics…</div>
          ) : chartSeries.length === 0 ? (
            <div className="empty-chart">
              <p>Complete your first quiz to unlock your score trajectory.</p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onRetakeQuiz(SAMPLE_QUIZZES[0].questions, SAMPLE_QUIZZES[0].title, SAMPLE_QUIZZES[0].level, true)}
              >
                Try Cell Biology sample
              </button>
            </div>
          ) : (
            <ScoreChart
              series={chartSeries}
              type={chartType}
              hoverIdx={hoverIdx}
              setHoverIdx={setHoverIdx}
            />
          )}
        </div>

        <div className="panel-card">
          <div className="panel-head">
            <div>
              <h2>Topic mastery</h2>
              <p className="tiny-muted">
                {weakTopics.length
                  ? `${weakTopics.length} topic${weakTopics.length === 1 ? "" : "s"} below 75%`
                  : "Lowest to highest accuracy"}
              </p>
            </div>
          </div>

          {topics.length === 0 ? (
            <div className="empty-mini">Topic accuracy appears after your first quiz.</div>
          ) : (
            <div className="topic-bars">
              {topics.slice(0, 7).map((t) => (
                <div key={t.name} className="topic-bar-row">
                  <div className="topic-bar-head">
                    <strong>{t.name}</strong>
                    <span className="mono">
                      {t.correct}/{t.total} · {t.accuracy}%
                    </span>
                  </div>
                  <div className="hbar-track">
                    <span
                      className={`hbar-fill bar-fill-anim ${
                        t.accuracy >= 80 ? "good" : t.accuracy >= 55 ? "mid" : "low"
                      }`}
                      style={{ width: `${Math.max(4, t.accuracy)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ScrollReveal>
      <div className="panel-card">
        <div className="panel-head wrap-head">
          <div>
            <h2>Saved decks</h2>
            <p className="tiny-muted">Retake any quiz or flip through it as flashcards</p>
          </div>
          {data.savedQuizzes.length > 0 && (
            <div className="search-wrap">
              <IconSearch size={15} />
              <input
                type="search"
                placeholder="Filter saved decks…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          )}
        </div>

        {filteredSaved.length === 0 ? (
          <div className="empty-saved">
            <p>
              {data.savedQuizzes.length
                ? "No saved decks match your search."
                : "Generated quizzes are automatically saved here so you can revise anytime."}
            </p>
            {!data.savedQuizzes.length && (
              <div className="quick-deck-row">
                {SAMPLE_QUIZZES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => onRetakeQuiz(s.questions, s.title, s.level, true)}
                  >
                    <IconPlay size={13} /> {s.title}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="saved-grid">
            {filteredSaved.map((deck, idx) => (
              <article
                key={deck.id}
                className="saved-card spotlight-card stagger-item"
                style={{ "--i": Math.min(idx, 8) }}
                onPointerMove={onSpotlightMove}
              >
                <div className="saved-card-top">
                  <h3>{deck.title || "Practice Quiz"}</h3>
                  <button
                    type="button"
                    className="icon-btn icon-sm danger-hover"
                    onClick={() => handleDelete(deck)}
                    aria-label={`Delete ${deck.title}`}
                    title="Delete deck"
                  >
                    <IconTrash size={14} />
                  </button>
                </div>
                <div className="saved-meta">
                  <span className="badge badge-subtle mono">
                    {deck.questions?.length || 0} Qs
                  </span>
                  {deck.level && (
                    <span className="badge badge-subtle cap">{deck.level}</span>
                  )}
                  {deck.created_at && (
                    <span className="tiny-muted">
                      {new Date(deck.created_at).toLocaleDateString()}
                    </span>
                  )}
                </div>
                <div className="saved-actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() =>
                      onRetakeQuiz(deck.questions || [], deck.title, deck.level, Boolean(deck.isDemo))
                    }
                  >
                    <IconPlay size={13} /> Quiz
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => onStudyFlashcards(deck.questions || [], deck.title)}
                  >
                    <IconLayers size={13} /> Cards
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
      </ScrollReveal>

      {data.results.length > 0 && (
        <ScrollReveal delay={80}>
        <div className="panel-card">
          <div className="panel-head">
            <h2>Recent attempts</h2>
          </div>
          <div className="history-list">
            {data.results.slice(0, 8).map((r, i) => {
              const pct = r.total ? Math.round((r.score / r.total) * 100) : 0;
              const topicNames = Object.keys(r.topics || {}).slice(0, 3);
              return (
                <div
                  key={r.id || i}
                  className="history-row stagger-item"
                  style={{ "--i": i }}
                >
                  <span className={`score-badge mono ${pct >= 80 ? "good" : pct >= 55 ? "mid" : "low"}`}>
                    {pct}%
                  </span>
                  <div className="history-main">
                    <strong>{r.title || topicNames.join(", ") || "Quiz session"}</strong>
                    <small>
                      {r.score}/{r.total} correct
                      {r.created_at ? ` · ${new Date(r.created_at).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}` : ""}
                    </small>
                  </div>
                  <div className="history-tags hide-sm">
                    {topicNames.map((t) => (
                      <span key={t} className="badge badge-subtle">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        </ScrollReveal>
      )}
    </section>
  );
}

function ScoreChart({ series, type, hoverIdx, setHoverIdx }) {
  const w = 640;
  const h = 210;
  const padL = 38;
  const padR = 18;
  const padT = 22;
  const padB = 34;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;

  const yOf = (pct) => padT + innerH - (pct / 100) * innerH;
  const xOf = (i) =>
    series.length === 1
      ? padL + innerW / 2
      : padL + (i / (series.length - 1)) * innerW;

  const linePath = series
    .map((pt, i) => `${i === 0 ? "M" : "L"}${xOf(i).toFixed(1)},${yOf(pt.pct).toFixed(1)}`)
    .join(" ");

  const areaPath = `${linePath} L${xOf(series.length - 1).toFixed(1)},${(padT + innerH).toFixed(1)} L${xOf(0).toFixed(1)},${(padT + innerH).toFixed(1)} Z`;

  const barW = Math.min(34, (innerW / Math.max(series.length, 1)) * 0.62);
  const activePt = hoverIdx !== null ? series[hoverIdx] : null;

  return (
    <div className="svg-chart-wrap" onMouseLeave={() => setHoverIdx(null)}>
      {activePt && (
        <div
          className="chart-tooltip"
          style={{ left: `${(xOf(hoverIdx) / w) * 100}%` }}
        >
          <strong className="mono">{activePt.pct}%</strong>
          <span>
            {activePt.score}/{activePt.total} · {activePt.date}
          </span>
        </div>
      )}
      <svg viewBox={`0 0 ${w} ${h}`} className="svg-chart" role="img" aria-label="Quiz score trend chart">
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0, 25, 50, 75, 100].map((tick) => {
          const y = yOf(tick);
          return (
            <g key={tick}>
              <line
                x1={padL}
                y1={y}
                x2={w - padR}
                y2={y}
                stroke={tick === 75 ? "var(--accent-warm)" : "var(--border-subtle)"}
                strokeDasharray={tick === 75 ? "5 4" : "none"}
                strokeOpacity={tick === 75 ? 0.6 : 1}
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                className="chart-axis-text"
              >
                {tick}%
              </text>
            </g>
          );
        })}

        {type === "line" ? (
          <>
            {series.length > 1 && <path d={areaPath} fill="url(#areaGrad)" className="chart-area-anim" />}
            {series.length > 1 && (
              <path
                d={linePath}
                pathLength="1"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="chart-line-draw"
              />
            )}
            {series.map((pt, i) => (
              <g
                key={pt.id}
                onMouseEnter={() => setHoverIdx(i)}
                style={{ cursor: "pointer" }}
              >
                <circle cx={xOf(i)} cy={yOf(pt.pct)} r="14" fill="transparent" />
                <circle
                  cx={xOf(i)}
                  cy={yOf(pt.pct)}
                  r={hoverIdx === i ? 7 : 5}
                  fill="var(--surface)"
                  stroke="var(--accent)"
                  strokeWidth="3"
                />
                <text
                  x={xOf(i)}
                  y={h - 10}
                  textAnchor="middle"
                  className="chart-axis-text"
                >
                  {pt.date}
                </text>
              </g>
            ))}
          </>
        ) : (
          series.map((pt, i) => {
            const slot = innerW / series.length;
            const cx = padL + slot * i + slot / 2;
            const topY = yOf(pt.pct);
            const barH = Math.max(4, padT + innerH - topY);
            return (
              <g
                key={pt.id}
                onMouseEnter={() => setHoverIdx(i)}
                style={{ cursor: "pointer" }}
              >
                <rect
                  x={cx - barW / 2}
                  y={topY}
                  width={barW}
                  height={barH}
                  rx="7"
                  className="chart-bar-rise"
                  style={{ animationDelay: `${i * 45}ms` }}
                  fill={hoverIdx === i ? "var(--accent-warm)" : "var(--accent)"}
                  opacity={hoverIdx === null || hoverIdx === i ? 1 : 0.6}
                />
                <text
                  x={cx}
                  y={topY - 6}
                  textAnchor="middle"
                  className="chart-bar-label"
                >
                  {pt.pct}%
                </text>
                <text
                  x={cx}
                  y={h - 10}
                  textAnchor="middle"
                  className="chart-axis-text"
                >
                  {pt.date}
                </text>
              </g>
            );
          })
        )}
      </svg>
    </div>
  );
}
