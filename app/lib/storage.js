import { supabase } from "../supabase";

const RESULTS_KEY = "noteiq_results_v2";
const QUIZZES_KEY = "noteiq_quizzes_v2";
const THEME_KEY = "noteiq_theme";

function readJson(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export function getStoredTheme() {
  if (typeof window === "undefined") return "light";
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") return saved;
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  } catch {
    return "light";
  }
}

export function setStoredTheme(theme) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}

export function computeTopics(quiz, picks) {
  const topics = {};
  quiz.forEach((q, n) => {
    const name = (q.topic || "General").trim() || "General";
    const right = picks[n] === q.answer ? 1 : 0;
    const [c, t] = topics[name] || [0, 0];
    topics[name] = [c + right, t + 1];
  });
  return topics;
}

export function makeId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

async function getSession() {
  if (!supabase) return null;
  try {
    const { data } = await supabase.auth.getSession();
    return data?.session ?? null;
  } catch {
    return null;
  }
}

export async function saveResult(quiz, picks, meta = {}) {
  if (!quiz?.length) return { ok: false, target: "none" };
  const score = quiz.reduce((acc, q, n) => acc + (picks[n] === q.answer ? 1 : 0), 0);
  const topics = computeTopics(quiz, picks);
  const localEntry = {
    id: makeId(),
    score,
    total: quiz.length,
    topics,
    level: meta.level || "medium",
    mode: meta.mode || "exam",
    title: meta.title || [...new Set(quiz.map((q) => q.topic).filter(Boolean))].slice(0, 3).join(", ") || "Practice Quiz",
    created_at: new Date().toISOString(),
  };

  const session = await getSession();
  if (session && supabase) {
    // Keep exact existing Supabase schema: { score, total, topics }
    const { error } = await supabase
      .from("results")
      .insert({ score, total: quiz.length, topics });
    if (error) {
      // Fallback locally and surface the warning
      const prev = readJson(RESULTS_KEY, []);
      writeJson(RESULTS_KEY, [localEntry, ...prev].slice(0, 100));
      return { ok: false, target: "local", error: error.message, entry: localEntry };
    }
    return { ok: true, target: "cloud", entry: localEntry };
  }

  const prev = readJson(RESULTS_KEY, []);
  writeJson(RESULTS_KEY, [localEntry, ...prev].slice(0, 100));
  return { ok: true, target: "local", entry: localEntry };
}

export async function saveQuiz(questions, meta = {}) {
  if (!questions?.length) return { ok: false, target: "none" };
  const title =
    meta.title?.trim() ||
    [...new Set(questions.map((q) => q.topic).filter(Boolean))].slice(0, 3).join(", ") ||
    "Untitled Quiz";
  const localEntry = {
    id: makeId(),
    title,
    questions,
    level: meta.level || "medium",
    isDemo: Boolean(meta.isDemo),
    created_at: new Date().toISOString(),
  };

  const session = await getSession();
  if (session && supabase && !meta.isDemo) {
    // Keep exact existing Supabase schema: { title, questions }
    const { error } = await supabase
      .from("quizzes")
      .insert({ title, questions });
    if (error) {
      const prev = readJson(QUIZZES_KEY, []);
      writeJson(QUIZZES_KEY, [localEntry, ...prev].slice(0, 40));
      return { ok: false, target: "local", error: error.message, entry: localEntry };
    }
    return { ok: true, target: "cloud", entry: localEntry };
  }

  const prev = readJson(QUIZZES_KEY, []);
  const deduped = prev.filter(
    (q) =>
      !(
        q.title === localEntry.title &&
        q.questions?.length === localEntry.questions.length &&
        q.questions?.[0]?.question === localEntry.questions?.[0]?.question
      )
  );
  writeJson(QUIZZES_KEY, [localEntry, ...deduped].slice(0, 40));
  return { ok: true, target: "local", entry: localEntry };
}

export async function loadDashboardData(user) {
  if (user && supabase) {
    const [resQ, quizQ] = await Promise.all([
      supabase
        .from("results")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50),
      supabase
        .from("quizzes")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(25),
    ]);
    const error = resQ.error?.message || quizQ.error?.message || "";
    return {
      source: "cloud",
      results: resQ.data || [],
      savedQuizzes: quizQ.data || [],
      error,
    };
  }
  return {
    source: "local",
    results: readJson(RESULTS_KEY, []),
    savedQuizzes: readJson(QUIZZES_KEY, []),
    error: "",
  };
}

export async function deleteSavedQuiz(id, user) {
  if (user && supabase) {
    const { error } = await supabase.from("quizzes").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }
  const prev = readJson(QUIZZES_KEY, []);
  writeJson(
    QUIZZES_KEY,
    prev.filter((q) => q.id !== id)
  );
  return { ok: true };
}

export function clearLocalData() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(RESULTS_KEY);
    window.localStorage.removeItem(QUIZZES_KEY);
  } catch {
    // ignore
  }
}

export function computeStreak(results) {
  if (!results?.length) return 0;
  const days = new Set(
    results
      .map((r) => r.created_at)
      .filter(Boolean)
      .map((d) => {
        const dt = new Date(d);
        if (Number.isNaN(dt.getTime())) return null;
        return `${dt.getFullYear()}-${dt.getMonth()}-${dt.getDate()}`;
      })
      .filter(Boolean)
  );
  if (!days.size) return 0;
  let streak = 0;
  const cursor = new Date();
  const keyOf = (dt) => `${dt.getFullYear()}-${dt.getMonth()}-${dt.getDate()}`;
  if (!days.has(keyOf(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!days.has(keyOf(cursor))) return 0;
  }
  while (days.has(keyOf(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function aggregateTopics(results) {
  const map = new Map();
  for (const row of results || []) {
    const topics = row.topics || {};
    for (const [name, pair] of Object.entries(topics)) {
      if (!Array.isArray(pair) || pair.length < 2) continue;
      const [c, t] = pair;
      const prev = map.get(name) || { name, correct: 0, total: 0 };
      prev.correct += Number(c) || 0;
      prev.total += Number(t) || 0;
      map.set(name, prev);
    }
  }
  return [...map.values()]
    .map((item) => ({
      ...item,
      accuracy: item.total ? Math.round((item.correct / item.total) * 100) : 0,
    }))
    .sort((a, b) => a.accuracy - b.accuracy || b.total - a.total);
}

export function buildMarkdownReport(quiz, picks, title = "NoteIQ Quiz Review") {
  const score = quiz.reduce((a, q, n) => a + (picks[n] === q.answer ? 1 : 0), 0);
  const pct = quiz.length ? Math.round((score / quiz.length) * 100) : 0;
  const lines = [
    `# ${title}`,
    `Score: **${score} / ${quiz.length} (${pct}%)**`,
    `Date: ${new Date().toLocaleDateString()}`,
    "",
  ];
  quiz.forEach((q, idx) => {
    const right = picks[idx] === q.answer;
    lines.push(`## ${idx + 1}. ${q.question}`);
    lines.push(`- Status: ${right ? "Correct" : "Incorrect"}`);
    if (q.topic) lines.push(`- Topic: ${q.topic}`);
    lines.push(`- Your answer: ${q.options[picks[idx]] ?? "Not answered"}`);
    lines.push(`- Correct answer: **${q.options[q.answer]}**`);
    if (q.explanation) lines.push(`- Explanation: ${q.explanation}`);
    lines.push("");
  });
  return lines.join("\n");
}
