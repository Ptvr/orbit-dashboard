import React from "react";
export default function Planet({
  size, x, y, glow, tintFrom, tintTo, ring = false, ringColor = "#b7b4ff",
}: { size:number; x:string; y:string; glow:string; tintFrom:string; tintTo:string; ring?:boolean; ringColor?:string; }) {
  return (
    <div className="pointer-events-none absolute"
         style={{ left:x, top:y, width:size, height:size, filter:`drop-shadow(0 0 60px ${glow})`, animation:"floaty 10s ease-in-out infinite" }}>
      <div className="h-full w-full rounded-full"
           style={{ background:`radial-gradient(circle at 35% 30%, ${tintFrom} 0%, ${tintTo} 75%)`, boxShadow:"inset -40px -30px 80px rgba(0,0,0,.18)" }} />
      {ring && (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
             style={{ width:"120%", height:"65%", transform:"rotate(12deg)", borderTop:`10px solid ${ringColor}`, borderRadius:"50%", opacity:.7, filter:"blur(.5px)", animation:"orbit 16s linear infinite" }} />
      )}
    </div>
  );
}
