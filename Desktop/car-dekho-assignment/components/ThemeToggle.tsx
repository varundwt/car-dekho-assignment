"use client";

import React, { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState<boolean>(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("theme");
      const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
      const initial = saved ? saved === "dark" : prefersDark;
      setIsDark(initial);
      document.documentElement.classList.toggle("dark", initial);
    } catch (e) {
      console.warn("Theme init failed", e);
    }
  }, []);

  const toggle = () => {
    const next = !isDark;
    setIsDark(next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch (e) {
      /* ignore */
    }
    document.documentElement.classList.toggle("dark", next);
  };

  return (
    <button
      aria-label="Toggle theme"
      title="Toggle theme"
      onClick={toggle}
      className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gray-200 dark:border-gray-700 bg-white/90 dark:bg-slate-900/80 shadow-sm shadow-slate-200/40 dark:shadow-black/20 text-sm text-gray-700 dark:text-gray-200 transition-all duration-200"
    >
      {isDark ? (
        <Moon className="h-5 w-5 text-indigo-400" />
      ) : (
        <Sun className="h-5 w-5 text-amber-400" />
      )}
      <span>{isDark ? "Dark" : "Light"}</span>
    </button>
  );
}
