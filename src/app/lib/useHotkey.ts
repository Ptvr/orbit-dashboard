"use client";
import { useEffect } from "react";
export default function useHotkey(key: string, handler: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const pressed = e.key.toLowerCase() === key.toLowerCase();
      if ((e.metaKey || e.ctrlKey) && pressed) { e.preventDefault(); handler(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [key, handler]);
}
