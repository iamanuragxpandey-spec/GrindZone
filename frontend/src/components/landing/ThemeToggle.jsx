import { useState } from "react";
import { applyTheme, getTheme } from "../../utils/theme.js";

export default function ThemeToggle() {
  const [theme, setTheme] = useState(getTheme);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    applyTheme(next);
    setTheme(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      className="rounded-lg border-2 border-ink px-3 py-1.5 text-sm font-bold text-ink hover:bg-paper2"
    >
      {theme === "dark" ? "Light" : "Dark"}
    </button>
  );
}