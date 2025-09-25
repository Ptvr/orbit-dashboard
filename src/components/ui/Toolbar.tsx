"use client";
import React from "react";

export default function Toolbar({
  onNew,
}: {
  onNew?: () => void;
}) {
  return (
<div className="flex flex-wrap items-center gap-3 rounded-2xl border p-3 backdrop-blur surface-weak">
  {/* Search */}
  <div className="relative flex-1 min-w-[220px]">
    <input
      className="w-full rounded-xl border px-3 py-2 text-sm shadow-inner outline-none
                 surface-soft text-strong placeholder:text-muted focus:ring-2 focus:ring-indigo-300"
      placeholder="Search (⌘K)…"
      aria-label="Search"
    />
    <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded surface-soft px-1.5 py-0.5 text-[10px] text-muted">⌘K</kbd>
  </div>

  {/* Filters */}
  <div className="flex flex-wrap items-center gap-2">
    {["All","Tasks","Calendar","GitHub"].map(f => (
      <button key={f}
        className="rounded-full border px-3 py-1 text-sm hover:brightness-110 surface-soft text-strong">
        {f}
      </button>
    ))}
  </div>

  {/* CTA */}
  <button
    onClick={onNew}
    className="ml-auto rounded-full bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-md hover:bg-indigo-500 active:scale-95">
    + New
  </button>
</div>

  );
}
