"use client";

import { useEffect, useState } from "react";
import { onThemeChange, resolvedTheme, setTheme } from "@/lib/theme";

/** Header button: switches between light and dark. Settings also offers "same as my phone". */
export function ThemeToggle() {
  const [dark, setDark] = useState<boolean | null>(null);

  useEffect(() => {
    const read = () => setDark(resolvedTheme() === "dark");
    read();
    return onThemeChange(read);
  }, []);

  const label = dark ? "Switch to light mode" : "Switch to dark mode";
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={label}
      title={label}
      className="grid size-10 place-items-center rounded-full bg-surface text-ink shadow-sm ring-1 ring-secondary-500/20"
    >
      {/* Before hydration we don't know the theme: show nothing rather than the wrong icon. */}
      {dark === null ? null : dark ? (
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />
        </svg>
      )}
    </button>
  );
}

/** Settings: light, dark, or the phone's setting. */
export function ThemeChoicePicker() {
  const [choice, setChoice] = useState<"system" | "light" | "dark" | null>(null);
  useEffect(() => {
    const read = () => setChoice((localStorage.getItem("sayit:theme") as "light" | "dark" | null) ?? "system");
    read();
    return onThemeChange(read);
  }, []);

  const options = [
    ["system", "Same as phone"],
    ["light", "Light"],
    ["dark", "Dark"],
  ] as const;
  return (
    <fieldset>
      <legend className="mb-2 block text-xs font-bold tracking-wider text-ink-soft uppercase">Appearance</legend>
      <div className="grid grid-cols-3 gap-1 rounded-2xl bg-primary-50 p-1">
        {options.map(([value, text]) => (
          <button
            key={value}
            type="button"
            onClick={() => setTheme(value)}
            aria-pressed={choice === value}
            className={`rounded-xl px-2 py-2 text-sm font-bold transition ${choice === value ? "bg-surface text-ink shadow-sm" : "text-ink-soft"}`}
          >
            {text}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
