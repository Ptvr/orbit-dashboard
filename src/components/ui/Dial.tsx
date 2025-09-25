import React from "react";
export default function Dial({ time, dark }:{ time:string; dark:boolean }) {
  return (
    <div className="relative h-36 w-36" role="img" aria-label={`Focused time ${time}`}>
      <div className="absolute inset-0 rounded-full border-[12px]" style={{ borderColor: dark ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.50)" }} />
      <div className="absolute inset-0 rotate-45 rounded-full border-[12px] border-l-transparent border-t-transparent"
           style={{ borderColor: dark ? "rgba(255,255,255,0.30)" : "rgba(255,255,255,0.95)" }} />
      <div className="absolute inset-6 grid place-items-center rounded-full backdrop-blur"
           style={{ background: dark ? "rgba(22,26,40,0.7)" : "rgba(255,255,255,0.80)" }}>
        <div className="text-center" style={{ color: dark ? "#E7ECF8" : "#0f172a" }}>
          <div className="text-xl font-semibold">{time}</div>
          <div className="text-xs" style={{ color: dark ? "#94A3B8" : "#64748b" }}>hh:mm</div>
        </div>
      </div>
    </div>
  );
}
