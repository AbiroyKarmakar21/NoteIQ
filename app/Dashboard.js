"use client";
import { useEffect, useState } from "react";
import { supabase } from "./supabase";

export async function saveResult(quiz, picks) {
  const { data } = await supabase.auth.getSession();
  if (!data.session) return;
  let score = 0;
  const topics = {};
  quiz.forEach((q, n) => {
    const right = picks[n] === q.answer ? 1 : 0;
    score += right;
    const [c, t] = topics[q.topic] || [0, 0];
    topics[q.topic] = [c + right, t + 1];
  });
  const { error } = await supabase.from("results").insert({ score, total: quiz.length, topics });
  if (error) alert("Score not saved: " + error.message);
}

export async function saveQuiz(questions) {
  const { data } = await supabase.auth.getSession();
  if (!data.session) return;
  const title = [...new Set(questions.map(q => q.topic))].slice(0, 3).join(", ");
  const { error } = await supabase.from("quizzes").insert({ title, questions });
  if (error) console.error(error.message);
}

export default function Dashboard({ onRetake }) {
  const [user, setUser] = useState(null);
  const [rows, setRows] = useState([]);
  const [saved, setSaved] = useState([]);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_, s) => setUser(s?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    supabase.from("results").select("*").order("created_at", { ascending: false })
      .then(({ data, error }) => { setRows(data || []); if (error) setProblem(error.message); });
    supabase.from("quizzes").select("*").order("created_at", { ascending: false }).limit(5)
      .then(({ data }) => setSaved(data || []));
  }, [user]);

  if (!user) return null;

  const sum = key => rows.reduce((a, r) => a + r[key], 0);
  const average = rows.length ? Math.round((sum("score") / sum("total")) * 100) : 0;
  const weak = [...new Set(rows.slice(0, 5).flatMap(r =>
    Object.entries(r.topics).filter(([, [c, t]]) => c < t).map(([name]) => name)))];

  return (
    <section className="dash">
      <h2>Hello, {user.user_metadata.name || "there"} 👋</h2>
      {problem && <p className="error">{problem}</p>}
      <div className="stats">
        <div><b>{rows.length}</b>Quizzes taken</div>
        <div><b>{average}%</b>Average score</div>
      </div>

      <h3>Your progress</h3>
      {rows.length === 0 && <p>Finish a quiz to see your graph.</p>}
      <div className="graph">
        {rows.slice(0, 10).reverse().map(r => {
          const percent = Math.round((r.score / r.total) * 100);
          return (
            <div key={r.id}>
              <small>{percent}%</small>
              <span style={{ height: percent * 1.4 }} />
            </div>
          );
        })}
      </div>

      <p><b>Topics to revise:</b> {weak.join(", ") || "Nothing yet"}</p>
      {saved.length > 0 && <h3>Saved quizzes</h3>}
      {saved.map(s => (
        <p key={s.id}>{s.title} <button onClick={() => onRetake(s.questions)}>Retake</button></p>
      ))}
    </section>
  );
}