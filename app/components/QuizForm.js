"use client";
import { useEffect, useRef, useState } from "react";
import { SAMPLE_NOTES } from "../lib/samples";
import { onSpotlightMove } from "./Motion";
import {
  IconBrain,
  IconCamera,
  IconCheck,
  IconChevronDown,
  IconClock,
  IconFilePdf,
  IconFileText,
  IconMinus,
  IconPlus,
  IconShieldCheck,
  IconSliders,
  IconSparkles,
  IconTrash,
  IconUpload,
  IconX,
  IconZap,
} from "./Icons";

const BUSY_MESSAGES = [
  "Parsing all attached sources…",
  "Synthesizing key concepts…",
  "Crafting plausible distractors…",
  "Adding hints & explanations…",
];

const MAX_PDFS = 6;
const MAX_SINGLE_PDF_BYTES = 100_000_000;
const MAX_TOTAL_PDF_BYTES = 100_000_000;
const MIN_NOTES_CHARS = 100;

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function QuizForm({ onGenerate, busy, error, onClearError }) {
  const [tab, setTab] = useState("paste"); // paste | pdf | photo
  const [notes, setNotes] = useState("");
  const [pdfFiles, setPdfFiles] = useState([]); // File[]
  const [photos, setPhotos] = useState([]); // { file, url }
  const [dragActive, setDragActive] = useState(false);

  // Questions preset or custom
  const [countPreset, setCountPreset] = useState("10"); // "5"|"10"|"15"|"20"|"custom"
  const [customCount, setCustomCount] = useState(25);

  // Timer preset or custom
  const [timePreset, setTimePreset] = useState("off"); // "off"|"5"|"10"|"15"|"custom"
  const [customMinutes, setCustomMinutes] = useState(30);

  const [level, setLevel] = useState("medium");
  const [qtype, setQtype] = useState("mixed");
  const [studyMode, setStudyMode] = useState("exam"); // exam | learn
  const [style, setStyle] = useState("balanced"); // balanced | recall | analysis | traps
  const [citeSources, setCiteSources] = useState(true);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [focus, setFocus] = useState("");
  const [title, setTitle] = useState("");
  const [localError, setLocalError] = useState("");
  const [busyStep, setBusyStep] = useState(0);

  const textFileInputRef = useRef(null);
  const addPdfInputRef = useRef(null);
  const photosRef = useRef(photos);
  photosRef.current = photos;

  useEffect(() => {
    if (!busy) {
      setBusyStep(0);
      return;
    }
    const id = setInterval(() => {
      setBusyStep((s) => (s + 1) % BUSY_MESSAGES.length);
    }, 2200);
    return () => clearInterval(id);
  }, [busy]);

  useEffect(() => {
    return () => {
      photosRef.current.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, []);

  const wordCount = notes.trim() ? notes.trim().split(/\s+/).length : 0;
  const hasNotes = notes.trim().length >= MIN_NOTES_CHARS;
  const totalPdfBytes = pdfFiles.reduce((sum, f) => sum + f.size, 0);
  const pdfBudgetPct = Math.min(100, Math.round((totalPdfBytes / MAX_TOTAL_PDF_BYTES) * 100));
  const charPct = Math.min(100, Math.round((notes.trim().length / MIN_NOTES_CHARS) * 100));

  const resolvedCount =
    countPreset === "custom"
      ? Math.min(50, Math.max(1, Number(customCount) || 1))
      : Number(countPreset);

  const resolvedMinutes =
    timePreset === "off"
      ? 0
      : timePreset === "custom"
      ? Math.min(180, Math.max(1, Number(customMinutes) || 1))
      : Number(timePreset);

  const hasAnySource = hasNotes || pdfFiles.length > 0 || photos.length > 0;
  const estMinutes = Math.max(
    1,
    Math.round(resolvedCount * (level === "hard" ? 1.1 : level === "easy" ? 0.6 : 0.85))
  );

  function clearErrors() {
    setLocalError("");
    onClearError?.();
  }

  function handlePdfAdd(fileList) {
    clearErrors();
    const incoming = Array.from(fileList || []);
    if (!incoming.length) return;

    const next = [...pdfFiles];
    let runningBytes = totalPdfBytes;
    const issues = [];

    for (const file of incoming) {
      const looksPdf =
        file.type === "application/pdf" ||
        file.name.toLowerCase().endsWith(".pdf");
      if (!looksPdf) {
        issues.push(`"${file.name}" isn't a PDF.`);
        continue;
      }
      const duplicate = next.some(
        (existing) =>
          existing.name === file.name &&
          existing.size === file.size &&
          existing.lastModified === file.lastModified
      );
      if (duplicate) continue;
      if (next.length >= MAX_PDFS) {
        issues.push(`Maximum of ${MAX_PDFS} PDFs reached.`);
        break;
      }
      if (file.size > MAX_SINGLE_PDF_BYTES) {
        issues.push(`"${file.name}" exceeds 100 MB per file.`);
        continue;
      }
      if (runningBytes + file.size > MAX_TOTAL_PDF_BYTES) {
        issues.push(`Adding "${file.name}" would exceed the 100 MB total limit.`);
        continue;
      }
      next.push(file);
      runningBytes += file.size;
    }

    setPdfFiles(next);
    if (issues.length) setLocalError(issues[0]);
  }

  function removePdf(index) {
    clearErrors();
    setPdfFiles((prev) => prev.filter((_, i) => i !== index));
  }

  function handlePhotosSelect(fileList) {
    clearErrors();
    const incoming = Array.from(fileList || []).filter((f) =>
      f.type.startsWith("image/")
    );
    if (!incoming.length) return;
    const remaining = 4 - photos.length;
    if (remaining <= 0) {
      return setLocalError("You can attach up to 4 photos per quiz.");
    }
    const accepted = incoming.slice(0, remaining).map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));
    if (incoming.length > remaining) {
      setLocalError("Only the first 4 photos were kept.");
    }
    setPhotos((prev) => [...prev, ...accepted]);
  }

  function removePhoto(index) {
    setPhotos((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((_, i) => i !== index);
    });
  }

  function clearAllSources() {
    clearErrors();
    setNotes("");
    setPdfFiles([]);
    photos.forEach((p) => URL.revokeObjectURL(p.url));
    setPhotos([]);
  }

  async function handleTextFileImport(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    clearErrors();
    if (file.size > 1_000_000) {
      return setLocalError("Text file is too large (max 1 MB).");
    }
    const content = await file.text();
    setNotes(content.slice(0, 45000));
    if (!title) setTitle(file.name.replace(/\.(txt|md|markdown)$/i, ""));
  }

  function triggerSubmit() {
    clearErrors();
    if (!hasAnySource) {
      if (tab === "paste") {
        return setLocalError(
          `Add at least ${MIN_NOTES_CHARS} characters of notes, or upload PDFs/photos.`
        );
      }
      if (tab === "pdf") {
        return setLocalError("Add at least one PDF document first.");
      }
      return setLocalError("Select at least one photo of your notes.");
    }
    if (notes.trim().length > 0 && notes.trim().length < MIN_NOTES_CHARS && !pdfFiles.length && !photos.length) {
      return setLocalError(`Paste at least ${MIN_NOTES_CHARS} characters of notes.`);
    }

    onGenerate({
      notes: hasNotes ? notes : "",
      pdfFiles,
      photoFiles: photos.map((p) => p.file),
      count: resolvedCount,
      level,
      qtype,
      style,
      citeSources,
      studyMode,
      minutes: resolvedMinutes,
      focus: focus.trim(),
      title: title.trim(),
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    triggerSubmit();
  }

  function handleKeyDown(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && !busy) {
      e.preventDefault();
      triggerSubmit();
    }
  }

  const displayError = localError || error;
  const sourceCount =
    (hasNotes ? 1 : 0) + pdfFiles.length + photos.length;

  return (
    <form
      className="builder-card pro-builder spotlight-card"
      onPointerMove={onSpotlightMove}
      onSubmit={handleSubmit}
      onKeyDown={handleKeyDown}
    >
      <div className="pro-builder-head">
        <div>
          <div className="pro-title-row">
            <h2>Quiz Studio</h2>
            <span className="pro-badge">PRO</span>
          </div>
          <p className="pro-sub">Combine notes, multiple PDFs &amp; photos into one quiz</p>
        </div>
        <div className={`status-pill${hasAnySource ? " ready" : ""}`}>
          <span className="status-dot" />
          <span>{hasAnySource ? `${sourceCount} source${sourceCount > 1 ? "s" : ""}` : "Waiting"}</span>
        </div>
      </div>

      <div className="segmented pro-tabs" role="tablist" aria-label="Note input method">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "paste"}
          className={tab === "paste" ? "active" : ""}
          onClick={() => { setTab("paste"); clearErrors(); }}
        >
          <IconFileText size={15} />
          <span>Paste</span>
          {hasNotes && <span className="tab-dot" aria-label="Notes attached" />}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "pdf"}
          className={tab === "pdf" ? "active" : ""}
          onClick={() => { setTab("pdf"); clearErrors(); }}
        >
          <IconFilePdf size={15} />
          <span>PDFs</span>
          {pdfFiles.length > 0 && (
            <span className="tab-count mono">{pdfFiles.length}</span>
          )}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "photo"}
          className={tab === "photo" ? "active" : ""}
          onClick={() => { setTab("photo"); clearErrors(); }}
        >
          <IconCamera size={15} />
          <span>Photos</span>
          {photos.length > 0 && (
            <span className="tab-count mono">{photos.length}</span>
          )}
        </button>
      </div>

      {hasAnySource && (
        <div className="context-tray anim-pop-in">
          <div className="context-pills">
            {hasNotes && (
              <span className="ctx-pill">
                <IconFileText size={12} /> {wordCount} words
              </span>
            )}
            {pdfFiles.length > 0 && (
              <span className="ctx-pill accent">
                <IconFilePdf size={12} /> {pdfFiles.length} PDF{pdfFiles.length > 1 ? "s" : ""} ·{" "}
                {formatBytes(totalPdfBytes)}
              </span>
            )}
            {photos.length > 0 && (
              <span className="ctx-pill">
                <IconCamera size={12} /> {photos.length} photo{photos.length > 1 ? "s" : ""}
              </span>
            )}
          </div>
          <button
            type="button"
            className="ctx-clear"
            onClick={clearAllSources}
            title="Clear all sources"
          >
            Clear
          </button>
        </div>
      )}

      {tab === "paste" && (
        <div key="tab-paste" className="input-panel tab-panel-enter">
          <div className="paste-toolbar">
            <span className="tiny-label">Quick fill:</span>
            <div className="sample-pills">
              {SAMPLE_NOTES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className="mini-chip"
                  onClick={() => {
                    setNotes(s.text);
                    if (!title) setTitle(s.label);
                    clearErrors();
                  }}
                >
                  {s.label}
                </button>
              ))}
              <button
                type="button"
                className="mini-chip mini-chip-outline"
                onClick={() => textFileInputRef.current?.click()}
              >
                Import .txt/.md
              </button>
              <input
                ref={textFileInputRef}
                type="file"
                accept=".txt,.md,.markdown,text/plain,text/markdown"
                hidden
                onChange={handleTextFileImport}
              />
            </div>
          </div>

          <textarea
            rows={4}
            maxLength={45000}
            className="notes-textarea"
            placeholder="Paste lecture notes, textbook excerpts, definitions, or bullet summaries…"
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              if (localError) setLocalError("");
            }}
          />

          <div className="meter-row">
            <div className="char-bar" aria-hidden="true">
              <span
                className={hasNotes ? "ready" : ""}
                style={{ width: `${charPct}%` }}
              />
            </div>
            <span className="meter-text">
              {!hasNotes ? (
                `${MIN_NOTES_CHARS - notes.trim().length} chars to go`
              ) : (
                <span className="ready-text">
                  <IconCheck size={13} /> {wordCount} words ready
                </span>
              )}
            </span>
          </div>
        </div>
      )}

      {tab === "pdf" && (
        <div key="tab-pdf" className="input-panel tab-panel-enter">
          <div
            className={`dropzone pdf-dropzone${dragActive ? " drag" : ""}${
              pdfFiles.length ? " compact-pdf" : ""
            }`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              handlePdfAdd(e.dataTransfer.files);
            }}
          >
            <input
              ref={addPdfInputRef}
              type="file"
              accept="application/pdf,.pdf"
              multiple
              aria-label="Add PDF files"
              onChange={(e) => {
                handlePdfAdd(e.target.files);
                e.target.value = "";
              }}
            />
            <span className="drop-icon">
              <IconUpload size={20} />
            </span>
            <strong>
              {pdfFiles.length
                ? "Drop more PDFs here or click to add"
                : "Drop PDFs here or click to browse"}
            </strong>
            <small>
              Up to {MAX_PDFS} PDFs · Max 100 MB combined
            </small>
          </div>

          {pdfFiles.length > 0 && (
            <div className="pdf-queue">
              <div className="pdf-budget">
                <div className="pdf-budget-head">
                  <span>
                    <strong className="mono">
                      {pdfFiles.length}/{MAX_PDFS}
                    </strong>{" "}
                    documents attached
                  </span>
                  <span className="mono">
                    {formatBytes(totalPdfBytes)} / 100 MB
                  </span>
                </div>
                <div className="char-bar">
                  <span
                    className={pdfBudgetPct > 85 ? "warn" : "ready"}
                    style={{ width: `${Math.max(4, pdfBudgetPct)}%` }}
                  />
                </div>
              </div>

              <ul className="pdf-list">
                {pdfFiles.map((file, idx) => (
                  <li
                    key={`${file.name}-${file.size}-${idx}`}
                    className="pdf-item stagger-item"
                    style={{ "--i": idx }}
                  >
                    <span className="pdf-file-badge mono">PDF</span>
                    <div className="pdf-file-info">
                      <strong title={file.name}>{file.name}</strong>
                      <small className="mono">
                        #{idx + 1} · {formatBytes(file.size)}
                      </small>
                    </div>
                    <button
                      type="button"
                      className="icon-btn icon-sm danger-hover"
                      aria-label={`Remove ${file.name}`}
                      onClick={() => removePdf(idx)}
                    >
                      <IconTrash size={14} />
                    </button>
                  </li>
                ))}
              </ul>

              {pdfFiles.length < MAX_PDFS && (
                <button
                  type="button"
                  className="add-more-btn"
                  onClick={() => addPdfInputRef.current?.click()}
                >
                  <IconPlus size={15} />
                  <span>Add another PDF ({MAX_PDFS - pdfFiles.length} remaining)</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {tab === "photo" && (
        <div key="tab-photo" className="input-panel tab-panel-enter">
          <div
            className={`dropzone compact${dragActive ? " drag" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              handlePhotosSelect(e.dataTransfer.files);
            }}
          >
            <input
              type="file"
              accept="image/*"
              multiple
              aria-label="Upload photos of notes"
              onChange={(e) => {
                handlePhotosSelect(e.target.files);
                e.target.value = "";
              }}
            />
            <span className="drop-icon">
              <IconCamera size={20} />
            </span>
            <strong>Add up to 4 photos of handwritten notes</strong>
            <small>JPG, PNG, or WebP · Automatically compressed</small>
          </div>

          {photos.length > 0 && (
            <div className="photo-grid">
              {photos.map((p, idx) => (
                <div key={p.url} className="photo-thumb stagger-item" style={{ "--i": idx }}>
                  <img src={p.url} alt={`Note page ${idx + 1}`} />
                  <button
                    type="button"
                    className="thumb-remove"
                    onClick={() => removePhoto(idx)}
                    aria-label={`Remove photo ${idx + 1}`}
                  >
                    <IconX size={13} />
                  </button>
                  <span className="thumb-idx mono">{idx + 1}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Bento Configuration Grid */}
      <div className="config-bento">
        <div className="config-tile">
          <div className="tile-head">
            <span className="tile-label">Questions</span>
            <span className="tile-value mono">{resolvedCount}</span>
          </div>
          <div className="mini-seg">
            {["5", "10", "15", "20", "custom"].map((val) => (
              <button
                key={val}
                type="button"
                className={countPreset === val ? "active" : ""}
                onClick={() => setCountPreset(val)}
              >
                {val === "custom" ? "Custom" : val}
              </button>
            ))}
          </div>
          {countPreset === "custom" && (
            <div className="custom-stepper">
              <button
                type="button"
                className="step-btn"
                aria-label="Decrease question count"
                onClick={() => setCustomCount((n) => Math.max(1, (Number(n) || 1) - 1))}
              >
                <IconMinus size={14} />
              </button>
              <input
                type="number"
                min={1}
                max={50}
                className="mono stepper-input"
                aria-label="Custom number of questions"
                value={customCount}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "") return setCustomCount("");
                  setCustomCount(Math.min(50, Math.max(1, Number(val))));
                }}
              />
              <span className="stepper-unit">questions (1–50)</span>
              <button
                type="button"
                className="step-btn"
                aria-label="Increase question count"
                onClick={() => setCustomCount((n) => Math.min(50, (Number(n) || 0) + 1))}
              >
                <IconPlus size={14} />
              </button>
            </div>
          )}
        </div>

        <div className="config-tile">
          <div className="tile-head">
            <span className="tile-label">
              <IconClock size={13} /> Timer
            </span>
            <span className="tile-value mono">
              {resolvedMinutes === 0 ? "Off" : `${resolvedMinutes}m`}
            </span>
          </div>
          <div className="mini-seg">
            {[
              { id: "off", label: "Off" },
              { id: "5", label: "5m" },
              { id: "10", label: "10m" },
              { id: "15", label: "15m" },
              { id: "custom", label: "Custom" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={timePreset === opt.id ? "active" : ""}
                onClick={() => setTimePreset(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {timePreset === "custom" && (
            <div className="custom-stepper">
              <button
                type="button"
                className="step-btn"
                aria-label="Decrease timer minutes"
                onClick={() => setCustomMinutes((m) => Math.max(1, (Number(m) || 1) - 5))}
              >
                <IconMinus size={14} />
              </button>
              <input
                type="number"
                min={1}
                max={180}
                className="mono stepper-input"
                aria-label="Custom timer minutes"
                value={customMinutes}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "") return setCustomMinutes("");
                  setCustomMinutes(Math.min(180, Math.max(1, Number(val))));
                }}
              />
              <span className="stepper-unit">minutes (1–180)</span>
              <button
                type="button"
                className="step-btn"
                aria-label="Increase timer minutes"
                onClick={() => setCustomMinutes((m) => Math.min(180, (Number(m) || 0) + 5))}
              >
                <IconPlus size={14} />
              </button>
            </div>
          )}
        </div>

        <div className="config-tile">
          <div className="tile-head">
            <span className="tile-label">Difficulty</span>
          </div>
          <div className="mini-seg">
            {[
              { id: "easy", label: "Easy", dot: "easy" },
              { id: "medium", label: "Medium", dot: "medium" },
              { id: "hard", label: "Hard", dot: "hard" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={level === opt.id ? "active" : ""}
                onClick={() => setLevel(opt.id)}
              >
                <span className={`diff-dot ${opt.dot}`} />
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="config-tile-pair">
          <div className="config-tile">
            <div className="tile-head">
              <span className="tile-label">Format</span>
            </div>
            <div className="mini-seg">
              {[
                { id: "mixed", label: "Mixed" },
                { id: "mcq", label: "MCQ" },
                { id: "tf", label: "T / F" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={qtype === opt.id ? "active" : ""}
                  onClick={() => setQtype(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="config-tile">
            <div className="tile-head">
              <span className="tile-label">
                <IconZap size={13} /> Mode
              </span>
            </div>
            <div className="mini-seg">
              <button
                type="button"
                className={studyMode === "exam" ? "active" : ""}
                onClick={() => setStudyMode("exam")}
              >
                Exam
              </button>
              <button
                type="button"
                className={studyMode === "learn" ? "active" : ""}
                onClick={() => setStudyMode("learn")}
              >
                Instant
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="advanced-wrap pro-advanced">
        <button
          type="button"
          className="advanced-toggle"
          onClick={() => setShowAdvanced((s) => !s)}
          aria-expanded={showAdvanced}
        >
          <IconSliders size={14} />
          <span>Advanced studio settings</span>
          <span className="adv-hint">
            Style · Citations · Focus
          </span>
          <IconChevronDown
            size={15}
            className={showAdvanced ? "chevron open" : "chevron"}
          />
        </button>

        {showAdvanced && (
          <div className="advanced-fields anim-reveal-down">
            <div className="field">
              <span className="field-icon-label">
                <IconBrain size={13} /> Question style
              </span>
              <div className="pill-group">
                {[
                  { id: "balanced", label: "Balanced" },
                  { id: "recall", label: "Definitions" },
                  { id: "analysis", label: "Deep analysis" },
                  { id: "traps", label: "Exam traps" },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`chip-btn${style === s.id ? " active" : ""}`}
                    onClick={() => setStyle(s.id)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="field">
              <span>Deck title (optional)</span>
              <input
                type="text"
                maxLength={80}
                placeholder="e.g. Anatomy Midterm — Units 1 to 3"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>

            <label className="field">
              <span>Custom AI instructions (optional)</span>
              <textarea
                rows={2}
                maxLength={600}
                className="notes-textarea compact-ta"
                placeholder="e.g. Focus on Ch. 4 formulas, compare theories across PDFs, avoid trivia dates"
                value={focus}
                onChange={(e) => setFocus(e.target.value)}
              />
            </label>

            <label className="switch-row">
              <div>
                <strong>
                  <IconShieldCheck size={14} /> Cite source documents
                </strong>
                <small>
                  Mention the source PDF or section inside each answer explanation
                </small>
              </div>
              <input
                type="checkbox"
                checked={citeSources}
                onChange={(e) => setCiteSources(e.target.checked)}
              />
            </label>
          </div>
        )}
      </div>

      <div className="preflight-bar">
        <div className="preflight-summary mono">
          <span>{resolvedCount} Qs</span>
          <i>·</i>
          <span className="cap">{level}</span>
          <i>·</i>
          <span>{qtype === "tf" ? "T/F" : qtype.toUpperCase()}</span>
          <i>·</i>
          <span>{resolvedMinutes ? `${resolvedMinutes}m cap` : `~${estMinutes}m est.`}</span>
        </div>
        <span className="preflight-shortcut hide-sm">
          <kbd>Ctrl</kbd>+<kbd>Enter</kbd>
        </span>
      </div>

      <button type="submit" className="btn btn-primary btn-full btn-lg cta-shine" disabled={busy}>
        {busy ? (
          <>
            <span className="spinner" aria-hidden="true" />
            <span>{BUSY_MESSAGES[busyStep]}</span>
          </>
        ) : (
          <>
            <IconSparkles size={18} />
            <span>
              {pdfFiles.length > 1
                ? `Synthesize ${resolvedCount} Qs from ${pdfFiles.length} PDFs`
                : `Generate ${resolvedCount}-question quiz`}
            </span>
          </>
        )}
      </button>

      {displayError && (
        <p className="callout callout-error" role="alert">
          {displayError}
        </p>
      )}
    </form>
  );
}
