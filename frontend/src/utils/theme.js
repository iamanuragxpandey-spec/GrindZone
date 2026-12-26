const KEY = "grindzone-theme";

export function getTheme() {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

// Switches the whole page and remembers the choice for next visit.
export function applyTheme(theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // Storage can be blocked; the theme still works for this visit.
  }
}