"use client";
export default function BackgroundOrbits() {
  return (
    <>
      <div className="stars absolute inset-0" />
      {/* planète violette (glow) */}
      <Blob size={520} x="-8%"  y="-12%" from="#7b6cff" to="#bba9ff" glow="#a18bff" />
      {/* planète bleue */}
      <Blob size={360} x="75%"  y="6%"   from="#4d69ff" to="#a7b4ff" glow="#8aa0ff" ring />
      {/* planète orange */}
      <Blob size={260} x="70%" y="72%"  from="#ffb37a" to="#ffc9a1" glow="#ff9f59" />
      {/* petit point en orbite */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 animate-[orbit_22s_linear_infinite]">
        <div className="absolute left-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-white shadow-[0_0_12px_3px_rgba(255,255,255,.6)]" />
      </div>
    </>
  );
}

function Blob({
  size, x, y, from, to, glow, ring = false,
}: { size:number; x:string; y:string; from:string; to:string; glow:string; ring?:boolean; }) {
  return (
    <div className="pointer-events-none absolute animate-[floaty_10s_ease-in-out_infinite]"
         style={{ left:x, top:y, width:size, height:size, filter:`drop-shadow(0 0 60px ${glow})` }}>
      <div className="h-full w-full rounded-full"
           style={{ background:`radial-gradient(circle at 35% 30%, ${from} 0%, ${to} 75%)` }} />
      {ring && (
        <div className="absolute left-1/2 top-1/2 h-[65%] w-[120%] -translate-x-1/2 -translate-y-1/2 rotate-12 opacity-70"
             style={{ borderTop:"10px solid #7b6cff", borderRadius:"50%" }} />
      )}
    </div>
  );
}
