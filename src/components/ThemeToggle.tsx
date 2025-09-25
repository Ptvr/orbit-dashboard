"use client";
import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("orbit:theme");
    const isDark = saved ? saved === "dark" : true; // par défaut sombre
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  useEffect(() => {
    localStorage.setItem("orbit:theme", dark ? "dark" : "light");
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  return (
    <button
      onClick={() => setDark(d => !d)}
      className={`relative inline-flex items-center rounded-full px-2 py-1 text-xs transition
                  border border-orbit-border bg-[rgba(22,26,40,.7)] backdrop-blur
                  ${dark ? "text-white" : "text-slate-700 bg-white/70"}`}
      title="Theme"
    >
      <span className={`mr-2 rounded-full ${dark?"bg-yellow-400":"bg-slate-700"} h-2 w-2`} />
      {dark ? "Dark" : "Light"}
    </button>
  );
}
