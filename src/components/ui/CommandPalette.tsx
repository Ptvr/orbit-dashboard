"use client";
import { useEffect, useState } from "react";

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault(); setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-black/40 p-4" onClick={() => setOpen(false)}>
      <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-white/70 p-2 backdrop-blur dark:bg-white/10" onClick={(e)=>e.stopPropagation()}>
        <input autoFocus placeholder="Search or type a command…"
          className="w-full rounded-xl border border-black/10 bg-white/90 px-3 py-2 text-sm outline-none dark:border-white/10 dark:bg-white/5" />
        <div className="mt-2 grid gap-1">
          {[
            ["🏠","Go to Dashboard","/"],
            ["✅","Go to Tasks","/tasks"],
            ["📅","Go to Calendar","/calendar"],
            ["🐙","Go to GitHub","/github"],
            ["➕","New task","/tasks?new=1"],
          ].map(([icon,label,href])=>(
            <a key={href} href={href as string}
               className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-white/80 dark:hover:bg-white/10">
              <span aria-hidden>{icon}</span>{label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}