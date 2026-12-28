"use client";
import { useState } from "react";

export default function QuizForm({ make, busy, error }) {
  const [tab, setTab] = useState("paste");
  const [length, setLength] = useState(0);
  const [fileName, setFileName] = useState("");
    const [count, setCount] = useState(0);

  const chips = (name, values, chosen) => (
    <div className="chips">
      {values.map(v => (
        <label key={v}><input type="radio" name={name} value={v} defaultChecked={v === chosen} /><span>{v}</span></label>
      ))}
    </div>
  );

  return (
    <form className="card" onSubmit={make}>
      <h2>Create your quiz ✨</h2>
      <div className="tabs">
        <button type="button" className={tab === "paste" ? "on" : ""} onClick={() => setTab("paste")}>📝 Paste notes</button>
        <button type="button" className={tab === "pdf" ? "on" : ""} onClick={() => setTab("pdf")}>📄 Upload PDF</button>
                <button type="button" className={tab === "photo" ? "on" : ""} onClick={() => setTab("photo")}>📷 Photos</button>
      </div>

      <div hidden={tab !== "paste"}>
        <textarea name="notes" rows="6" disabled={tab !== "paste"} placeholder="Paste your notes here"
          onChange={e => setLength(e.target.value.length)} />
        <small>{length < 100 ? `${100 - length} more characters needed` : "Ready to go ✅"}</small>
      </div>

      <div className="drop" hidden={tab !== "pdf"}>
        <input type="file" name="file" accept="application/pdf" disabled={tab !== "pdf"}
          onChange={e => setFileName(e.target.files[0]?.name || "")} />
        <p>{fileName || "Drop a PDF here or tap to choose (under 3 MB)"}</p>
      </div>

            <div className="drop" hidden={tab !== "photo"}>
        <input type="file" name="photos" accept="image/*" multiple disabled={tab !== "photo"}
          onChange={e => setCount(e.target.files.length)} />
        <p>{count ? `${count} photo(s) selected` : "Tap to choose up to 4 photos of your notes"}</p>
      </div>
      
     
     
     
     
     
     
      <p>How many questions?</p>
      {chips("count", ["5", "10", "15"], "5")}
      <p>Difficulty</p>
      {chips("level", ["easy", "medium", "hard"], "medium")}

          <p>Time limit (minutes)</p>
      {chips("time", ["off", "5", "10", "15"], "off")}
  
  
      <button disabled={busy}>{busy ? "⏳ Making your quiz…" : "🚀 Make quiz"}</button>
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  );
}