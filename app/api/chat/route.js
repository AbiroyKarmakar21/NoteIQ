export const runtime = "nodejs";
export const maxDuration = 30;

const fail = (error, status = 400) => Response.json({ error }, { status });

const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const MAX_MESSAGES = 20;
const MAX_MSG_CHARS = 2000;

function cleanEnv(value) {
  return String(value || "")
    .trim()
    .replace(/^["']|["']$/g, "");
}

function normalizeModel(value) {
  return cleanEnv(value).replace(/^models\//i, "") || DEFAULT_MODEL;
}

function sanitizeApiError(rawText, status, key) {
  let message = "";
  try {
    const parsed = JSON.parse(rawText);
    message = String(parsed?.error?.message || "");
  } catch {
    message = String(rawText || "");
  }
  if (key) message = message.split(key).join("[redacted]");
  message = message.replace(/AIza[0-9A-Za-z_-]{20,}/g, "[redacted]").replace(/\s+/g, " ").trim().slice(0, 220);
  return message
    ? `Gemini API error (${status}): ${message}`
    : `Gemini API returned HTTP ${status}. Check GEMINI_API_KEY and GEMINI_MODEL.`;
}

function buildSystemInstruction(context = {}) {
  const lines = [
    "You are NoteIQ Tutor, a concise, encouraging, expert study assistant embedded inside the NoteIQ active-recall web app.",
    "Give clear, structured explanations using short Markdown bullets, bold key terms, and brief examples when helpful.",
    "Never fabricate facts from user documents you cannot see. Keep answers focused and scannable (typically under 180 words unless the user asks for a deep dive or study plan).",
  ];

  const view = String(context?.view || "studio");
  lines.push(`Current user view: ${view}.`);

  if (context?.quizTitle) {
    lines.push(`Active deck/quiz title: "${String(context.quizTitle).slice(0, 120)}".`);
  }

  if (view === "quiz" && context?.currentQuestion?.question) {
    const q = context.currentQuestion;
    lines.push(
      `The user is currently taking a quiz on question: "${String(q.question).slice(0, 400)}"`
    );
    if (q.topic) lines.push(`Topic: "${String(q.topic).slice(0, 80)}".`);
    if (Array.isArray(q.options) && q.options.length) {
      lines.push(`Options: ${q.options.map((o, i) => `${"ABCD"[i]}) ${String(o).slice(0, 150)}`).join(" | ")}`);
    }
    if (!q.answered) {
      lines.push(
        "IMPORTANT: The user has NOT submitted an answer to this question yet. Use Socratic nudges and hints rather than directly revealing the correct option — unless they explicitly insist on the full answer."
      );
    } else if (q.explanation) {
      lines.push(`The user already answered. Explanation context: "${String(q.explanation).slice(0, 400)}"`);
    }
  } else if (view === "results") {
    if (typeof context.scorePct === "number") {
      lines.push(`The user just finished a quiz scoring ${context.scorePct}% (${context.correct ?? "?"}/${context.total ?? "?"}).`);
    }
    if (Array.isArray(context.missedQuestions) && context.missedQuestions.length) {
      const sample = context.missedQuestions
        .slice(0, 5)
        .map((m, i) => `${i + 1}. "${String(m.question).slice(0, 160)}" (Correct: ${String(m.correct || "").slice(0, 80)}; Why: ${String(m.explanation || "").slice(0, 160)})`)
        .join("\n");
      lines.push(`Missed questions:\n${sample}`);
    }
  } else if (view === "flashcards" && context?.currentCard?.question) {
    lines.push(
      `The user is studying a flashcard: "${String(context.currentCard.question).slice(0, 300)}" (Topic: ${String(context.currentCard.topic || "General").slice(0, 60)}).`
    );
  } else if (view === "dashboard") {
    if (Array.isArray(context.weakTopics) && context.weakTopics.length) {
      lines.push(
        `User's weak topics: ${context.weakTopics.slice(0, 6).map((t) => `${t.name} (${t.accuracy}%)`).join(", ")}.`
      );
    }
    if (typeof context.averageScore === "number") {
      lines.push(`Overall average score: ${context.averageScore}% across ${context.quizzesTaken ?? 0} quizzes.`);
    }
  }

  return lines.join("\n");
}

export async function POST(req) {
  const key = cleanEnv(process.env.GEMINI_API_KEY);
  if (!key) {
    return fail(
      "GEMINI_API_KEY is not configured on this server. Running in local study-guide mode.",
      503
    );
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return fail("Invalid JSON payload.");
  }

  const rawMessages = Array.isArray(body?.messages) ? body.messages : [];
  const messages = rawMessages
    .slice(-MAX_MESSAGES)
    .map((m) => ({
      role: m?.role === "assistant" || m?.role === "model" ? "model" : "user",
      text: String(m?.text ?? "").trim().slice(0, MAX_MSG_CHARS),
    }))
    .filter((m) => m.text.length > 0);

  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return fail("Send a message to start chatting.");
  }

  // Gemini expects alternating user/model turns starting with user
  const contents = [];
  for (const m of messages) {
    if (!contents.length && m.role !== "user") continue;
    const prev = contents[contents.length - 1];
    if (prev && prev.role === m.role) {
      prev.parts[0].text += `\n${m.text}`;
    } else {
      contents.push({ role: m.role, parts: [{ text: m.text }] });
    }
  }

  const systemInstruction = buildSystemInstruction(body?.context || {});
  const configuredModel = normalizeModel(process.env.GEMINI_MODEL);
  const modelsToTry = [...new Set([configuredModel, DEFAULT_MODEL])];

  let res = null;
  let errText = "";
  try {
    for (const model of modelsToTry) {
      res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": key,
          },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents,
            generationConfig: {
              temperature: 0.5,
              maxOutputTokens: 700,
            },
          }),
        }
      );
      if (res.ok) break;
      errText = await res.text().catch(() => "");
      if (res.status === 404 && model !== DEFAULT_MODEL) continue;
      break;
    }
  } catch {
    return fail("Could not reach the Gemini API. Check your internet connection.", 502);
  }

  if (res.status === 429) {
    return fail("Rate limit reached (429). Wait a moment and ask again.", 429);
  }
  if (!res.ok) {
    console.error("Chat Gemini error:", res.status, errText);
    return fail(sanitizeApiError(errText, res.status, key), res.status === 400 ? 400 : 502);
  }

  try {
    const data = await res.json();
    const blockReason = data?.promptFeedback?.blockReason;
    if (blockReason) {
      return fail(`Message could not be processed (${blockReason}).`, 422);
    }
    const reply =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || "")
        .join("")
        .trim() || "";
    if (!reply) throw new Error("empty");
    return Response.json({ reply });
  } catch {
    return fail("Received an unreadable response from the AI tutor.", 502);
  }
}
