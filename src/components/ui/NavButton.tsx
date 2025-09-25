"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";

export default function NavButton({
  href, label, icon, dark, collapsed = false, right,
}: {
  href: string;
  label: string;
  icon: React.ReactNode;         // ⬅️ AU LIEU D'UNE STRING
  dark: boolean;
  collapsed?: boolean;
  right?: React.ReactNode;
}) {
  const pathname = usePathname();
  const active = pathname === href;

  const baseBg = dark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.40)";
  const activeBg = dark ? "rgba(255,255,255,0.18)" : "#ffffff";
  const br = dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)";
  const color = dark ? "#E7ECF8" : "#0f172a";

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      aria-label={`Go to ${label}`}
      className="group relative mb-1 flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
      style={{ background: active ? activeBg : baseBg, color, border: `1px solid ${br}` }}
    >
      {/* indicateur actif */}
      <span
        className="absolute left-0 top-1/2 -translate-y-1/2 rounded-r-full transition-all duration-200"
        style={{ width: active ? 6 : 0, height: 28, background: "linear-gradient(180deg,#818cf8,#f472b6)" }}
        aria-hidden
      />

      {/* icône (hérite de currentColor) */}
      <span aria-hidden className="ml-1 flex h-5 w-5 items-center justify-center shrink-0">
        {icon}
      </span>

      {/* label / mode compact */}
      {collapsed ? <span className="sr-only">{label}</span> : <span className="flex-1">{label}</span>}

      {!collapsed && right && <span>{right}</span>}
    </Link>
  );
}
