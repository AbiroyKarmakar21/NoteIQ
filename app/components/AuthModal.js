"use client";
import { useEffect, useState } from "react";
import { supabase, isSupabaseConfigured } from "../supabase";
import { clearLocalData } from "../lib/storage";
import {
  IconX,
  IconEye,
  IconEyeOff,
  IconCloud,
  IconHardDrive,
  IconTrash,
  IconCheck,
} from "./Icons";

export default function AuthModal({ open, onClose, user, onNotify, onDataChanged }) {
  const [mode, setMode] = useState("login"); // login | signup | forgot
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    setMsg({ type: "", text: "" });
  }, [mode, open]);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!supabase) return;
    setMsg({ type: "", text: "" });
    if (!email.trim()) {
      return setMsg({ type: "error", text: "Please enter your email address." });
    }
    if (mode !== "forgot" && password.length < 6) {
      return setMsg({ type: "error", text: "Password should be at least 6 characters." });
    }
    setBusy(true);
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: window.location.origin + "/?reset=1",
        });
        if (error) throw error;
        setMsg({ type: "success", text: "Reset link sent — check your inbox." });
      } else if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        onNotify?.("Signed in to NoteIQ", "success");
        onClose();
      } else {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        setMsg({
          type: "success",
          text: "Account created! Check your email if confirmation is enabled.",
        });
      }
    } catch (err) {
      setMsg({ type: "error", text: err.message || "Authentication failed." });
    } finally {
      setBusy(false);
    }
  }

  function handleClearLocal() {
    if (!window.confirm("Clear all locally saved quiz history and decks on this device?")) {
      return;
    }
    clearLocalData();
    onDataChanged?.();
    onNotify?.("Local study history cleared", "info");
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={user ? "Your profile" : "Account"}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h2 className="modal-title">
              {user ? "Your Profile" : mode === "forgot" ? "Reset password" : "Sync your progress"}
            </h2>
            <p className="modal-subtitle">
              {user
                ? "Manage your NoteIQ account and study data."
                : isSupabaseConfigured
                ? "Sign in to back up scores and saved quizzes to the cloud."
                : "Cloud sync is optional — everything works right now in local mode."}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close modal"
            onClick={onClose}
          >
            <IconX size={18} />
          </button>
        </div>

        <div className={`sync-banner ${user ? "cloud" : "local"}`}>
          {user ? <IconCloud size={16} /> : <IconHardDrive size={16} />}
          <span>
            {user
              ? "Connected to Supabase cloud sync"
              : "Saving quizzes & scores locally on this browser"}
          </span>
        </div>

        {user ? (
          <ProfilePane
            key={user.id}
            user={user}
            onNotify={onNotify}
            onClose={onClose}
            onClearLocal={handleClearLocal}
          />
        ) : !isSupabaseConfigured ? (
          <div className="local-info-box">
            <p>
              To enable optional cloud accounts across devices, set{" "}
              <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
              <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> in <code>.env.local</code>.
            </p>
            <button
              type="button"
              className="btn btn-danger-ghost"
              onClick={handleClearLocal}
            >
              <IconTrash size={15} />
              Clear local history
            </button>
          </div>
        ) : (
          <>
            <div className="segmented modal-tabs">
              <button
                type="button"
                className={mode === "login" ? "active" : ""}
                onClick={() => setMode("login")}
              >
                Log in
              </button>
              <button
                type="button"
                className={mode === "signup" ? "active" : ""}
                onClick={() => setMode("signup")}
              >
                Sign up
              </button>
            </div>

            <form key={mode} className="auth-form tab-panel-enter" onSubmit={handleSubmit}>
              <label className="field">
                <span>Email</span>
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="you@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>

              {mode !== "forgot" && (
                <label className="field">
                  <span>Password</span>
                  <div className="pw-wrap">
                    <input
                      type={showPw ? "text" : "password"}
                      autoComplete={mode === "login" ? "current-password" : "new-password"}
                      placeholder="At least 6 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="pw-eye"
                      onClick={() => setShowPw((s) => !s)}
                      aria-label={showPw ? "Hide password" : "Show password"}
                    >
                      {showPw ? <IconEyeOff size={16} /> : <IconEye size={16} />}
                    </button>
                  </div>
                </label>
              )}

              {msg.text && (
                <p className={`callout callout-${msg.type}`} role="alert">
                  {msg.text}
                </p>
              )}

              <button type="submit" className="btn btn-primary btn-full" disabled={busy}>
                {busy
                  ? "Please wait…"
                  : mode === "login"
                  ? "Log in"
                  : mode === "signup"
                  ? "Create account"
                  : "Send reset link"}
              </button>

              <div className="auth-links">
                {mode === "forgot" ? (
                  <button type="button" className="text-btn" onClick={() => setMode("login")}>
                    Back to log in
                  </button>
                ) : (
                  <button type="button" className="text-btn" onClick={() => setMode("forgot")}>
                    Forgot password?
                  </button>
                )}
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

function ProfilePane({ user, onNotify, onClose, onClearLocal }) {
  const [name, setName] = useState(user.user_metadata?.name || "");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });

  const initial = (name || user.email || "U").trim().slice(0, 1).toUpperCase();

  async function saveName(e) {
    e.preventDefault();
    setBusy(true);
    setStatus({ type: "", text: "" });
    const { error } = await supabase.auth.updateUser({ data: { name: name.trim() } });
    setBusy(false);
    if (error) return setStatus({ type: "error", text: error.message });
    setStatus({ type: "success", text: "Display name updated." });
    onNotify?.("Profile saved", "success");
  }

  async function changePassword(e) {
    e.preventDefault();
    if (password.length < 6) {
      return setStatus({ type: "error", text: "New password must be at least 6 characters." });
    }
    setBusy(true);
    setStatus({ type: "", text: "" });
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return setStatus({ type: "error", text: error.message });
    setPassword("");
    setStatus({ type: "success", text: "Password changed successfully." });
    onNotify?.("Password updated", "success");
  }

  async function signOut() {
    await supabase.auth.signOut();
    onNotify?.("Signed out", "info");
    onClose();
  }

  return (
    <div className="profile-pane">
      <div className="profile-hero">
        <span className="profile-avatar">{initial}</span>
        <div>
          <strong>{name || "Student"}</strong>
          <small>{user.email}</small>
          <small>Joined {new Date(user.created_at).toLocaleDateString()}</small>
        </div>
      </div>

      <form className="profile-row" onSubmit={saveName}>
        <label className="field">
          <span>Display name</span>
          <input
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <button type="submit" className="btn btn-secondary" disabled={busy}>
          <IconCheck size={15} /> Save
        </button>
      </form>

      <form className="profile-row" onSubmit={changePassword}>
        <label className="field">
          <span>New password</span>
          <input
            type="password"
            placeholder="Set a new password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <button type="submit" className="btn btn-secondary" disabled={busy || !password}>
          Update
        </button>
      </form>

      {status.text && (
        <p className={`callout callout-${status.type}`} role="alert">
          {status.text}
        </p>
      )}

      <div className="profile-footer">
        <button type="button" className="btn btn-danger-ghost" onClick={onClearLocal}>
          <IconTrash size={15} /> Clear local cache
        </button>
        <button type="button" className="btn btn-outline" onClick={signOut}>
          Log out
        </button>
      </div>
    </div>
  );
}
