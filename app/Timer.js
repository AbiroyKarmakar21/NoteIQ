"use client";
import { useEffect, useRef, useState } from "react";
import { IconClock, IconPause, IconPlay } from "./components/Icons";

export default function Timer({ minutes, onEnd, paused, onTogglePause }) {
  const totalSeconds = Math.max(1, Math.round(minutes * 60));
  const [left, setLeft] = useState(totalSeconds);
  const firedRef = useRef(false);
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;

  useEffect(() => {
    setLeft(totalSeconds);
    firedRef.current = false;
  }, [totalSeconds]);

  useEffect(() => {
    if (paused) return;
    if (left <= 0) {
      if (!firedRef.current) {
        firedRef.current = true;
        onEndRef.current?.();
      }
      return;
    }
    const id = setTimeout(() => {
      setLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearTimeout(id);
  }, [left, paused]);

  const mins = Math.floor(left / 60);
  const secs = String(left % 60).padStart(2, "0");
  const pct = Math.max(0, Math.min(100, (left / totalSeconds) * 100));
  const state = left <= 30 ? "danger" : left <= 60 ? "warn" : "normal";

  return (
    <div className={`timer-pill ${state}${paused ? " paused" : ""}`} role="timer" aria-live="off">
      <IconClock size={15} />
      <span className="mono timer-digits">
        {mins}:{secs}
      </span>
      <span className="timer-bar" aria-hidden="true">
        <span style={{ width: `${pct}%` }} />
      </span>
      {onTogglePause && (
        <button
          type="button"
          className="timer-toggle"
          onClick={onTogglePause}
          aria-label={paused ? "Resume timer" : "Pause timer"}
          title={paused ? "Resume timer" : "Pause timer"}
        >
          {paused ? <IconPlay size={13} /> : <IconPause size={13} />}
        </button>
      )}
    </div>
  );
}
