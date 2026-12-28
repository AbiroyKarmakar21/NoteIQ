"use client";
import { useState } from "react";
import { supabase } from "./supabase";

export default function Auth() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  async function go(action) {
    setMsg("");
    if (!email || !password) return setMsg("Enter your email and password.");
    const { error } = await supabase.auth[action]({ email, password });
    if (error) setMsg(error.message);
  }

  async function forgot() {
    if (!email) return setMsg("Type your email first.");
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + "/?reset=1"
    });
    setMsg(error ? error.message : "Check your email for the reset link.");
  }

  return (
    <div className="auth">
      <h2>Log in or sign up</h2>
      <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
      <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
      <button onClick={() => go("signInWithPassword")}>Log in</button>
      <button onClick={() => go("signUp")}>Sign up</button>
      <button onClick={forgot}>Forgot password?</button>
      {msg && <p>{msg}</p>}
    </div>
  );
}