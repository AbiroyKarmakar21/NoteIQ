"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { makeId } from "../lib/storage";
import {
  IconCheck,
  IconCopy,
  IconMaximize,
  IconMinimize,
  IconRotateCcw,
  IconSend,
  IconX,
  TutorLogo,
} from "./Icons";

function buildOfflineReply(prompt, context) {
  const q = prompt.toLowerCase();

  if (context?.view === "quiz" && context?.currentQuestion) {
    const cq = context.currentQuestion;
    if (q.includes("hint") || q.includes("clue") || q.includes("stuck")) {
      return cq.hint
        ? `**Hint for this question:**\n\n${cq.hint}\n\n_Re-read each option carefully — try eliminating the two least plausible choices first._`
        : `Focus on the key term in **${cq.topic || "this topic"}** and eliminate any option that contradicts your notes.`;
    }
    if (cq.answered && (q.includes("explain") || q.includes("why"))) {
      return `**Explanation:**\n\n${cq.explanation || "Check the highlighted option in the question card."}`;
    }
    if (q.includes("answer") || q.includes("spoiler")) {
      return `You're in active-recall mode! Try picking an option first so your brain gets the retrieval boost — or toggle **Hint** (\`H\`) for a gentle nudge.`;
    }
  }

  if (context?.view === "results") {
    if (
      (q.includes("mistake") || q.includes("wrong") || q.includes("miss") || q.includes("explain")) &&
      context?.missedQuestions?.length
    ) {
      const items = context.missedQuestions
        .slice(0, 4)
        .map(
          (m, idx) =>
            `${idx + 1}. **${m.topic || "Review"}:** ${m.correct}\n   - ${m.explanation || "Compare this against your notes."}`
        )
        .join("\n");
      return `Here are your missed concepts to lock in:\n\n${items}\n\nTip: hit **Retry mistakes** or **Study flashcards** right below your score ring.`;
    }
  }

  if (q.includes("date") || q.includes("today") || q.includes("time")) {
    const nowStr = new Date().toLocaleString(undefined, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
    return `**Right now (your device clock):**\n- ${nowStr}\n\n*Add \`GEMINI_API_KEY\` to unlock live Google Search answers too!*`;
  }

  if (q.includes("shortcut") || q.includes("key")) {
    return `**NoteIQ Keyboard Shortcuts:**\n- \`Ctrl + Enter\` — Generate quiz in Studio\n- \`A–D\` / \`1–4\` — Pick an answer\n- \`H\` / \`F\` — Toggle hint / Flag question\n- \`←\` / \`→\` — Navigate questions or cards\n- \`Space\` — Flip flashcard\n- \`Ctrl + J\` — Toggle NoteIQ Tutor`;
  }

  if (q.includes("pdf") || q.includes("upload") || q.includes("limit") || q.includes("photo")) {
    return `**Supported Sources in Quiz Studio PRO:**\n- **Notes:** Paste up to \`45,000\` chars or import \`.txt\` / \`.md\`\n- **PDFs:** Up to **6 PDFs** (\`100 MB\` combined — uses Gemini Files API automatically above \`15 MB\`)\n- **Photos:** Up to **4 images** (auto-compressed on-device)\n\nYou can mix all three source types in a single quiz!`;
  }

  if (q.includes("plan") || q.includes("study") || q.includes("weak")) {
    const weak = context?.weakTopics || [];
    if (weak.length) {
      const list = weak
        .slice(0, 4)
        .map((t) => `- **${t.name}** (${t.accuracy}% accuracy) — drill with *Instant feedback* mode`)
        .join("\n");
      return `**Suggested Focus Plan:**\n${list}\n\n1. Start with **3D Flashcards** for 5 minutes.\n2. Run a **10-question Hard** quiz with **Exam traps** style.\n3. Wait 24 hours and retry missed questions.`;
    }
    return `**3-Step Active Recall Loop:**\n1. Build a **10-question Instant feedback** quiz from your notes.\n2. Flag tricky concepts (\`F\`) and review explanations immediately.\n3. Switch to **3D Flashcards** and loop only *Still learning* cards until mastered.`;
  }

  return `I'm running in **Offline Guide** mode because \`GEMINI_API_KEY\` isn't set on this server yet.\n\nI can still help right now with:\n- Hints for your active quiz question\n- Summary of your missed questions\n- Study plans & active-recall tips\n- Multi-PDF limits & keyboard shortcuts\n\nAdd \`GEMINI_API_KEY\` in \`.env.local\` to unlock full open-ended AI tutoring!`;
}

function renderInline(text) {
  const parts = [];
  const regex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|(?<!\w)_[^_\n]+_(?!\w))/g;
  let last = 0;
  let match;
  let k = 0;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    const token = match[0];
    if (token.startsWith("`")) {
      parts.push(<code key={k++}>{token.slice(1, -1)}</code>);
    } else if (token.startsWith("**")) {
      parts.push(<strong key={k++}>{renderInline(token.slice(2, -2))}</strong>);
    } else {
      parts.push(<em key={k++}>{renderInline(token.slice(1, -1))}</em>);
    }
    last = regex.lastIndex;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

function SafeMarkdown({ text }) {
  const lines = String(text || "").split("\n");
  const nodes = [];
  let listBuf = [];
  let listType = null;
  let inCode = false;
  let codeBuf = [];

  const flushList = (key) => {
    if (!listBuf.length) return;
    if (listType === "ol") {
      nodes.push(
        <ol key={key} className="chat-md-list">
          {listBuf.map((li, i) => (
            <li key={i}>{renderInline(li)}</li>
          ))}
        </ol>
      );
    } else {
      nodes.push(
        <ul key={key} className="chat-md-list">
          {listBuf.map((li, i) => (
            <li key={i}>{renderInline(li)}</li>
          ))}
        </ul>
      );
    }
    listBuf = [];
    listType = null;
  };

  lines.forEach((line, idx) => {
    if (line.trim().startsWith("```")) {
      flushList(`fl-${idx}`);
      if (inCode) {
        nodes.push(
          <pre key={`code-${idx}`} className="chat-code">
            <code>{codeBuf.join("\n")}</code>
          </pre>
        );
        codeBuf = [];
        inCode = false;
      } else {
        inCode = true;
      }
      return;
    }
    if (inCode) {
      codeBuf.push(line);
      return;
    }
    const trimmed = line.trim();
    if (!trimmed) {
      flushList(`fl-${idx}`);
      return;
    }
    if (/^[-*]\s+/.test(trimmed)) {
      if (listType === "ol") flushList(`fl-${idx}`);
      listType = "ul";
      listBuf.push(trimmed.replace(/^[-*]\s+/, ""));
      return;
    }
    if (/^\d+\.\s+/.test(trimmed)) {
      if (listType === "ul") flushList(`fl-${idx}`);
      listType = "ol";
      listBuf.push(trimmed.replace(/^\d+\.\s+/, ""));
      return;
    }
    flushList(`fl-${idx}`);
    nodes.push(<p key={`p-${idx}`}>{renderInline(trimmed)}</p>);
  });

  flushList("fl-end");
  if (inCode && codeBuf.length) {
    nodes.push(
      <pre key="code-end" className="chat-code">
        <code>{codeBuf.join("\n")}</code>
      </pre>
    );
  }
  return <div className="chat-md">{nodes}</div>;
}

export default function ChatWidget({
  open,
  onToggle,
  context,
  pendingPrompt,
  onConsumePendingPrompt,
  onNotify,
}) {
  const [expanded, setExpanded] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [offlineMode, setOfflineMode] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      text: "Hi! I'm **NoteIQ Tutor**. Ask me to break down a tricky concept, nudge you with a hint, build a study plan, or explain your missed questions.",
      mode: "ready",
    },
  ]);

  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  const suggestions = useMemo(() => {
    const v = context?.view || "studio";
    if (v === "quiz") {
      return [
        "Give me a hint without spoiling it",
        "Explain this topic simply",
        "How do I eliminate wrong options?",
      ];
    }
    if (v === "results") {
      return [
        "Summarize my mistakes",
        "Make a quick revision plan",
        "Quiz me on my weakest topic",
      ];
    }
    if (v === "flashcards") {
      return [
        "Give me a memory hook for this card",
        "Explain this concept with an analogy",
        "Keyboard shortcuts",
      ];
    }
    if (v === "dashboard") {
      return [
        "Build a study plan from my weak topics",
        "Best active-recall schedule?",
        "Keyboard shortcuts",
      ];
    }
    return [
      "How do multi-PDF uploads work?",
      "Best way to study with NoteIQ?",
      "Show keyboard shortcuts",
    ];
  }, [context?.view]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "j") {
        e.preventDefault();
        onToggle();
      } else if (e.key === "Escape" && open) {
        onToggle(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onToggle]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 160);
    }
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, busy, open]);

  async function sendText(rawText) {
    const text = String(rawText ?? "").trim();
    if (!text || busy) return;

    const userMsg = { id: makeId(), role: "user", text };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setBusy(true);

    try {
      const liveContext = {
        ...context,
        localTime: new Date().toLocaleString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
          timeZoneName: "short",
        }),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
      };

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextHistory
            .filter((m) => m.id !== "welcome")
            .map((m) => ({ role: m.role, text: m.text })),
          context: liveContext,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 503) {
        setOfflineMode(true);
        await new Promise((r) => setTimeout(r, 380));
        setMessages((prev) => [
          ...prev,
          {
            id: makeId(),
            role: "assistant",
            text: buildOfflineReply(text, liveContext),
            mode: "offline",
          },
        ]);
        return;
      }

      if (!res.ok) {
        throw new Error(data?.error || "Could not get a reply.");
      }

      setOfflineMode(false);
      setMessages((prev) => [
        ...prev,
        {
          id: makeId(),
          role: "assistant",
          text: data.reply,
          sources: Array.isArray(data.sources) ? data.sources : [],
          webUsed: Boolean(data.webUsed),
          mode: "ai",
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: makeId(),
          role: "assistant",
          text: `Couldn't reach the tutor right now (${err.message || "network error"}).`,
          mode: "error",
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (open && pendingPrompt) {
      sendText(pendingPrompt);
      onConsumePendingPrompt?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, pendingPrompt]);

  function resetChat() {
    setMessages([
      {
        id: makeId(),
        role: "assistant",
        text: "Fresh slate! What topic or question should we tackle?",
        mode: "ready",
      },
    ]);
  }

  async function copyReply(msg) {
    try {
      await navigator.clipboard.writeText(msg.text);
      setCopiedId(msg.id);
      onNotify?.("Copied tutor reply", "success");
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      onNotify?.("Could not copy text", "error");
    }
  }

  return (
    <div className="chat-root">
      {open && (
        <section
          className={`chat-panel${expanded ? " expanded" : ""}`}
          role="dialog"
          aria-label="NoteIQ AI Study Tutor"
        >
          <header className="chat-header">
            <div className="chat-brand">
              <span className="chat-avatar-orb" aria-hidden="true">
                <TutorLogo size={36} />
              </span>
              <div>
                <strong>NoteIQ Tutor</strong>
                <small className="chat-status">
                  <span className={`chat-dot${offlineMode ? " offline" : ""}`} />
                  {offlineMode ? "Offline Guide" : `Live · ${context?.view || "studio"}`}
                </small>
              </div>
            </div>

            <div className="chat-head-actions">
              <button
                type="button"
                className="chat-icon-btn"
                onClick={resetChat}
                title="Clear conversation"
                aria-label="Clear conversation"
              >
                <IconRotateCcw size={15} />
              </button>
              <button
                type="button"
                className="chat-icon-btn hide-sm"
                onClick={() => setExpanded((e) => !e)}
                title={expanded ? "Compact view" : "Expand view"}
                aria-label={expanded ? "Compact view" : "Expand view"}
              >
                {expanded ? <IconMinimize size={15} /> : <IconMaximize size={15} />}
              </button>
              <button
                type="button"
                className="chat-icon-btn"
                onClick={() => onToggle(false)}
                title="Close (Esc)"
                aria-label="Close tutor"
              >
                <IconX size={16} />
              </button>
            </div>
          </header>

          <div className="chat-messages" ref={scrollRef}>
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`chat-msg ${msg.role}${msg.mode === "error" ? " is-error" : ""}`}
              >
                {msg.role === "assistant" && (
                  <span className="msg-badge" aria-hidden="true">
                    <TutorLogo size={24} />
                  </span>
                )}
                <div className="msg-bubble">
                  {msg.role === "assistant" ? (
                    <SafeMarkdown text={msg.text} />
                  ) : (
                    <p>{msg.text}</p>
                  )}
                  {msg.sources?.length > 0 && (
                    <div className="chat-sources">
                      {msg.sources.map((src) => (
                        <a
                          key={src.uri}
                          href={src.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="source-pill"
                        >
                          {src.title}
                        </a>
                      ))}
                    </div>
                  )}
                  {msg.role === "assistant" && msg.id !== "welcome" && (
                    <div className="msg-foot">
                      {msg.mode === "offline" && (
                        <span className="offline-tag">Offline guide</span>
                      )}
                      {msg.mode === "ai" && (
                        <span className="ai-tag">
                          {msg.webUsed ? "Gemini Live" : "Gemini"}
                        </span>
                      )}
                      <button
                        type="button"
                        className="msg-copy"
                        onClick={() => copyReply(msg)}
                        aria-label="Copy response"
                      >
                        {copiedId === msg.id ? (
                          <IconCheck size={12} />
                        ) : (
                          <IconCopy size={12} />
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {busy && (
              <div className="chat-msg assistant">
                <span className="msg-badge" aria-hidden="true">
                  <TutorLogo size={24} />
                </span>
                <div className="msg-bubble typing-bubble" aria-label="Thinking">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}
          </div>

          <div className="chat-chips">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                className="chat-chip"
                disabled={busy}
                onClick={() => sendText(s)}
              >
                {s}
              </button>
            ))}
          </div>

          <form
            className="chat-composer"
            onSubmit={(e) => {
              e.preventDefault();
              sendText(input);
            }}
          >
            <textarea
              ref={inputRef}
              rows={1}
              maxLength={2000}
              placeholder="Ask anything about your notes… (Ctrl+J)"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendText(input);
                }
              }}
            />
            <button
              type="submit"
              className="chat-send"
              disabled={busy || !input.trim()}
              aria-label="Send message"
            >
              <IconSend size={16} />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className={`chat-fab${open ? " open" : ""}`}
        onClick={() => onToggle()}
        aria-label={open ? "Close NoteIQ Tutor" : "Open NoteIQ Tutor (Ctrl+J)"}
        aria-expanded={open}
        title="NoteIQ Tutor (Ctrl+J)"
      >
        <span className="fab-ring" aria-hidden="true" />
        <span className="fab-core">
          {open ? <IconX size={21} /> : <TutorLogo size={26} />}
        </span>
        {!open && <span className="fab-label">Tutor</span>}
      </button>
    </div>
  );
}
