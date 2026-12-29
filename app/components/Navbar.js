"use client";
import { useState } from "react";
import {
  NoteIQLogo,
  IconSparkles,
  IconChart,
  IconLayers,
  IconSun,
  IconMoon,
  IconUser,
  IconMenu,
  IconX,
} from "./Icons";

export default function Navbar({
  view,
  onNavigate,
  hasDeck,
  theme,
  onToggleTheme,
  user,
  onOpenAuth,
  quizActive,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navTo = (target) => {
    setMobileOpen(false);
    onNavigate(target);
  };

  const initials = user
    ? (user.user_metadata?.name || user.email || "U")
        .trim()
        .slice(0, 1)
        .toUpperCase()
    : "";

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <button
          type="button"
          className="brand-btn"
          onClick={() => navTo("studio")}
          aria-label="NoteIQ home"
        >
          <NoteIQLogo size={30} />
          <span className="brand-text">
            Note<span className="brand-accent">IQ</span>
          </span>
        </button>

        <nav className="nav-links" aria-label="Primary navigation">
          <button
            type="button"
            className={`nav-pill${view === "studio" || quizActive ? " active" : ""}`}
            onClick={() => navTo("studio")}
          >
            <IconSparkles size={15} />
            <span>Studio</span>
          </button>
          <button
            type="button"
            className={`nav-pill${view === "dashboard" ? " active" : ""}`}
            onClick={() => navTo("dashboard")}
          >
            <IconChart size={15} />
            <span>Dashboard</span>
          </button>
          {hasDeck && (
            <button
              type="button"
              className={`nav-pill${view === "flashcards" ? " active" : ""}`}
              onClick={() => navTo("flashcards")}
            >
              <IconLayers size={15} />
              <span>Flashcards</span>
            </button>
          )}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="icon-btn theme-toggle-btn"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
          >
            <span key={theme} className="theme-icon-swap">
              {theme === "dark" ? <IconSun size={18} /> : <IconMoon size={18} />}
            </span>
          </button>

          <button
            type="button"
            className={`account-btn${user ? " signed-in" : ""}`}
            onClick={onOpenAuth}
            aria-label={user ? "Open profile" : "Sign in"}
          >
            {user ? (
              <>
                <span className="avatar-dot">{initials}</span>
                <span className="account-label">
                  {user.user_metadata?.name?.split(" ")[0] || "Account"}
                </span>
              </>
            ) : (
              <>
                <IconUser size={16} />
                <span className="account-label">Account</span>
              </>
            )}
          </button>

          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <IconX size={19} /> : <IconMenu size={19} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer drawer-enter">
          <button
            type="button"
            className={`mobile-link${view === "studio" ? " active" : ""}`}
            onClick={() => navTo("studio")}
          >
            <IconSparkles size={16} /> Studio
          </button>
          <button
            type="button"
            className={`mobile-link${view === "dashboard" ? " active" : ""}`}
            onClick={() => navTo("dashboard")}
          >
            <IconChart size={16} /> Dashboard
          </button>
          {hasDeck && (
            <button
              type="button"
              className={`mobile-link${view === "flashcards" ? " active" : ""}`}
              onClick={() => navTo("flashcards")}
            >
              <IconLayers size={16} /> Flashcards
            </button>
          )}
        </div>
      )}
    </header>
  );
}
