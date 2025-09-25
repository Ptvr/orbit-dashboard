"use client";
import React from "react";

export default function Empty({
  title,
  desc,
  action,
}: {
  title: string;
  desc: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="grid place-items-center rounded-2xl border border-black/5 dark:border-white/10 p-8 text-center bg-white/50 dark:bg-white/5">
      <div className="text-lg font-semibold">{title}</div>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{desc}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
