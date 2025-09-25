import React from "react";
export default function OrbitDot({ radius = 230 }:{ radius?:number }) {
  return (
    <div className="pointer-events-none absolute left-1/2 top-1/2"
         style={{ width: radius*2, height: radius*2, marginLeft:-radius, marginTop:-radius, animation:"orbit 24s linear infinite" }}
         aria-hidden>
      <div className="absolute left-0 top-1/2 -translate-y-1/2 rounded-full"
           style={{ width: 8, height: 8, background:"#fff", boxShadow:"0 0 14px 4px rgba(255,255,255,.6)", borderRadius:9999 }} />
    </div>
  );
}
