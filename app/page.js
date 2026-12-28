"use client";
import { useState } from "react";
import Menu from "./Menu";
import { saveResult, saveQuiz } from "./Dashboard";
import QuizForm from "./QuizForm";
import { shrink } from "./shrink";
import Timer from "./Timer";

export default function Home() {
  const [quiz, setQuiz] = useState([]);
  const [picks, setPicks] = useState([]);
  const [i, setI] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
    const [minutes, setMinutes] = useState(0);

  const start = qs => { setQuiz(qs); setPicks([]); setI(0); };

  async function make(e) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
           const form = new FormData(e.target);
             setMinutes(Number(form.get("time")) || 0);    
      const photos = form.getAll("photos").filter(f => f.size > 0);
      if (photos.length > 4) throw new Error("Choose up to 4 photos.");
      form.delete("photos");
      for (const p of photos) form.append("photos", await shrink(p), "page.jpg");
      const res = await fetch("/api/quiz", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      start(data.questions);
    } catch (err) {
      setError(err.message || "Could not make the quiz. Try again.");
    }
    setBusy(false);
  }

    if (!quiz.length) return (
    <div className="landing">
      <Menu onRetake={start} />
      <section className="top">
        <div className="intro">
          <h1>Welcome! Turn your notes into a quiz</h1>
          <p>Stop re-reading the same pages. Answer questions made from your own material and find your weak spots before the exam does.</p>
          <div className="tags"><span>📄 Text and PDF</span><span>✍️ Handwritten notes</span><span>⚡ Instant results</span></div>
        </div>

        <QuizForm make={make} busy={busy} error={error} />
      </section>

      <h2 className="heading">How it works</h2>
      <div className="steps">
        <div>📚 <b>1. Add your notes</b><span>Paste text or upload a PDF of any subject.</span></div>
        <div>✏️ <b>2. Take the quiz</b><span>Answer MCQ and True/False questions one by one.</span></div>
        <div>🌟 <b>3. Revise smartly</b><span>Review explanations and retry your mistakes.</span></div>
      </div>

      <footer>Made for students. AI can make mistakes, so check doubtful answers with your notes.</footer>
    </div>
  );

  if (i < quiz.length) {
    const q = quiz[i];
    return (
      <main>
        <div className="card">
          <progress value={i} max={quiz.length} />
                    {minutes > 0 && <Timer minutes={minutes} onEnd={() => { saveResult(quiz, picks); setI(quiz.length); }} />}
          <p>Question {i + 1} of {quiz.length}</p>
          <h2>{q.question}</h2>
          {q.options.map((o, n) => (
            <button key={n} className={"option" + (picks[i] === n ? " picked" : "")}
              onClick={() => { const next = [...picks]; next[i] = n; setPicks(next); }}>
              <span className="bubble">{"ABCD"[n]}</span>{o}
            </button>
          ))}
          {i > 0 && <button onClick={() => setI(i - 1)}>Back</button>}
          <button disabled={picks[i] === undefined} onClick={() => { if (i === quiz.length - 1) saveResult(quiz, picks); setI(i + 1); }}>
            {i === quiz.length - 1 ? "See results" : "Next"}
          </button>
        </div>
      </main>
    );
  }

  const wrong = quiz.filter((q, n) => picks[n] !== q.answer);
  const score = quiz.length - wrong.length;
  const message = score === quiz.length ? "Perfect score! 🏆"
    : score >= quiz.length / 2 ? "Good work! 👏" : "Keep practising 💪";

  return (
    <main>
      <header className="hero">
        <h1>{message}</h1>
        <p>You scored {score} of {quiz.length}. Tap a question to review it.</p>
      </header>
      {quiz.map((q, n) => {
        const right = picks[n] === q.answer;
        return (
          <details key={n} className={right ? "right" : "wrong"}>
            <summary>{right ? "✓" : "✗"} {q.question}</summary>
            <p>Your answer: {q.options[picks[n]] ?? "Not answered"}</p>
            <p>Correct answer: <b>{q.options[q.answer]}</b></p>
            <p>{q.explanation}</p>
          </details>
        );
      })}
      {wrong.length > 0 && <button onClick={() => start(wrong)}>Retry my mistakes</button>}
      <button onClick={() => start([])}>New quiz</button>
    </main>
  );
}