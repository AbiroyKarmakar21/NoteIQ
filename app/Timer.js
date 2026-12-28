"use client";
import { useEffect, useState } from "react";

export default function Timer({ minutes, onEnd }) {
  const [end] = useState(() => Date.now() + minutes * 60000);
  const [left, setLeft] = useState(minutes * 60);

  useEffect(() => {
    if (left <= 0) return onEnd();
    const t = setTimeout(() => setLeft(Math.max(0, Math.ceil((end - Date.now()) / 1000))), 500);
    return () => clearTimeout(t);
  });

  return <p className="timer">⏱ {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</p>;
}