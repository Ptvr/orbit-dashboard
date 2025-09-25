import type { Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        orbit: {
          bg: "#0b0e1a",       // fond nuit
          bg2: "#14182a",
          card: "rgba(19,22,37,0.7)",
          border: "rgba(255,255,255,0.08)",
          text: "#E7ECF8",
          muted: "#94A3B8",
          accent: "#7b6cff",   // violet
          glow: "#a18bff",     // glow violet
          orange: "#ff9f59",   // planète orange
        },
      },
      boxShadow: {
        glass: "0 10px 40px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.05)",
      },
      borderRadius: { xl2: "1.25rem" },
    },
  },
  plugins: [],
} satisfies Config;
