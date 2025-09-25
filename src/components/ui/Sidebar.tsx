"use client";
import { useEffect, useState } from "react";
import NavButton from "./NavButton";
import Badge from "./Badge";
import {
  Home, CheckSquare, Calendar, Github, Settings, ChevronLeft, ChevronRight, Orbit,
} from "lucide-react"; // ⬅️ icônes

export default function Sidebar({ dark }: { dark: boolean }) {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("orbit:sidebar");
    setCollapsed(saved === "collapsed");
  }, []);
  useEffect(() => {
    localStorage.setItem("orbit:sidebar", collapsed ? "collapsed" : "expanded");
  }, [collapsed]);

  const bg = dark ? "rgba(18,23,44,0.75)" : "rgba(255,255,255,0.75)";
  const br = dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)";

  return (
    <aside
      aria-label="Primary"
      className="sticky top-4 hidden h-[calc(100vh-2rem)] shrink-0 md:block rounded-3xl border shadow-2xl backdrop-blur-lg p-3 transition-[width] duration-200"
      style={{ background: bg, borderColor: br, width: collapsed ? 72 : 256 }}
    >
      {/* header + collapse */}
      <div className="mb-3 flex items-center justify-between px-2">
        <div
          className="grid h-10 w-10 place-items-center rounded-2xl"
          style={{ background: dark ? "rgba(255,255,255,0.08)" : "#fff", color: dark ? "#E7ECF8" : "#0f172a" }}
          aria-hidden
          title="Orbit"
        >
          <Orbit size={18} />
        </div>

        <button
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          onClick={() => setCollapsed((v) => !v)}
          className="rounded-xl border px-2 py-1 text-xs hover:bg-white/70 dark:hover:bg-white/10"
          style={{ borderColor: br }}
          title={collapsed ? "Expand" : "Collapse"}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* groups */}
      <nav className="space-y-1" role="navigation" aria-label="Main">
        <NavButton href="/"         label="Dashboard" icon={<Home size={18} />}        dark={dark} collapsed={collapsed} />
        <NavButton href="/tasks"    label="Tasks"     icon={<CheckSquare size={18} />} dark={dark} collapsed={collapsed} right={<Badge variant="info">3</Badge>} />
        <NavButton href="/calendar" label="Calendar"  icon={<Calendar size={18} />}    dark={dark} collapsed={collapsed} />
        <NavButton href="/github"   label="GitHub"    icon={<Github size={18} />}      dark={dark} collapsed={collapsed} right={<Badge variant="warning">2</Badge>} />
      </nav>

      <div className="my-3 h-px w-full" style={{ background: br }} />

      <nav className="space-y-1" aria-label="Account">
        <NavButton href="/settings" label="Settings" icon={<Settings size={18} />} dark={dark} collapsed={collapsed} />
      </nav>

      {!collapsed && (
        <p className="mt-4 px-2 text-xs" style={{ color: dark ? "#AAB4C6" : "#334155" }}>
          Astuce : ⌘K ouvre la palette.
        </p>
      )}
    </aside>
  );
}
