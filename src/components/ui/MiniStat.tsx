import React from "react";
export default function MiniStat({ label, value, dark }:{
  label:string; value:string; dark:boolean;
}) {
  return (
    <div className="rounded-2xl p-3" style={{ background: dark ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.70)" }}>
      <div className="text-2xl font-semibold" style={{ color: dark ? "#E7ECF8" : "#0f172a" }}>{value}</div>
      <div className="text-xs" style={{ color: dark ? "#94A3B8" : "#64748b" }}>{label}</div>
    </div>
  );
}
