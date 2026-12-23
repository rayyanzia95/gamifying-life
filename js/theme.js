// Light/dark theme. Loaded in <head> so the saved choice applies before the page draws.
// No saved choice = follow the device. The button saves the opposite of what you see.

const THEME_KEY = "gamifying-life-theme";

function savedTheme() {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
}

function currentTheme() {
  const deviceDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  return document.documentElement.dataset.theme ?? (deviceDark ? "dark" : "light");
}

function updateButton() {
  const button = document.getElementById("theme-toggle");
  if (!button) return;
  const next = currentTheme() === "dark" ? "light" : "dark";
  button.textContent = next === "dark" ? "☾" : "☀";
  button.setAttribute("aria-label", `Switch to ${next} mode`);
}

function toggleTheme() {
  const next = currentTheme() === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // Private browsing can block storage; the switch still works until reload.
  }
  updateButton();
  saveSettingEvent("theme", next); // the synced copy (storage.js)
}

const initialTheme = savedTheme();
if (initialTheme) document.documentElement.dataset.theme = initialTheme;

// The page scripts sit at the end of <body> and add each layout's header and classes, so the browser can paint a
// half-built page first (plain title, missing header, then everything jumps). Hide the body until they have run:
// base.css hides `html.booting body`. This listener is registered first, so it runs before the page-open effects.
document.documentElement.classList.add("booting");
const showPage = () => document.documentElement.classList.remove("booting");
document.addEventListener("DOMContentLoaded", showPage);
setTimeout(showPage, 2000); // safety net: never leave the page blank

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("theme-toggle")?.addEventListener("click", toggleTheme);
  updateButton();
});
