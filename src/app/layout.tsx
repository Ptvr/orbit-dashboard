"use client";

import "./globals.css";
import React, { useEffect, useState } from "react";
import Starfield from "@/components/effects/Starfield";
import Planet from "@/components/effects/Planet";
import OrbitDot from "@/components/effects/OrbitDot";
import Sidebar from "@/components/ui/Sidebar";
import ToastHost from "@/components/ui/Toast";
import { Sun, Moon } from "lucide-react";
import { TasksProvider } from "@/app/lib/tasksStore";
// (optionnel) si tu utilises next/font :
// import { jakarta, jetbrains } from "./fonts";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(false);

  // init (préférence OS si aucune valeur) + sync <html>
  useEffect(() => {
    const saved = localStorage.getItem("orbit:theme");
    const prefers = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = saved ? saved === "dark" : prefers;
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
    window.dispatchEvent(new Event("orbit:themechange"));
  }, []);

  // sync inter-onglets
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === "orbit:theme" && e.newValue) {
        const v = e.newValue === "dark";
        setDark(v);
        document.documentElement.classList.toggle("dark", v);
        window.dispatchEvent(new Event("orbit:themechange"));
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggleDark = () => {
    setDark((d) => {
      const next = !d;
      localStorage.setItem("orbit:theme", next ? "dark" : "light");
      document.documentElement.classList.toggle("dark", next);
      window.dispatchEvent(new Event("orbit:themechange"));
      return next;
    });
  };

  // fonds galaxie (clair/sombre)
  const bgStyle: React.CSSProperties = !dark
    ? {
        background:
          "radial-gradient(1200px 600px at 20% -10%, #ebe9ff 0%, transparent 60%), radial-gradient(900px 500px at 95% 80%, #ffe9f6 0%, transparent 60%), linear-gradient(180deg, #f6f7fb 0%, #eef0f7 60%, #f6f7fb 100%)",
      }
    : {
        background:
          "radial-gradient(1200px 600px at 18% -12%, #2d2d72 0%, transparent 55%), radial-gradient(900px 500px at 92% 85%, #3a2047 0%, transparent 55%), linear-gradient(180deg, #070a16 0%, #0e1224 60%, #070a16 100%)",
      };

  return (
    <html lang="fr">
      <body>
        {/* lien accessibilité */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 rounded bg-indigo-600 px-3 py-1.5 text-white z-[200]"
        >
          Skip to content
        </a>

        <div className="relative min-h-screen overflow-hidden" style={bgStyle}>
          <Starfield />
          {/* Planètes */}
          {!dark ? (
            <>
              <Planet size={520} x="-12%" y="-18%" glow="#b7a9ff" tintFrom="#a48bff" tintTo="#d7cffd" />
              <Planet size={340} x="70%" y="8%" glow="#cdd4ff" tintFrom="#dfe4ff" tintTo="#f6f7ff" ring ringColor="#b7b4ff" />
              <Planet size={260} x="68%" y="72%" glow="#ffd7b5" tintFrom="#dcdaf0" tintTo="#eeeefe" />
            </>
          ) : (
            <>
              <Planet size={520} x="-12%" y="-18%" glow="#7f73ff" tintFrom="#372e7a" tintTo="#1a1b37" />
              <Planet size={340} x="70%" y="8%" glow="#5f78ff" tintFrom="#20326a" tintTo="#12172c" ring ringColor="#5e60ff" />
              <Planet size={260} x="68%" y="72%" glow="#ff9f59" tintFrom="#6a2e1f" tintTo="#2b1d19" />
            </>
          )}
          <OrbitDot radius={230} />

          <div className="relative z-10 mx-auto flex max-w-7xl gap-6 p-4 md:p-8">
            {/* Sidebar */}
            <Sidebar dark={dark} />

            {/* Content */}
            <div className="flex-1">
              {/* Top bar */}
              <header
                className="mb-6 flex items-center justify-between gap-3 rounded-3xl border px-5 py-3 backdrop-blur surface"
                style={{ boxShadow: "var(--elev-1)" }}
              >
                <div>
                  <h1 className="text-lg font-semibold text-strong">Welcome back, Orbit</h1>
                  <p className="text-xs text-muted">Tasks · Calendar · GitHub</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    aria-label="Toggle theme"
                    onClick={toggleDark}
                    className="rounded-full border px-3 py-1.5 text-sm backdrop-blur surface-soft flex items-center gap-2"
                  >
                    {dark ? <Sun size={16} /> : <Moon size={16} />}
                    {dark ? "Light" : "Dark"}
                  </button>
                </div>
              </header>

              <main id="main" role="main">
                <main id="main" role="main">
  <TasksProvider>
    {children}
  </TasksProvider>
</main>
              </main>
            </div>
          </div>
        </div>

        <ToastHost />
      </body>
    </html>
  );
}
