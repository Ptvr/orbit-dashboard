import React from "react";
export default function Badge({
  children, variant = "neutral",
}: { children: React.ReactNode; variant?: "neutral"|"success"|"danger"|"warning"|"info" }) {
  const map: Record<string, string> = {
    neutral: "border-slate-300 bg-white/60 text-slate-700 dark:border-white/10 dark:bg-white/10 dark:text-slate-200",
    success: "border-emerald-300 bg-emerald-50/70 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300",
    danger:  "border-rose-300 bg-rose-50/70 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300",
    warning: "border-amber-300 bg-amber-50/70 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300",
    info:    "border-indigo-300 bg-indigo-50/70 text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300",
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] ${map[variant]}`}>
      {children}
    </span>
  );
}
