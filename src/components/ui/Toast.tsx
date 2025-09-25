// components/ui/Toast.tsx
"use client";
import { useEffect, useState } from "react";
type T = { id:number; text:string; type?: "success"|"error"|"info" };
let pushToast: (t: Omit<T,"id">) => void;

export function useToast() {
  return (t: Omit<T,"id">) => pushToast?.(t);
}

export default function ToastHost() {
  const [list, setList] = useState<T[]>([]);
  useEffect(() => {
    pushToast = (t) => {
      const id = Date.now();
      setList((L) => [...L, { id, ...t }]);
      setTimeout(() => setList((L)=>L.filter(x=>x.id!==id)), 2500);
    };
  }, []);
  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[110] space-y-2">
      {list.map(t=>(
        <div key={t.id} className={`pointer-events-auto rounded-xl px-3 py-2 text-sm shadow
          ${t.type==="error" ? "bg-rose-500 text-white" :
            t.type==="success" ? "bg-emerald-500 text-white" :
            "bg-black/80 text-white"}`}>
          {t.text}
        </div>
      ))}
    </div>
  );
}
