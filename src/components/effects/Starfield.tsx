import React from "react";
export default function Starfield() {
  return <div className="pointer-events-none absolute inset-0" style={styles} aria-hidden />;
}
const styles: React.CSSProperties = {
  position: "absolute",
  inset: "-2000px",
  backgroundImage:
    "radial-gradient(#ffffffaa 1px, transparent 1px), radial-gradient(#ffffff77 1px, transparent 1px), radial-gradient(#ffffff55 1px, transparent 1px)",
  backgroundSize: "4px 4px, 6px 6px, 8px 8px",
  backgroundPosition: "0 0, 40px 80px, 120px 160px",
  opacity: 0.35,
  pointerEvents: "none",
};
