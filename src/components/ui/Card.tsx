"use client";
import React from "react";

export default function Card({
  children, className = "",
}: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-3xl border p-5 backdrop-blur surface ${className}`}
      style={{ boxShadow: "var(--elev-1)" }}
    >
      {children}
    </div>
  );
}
