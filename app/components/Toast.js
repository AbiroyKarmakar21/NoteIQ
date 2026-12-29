"use client";
import { IconCheck, IconX, IconLightbulb } from "./Icons";

export default function ToastStack({ toasts, onDismiss }) {
  if (!toasts.length) return null;
  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.tone || "info"}`}>
          <span className="toast-icon">
            {t.tone === "success" ? (
              <IconCheck size={16} />
            ) : t.tone === "error" ? (
              <IconX size={16} />
            ) : (
              <IconLightbulb size={16} />
            )}
          </span>
          <span>{t.message}</span>
          <button
            type="button"
            className="toast-close"
            aria-label="Dismiss notification"
            onClick={() => onDismiss(t.id)}
          >
            <IconX size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
