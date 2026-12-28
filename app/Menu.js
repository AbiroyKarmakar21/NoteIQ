"use client";
import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import Auth from "./Auth";
import Dashboard from "./Dashboard";

export default function Menu({ onRetake }) {
  const [user, setUser] = useState(null);
  const [view, setView] = useState("");
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const reset = window.location.search.includes("reset=1");
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      setUser(s?.user ?? null);
      if (s && (reset && event === "INITIAL_SESSION" || event === "PASSWORD_RECOVERY")) setView("profile");
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const open = v => { setView(v); setMenu(false); };

  return (
    <>
      <nav>
        <button className="icon" aria-label="Menu" onClick={() => setMenu(!menu)}>☰</button>
        <b>🎓 NoteIQ</b>
        <button className="icon" aria-label="Profile" onClick={() => open("profile")}>👤</button>
      </nav>

      {menu && (
        <div className="drawer">
          <button onClick={() => open("")}>🏠 Home</button>
          <button onClick={() => open("dashboard")}>📊 Dashboard</button>
          <button onClick={() => open("profile")}>👤 Profile</button>
        </div>
      )}

      {view && (
        <div className="panel">
          <button onClick={() => open("")}>✕ Close</button>
          {!user ? <Auth />
            : view === "dashboard" ? <Dashboard onRetake={onRetake} />
            : <Profile key={user.id} user={user} />}
        </div>
      )}
    </>
  );
}

function Profile({ user }) {
  const [name, setName] = useState(user.user_metadata.name || "");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  async function update(changes) {
    const { error } = await supabase.auth.updateUser(changes);
    setMsg(error ? error.message : "Saved ✅");
  }

  return (
    <div className="auth">
      <h2>Your profile</h2>
      <p>Email: {user.email}<br />Joined: {new Date(user.created_at).toLocaleDateString("en-IN")}</p>
      <input placeholder="Your name" value={name} onChange={e => setName(e.target.value)} />
      <button onClick={() => update({ data: { name } })}>Save name</button>
      <input type="password" placeholder="New password" value={password} onChange={e => setPassword(e.target.value)} />
      <button onClick={() => update({ password })}>Change password</button>
      <button onClick={() => supabase.auth.signOut()}>Log out</button>
      {msg && <p>{msg}</p>}
    </div>
  );
}