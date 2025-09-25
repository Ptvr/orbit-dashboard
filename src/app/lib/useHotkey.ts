"use client";
import { useEffect } from "react";

export default function useCommandPaletteHotkey(toggle: (open: boolean) => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const isK = e.key.toLowerCase() === "k";
      const combo = e.ctrlKey || e.metaKey; // Ctrl (Win/Linux) ou Cmd (Mac)
      if (isK && combo) {
        e.preventDefault();
        toggle(true); // ouvrir
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle]);
}
