"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";

type Item = { label: string; action: () => void; group?: string };

export default function CommandPalette({
  open,
  onClose,
}: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // focus à l’ouverture
  useEffect(() => {
    if (open) {
      setQ("");
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  // ESC pour fermer
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Tes commandes (ajoute ce que tu veux)
  const items = useMemo<Item[]>(
    () => [
      { label: "New task", action: () => (window.location.href = "/tasks?new=1"), group: "Tasks" },
      { label: "Go to Tasks", action: () => (window.location.href = "/tasks"), group: "Navigation" },
      { label: "Go to Dashboard", action: () => (window.location.href = "/"), group: "Navigation" },
      { label: "Filter: tag work", action: () => (window.location.href = "/tasks?tag=work"), group: "Shortcuts" },
    ],
    []
  );

  const filtered = useMemo(
    () => items.filter((it) => it.label.toLowerCase().includes(q.toLowerCase())),
    [items, q]
  );

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[200] bg-black/40 backdrop-blur-sm grid place-items-start pt-24"
      onClick={onClose}
      aria-modal
      role="dialog"
      aria-label="Command palette"
    >
      <div
        className="w-full max-w-lg rounded-2xl border surface shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b surface-soft px-3 py-2">
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Type a command…"
            aria-label="Search command"
            className="w-full bg-transparent outline-none text-sm py-1"
          />
          <kbd className="text-[10px] text-muted">ESC</kbd>
        </div>

        <div className="max-h-80 overflow-auto">
          {filtered.length === 0 ? (
            <div className="px-4 py-6 text-muted text-sm">No results</div>
          ) : (
            <ul>
              {filtered.map((it, i) => (
                <li key={i}>
                  <button
                    onClick={() => { onClose(); setTimeout(it.action, 0); }}
                    className="w-full text-left px-4 py-2 hover:brightness-110 flex items-center justify-between"
                  >
                    <span>{it.label}</span>
                    {it.group && <span className="text-[10px] text-muted">{it.group}</span>}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
