"use client";
import React from "react";

// label dynamique pour l’indication du raccourci (Mac vs Windows/Linux)
function useShortcutLabel() {
  const [label, setLabel] = React.useState("Ctrl+K");
  React.useEffect(() => {
    const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
    setLabel(isMac ? "⌘K" : "Ctrl+K");
  }, []);
  return label;
}

export default function Toolbar({
  onNew,
}: {
  onNew?: () => void;
}) {
  const shortcutLabel = useShortcutLabel();

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-black/10 bg-white/70 p-3 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5">
      {/* Search (affiche le shortcut dynamique) */}
      <div className="relative flex-1 min-w-[220px]">
        <input
          aria-label="Search"
          placeholder={`Search (${shortcutLabel})…`}
          className="w-full rounded-xl border border-black/10 bg-white/80 px-3 py-2 text-sm shadow-inner outline-none placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-200 dark:border-white/10 dark:bg-white/10 dark:placeholder:text-slate-500"
          onFocus={(e) => e.currentTarget.select()}
        />
        <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded bg-black/5 px-1.5 py-0.5 text-[10px] text-slate-600 dark:bg-white/10 dark:text-slate-300">
          {shortcutLabel}
        </kbd>
      </div>

      {/* Filters (placeholder simple) */}
      <div className="flex flex-wrap items-center gap-2">
        {["All", "Tasks", "Calendar", "GitHub"].map((f) => (
          <button
            key={f}
            className="rounded-full border border-black/10 bg-white/70 px-3 py-1 text-sm hover:bg-white dark:border-white/10 dark:bg-white/10"
          >
            {f}
          </button>
        ))}
      </div>

      {/* Primary CTA */}
      <button
        onClick={onNew}
        className="ml-auto rounded-full bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-md hover:bg-indigo-500 hover:shadow-lg active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 dark:bg-indigo-500 dark:hover:bg-indigo-400"
        aria-label="Create new item"
      >
        + New
      </button>
    </div>
  );
}
