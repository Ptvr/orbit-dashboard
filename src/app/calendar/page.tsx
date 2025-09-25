"use client";

import React, { useEffect, useMemo, useState } from "react";
import Card from "@/components/ui/Card";
import { Calendar as CalendarIcon, Clock, MapPin, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";

/** ─────────────────────────────
 * Types & helpers (front only)
 * ───────────────────────────── */
type CalKey = "Personal" | "University" | "Work";
type View = "week" | "day";

type CalEvent = {
  id: string;
  title: string;
  start: string; // ISO "YYYY-MM-DDTHH:mm:ss"
  end: string;   // ISO
  calendar: CalKey;
  location?: string;
};

const CAL_COLORS: Record<CalKey, string> = {
  Personal: "#8b5cf6",   // violet
  University: "#10b981", // emerald
  Work: "#f59e0b",       // amber
};

function isoDate(d: Date) {
  return d.toISOString().slice(0, 10);
}
function withTime(isoDay: string, hh: number, mm = 0) {
  const d = new Date(isoDay + "T00:00:00");
  d.setHours(hh, mm, 0, 0);
  return d.toISOString();
}
function minutesSince(dayISO: string, dtISO: string) {
  // minutes depuis 00:00 du jour
  const startDay = new Date(dayISO + "T00:00:00");
  const dt = new Date(dtISO);
  return Math.max(0, Math.round((dt.getTime() - startDay.getTime()) / 60000));
}

/** Défini le début de semaine (Lundi) pour une date ISO */
function startOfWeek(iso: string) {
  const d = new Date(iso + "T00:00:00");
  const day = d.getDay() || 7; // 1..7 (lundi=1)
  d.setDate(d.getDate() - (day - 1));
  return d;
}

/** Génère des évènements factices pour la semaine visible */
function mockEventsForWeek(weekStart: Date): CalEvent[] {
  const mk = (offsetDay: number, sh: number, sm: number, durMin: number, cal: CalKey, title: string, loc?: string): CalEvent => {
    const day = new Date(weekStart);
    day.setDate(day.getDate() + offsetDay);
    const dISO = isoDate(day);
    const start = withTime(dISO, sh, sm);
    const endD = new Date(start);
    endD.setMinutes(endD.getMinutes() + durMin);
    return {
      id: crypto.randomUUID(),
      title,
      start,
      end: endD.toISOString(),
      calendar: cal,
      location: loc,
    };
  };

  return [
    mk(0, 9, 30, 60, "Work", "Standup / Sprint"),
    mk(0, 14, 0, 90, "University", "Algo TD"),
    mk(1, 10, 0, 60, "Personal", "Sport"),
    mk(1, 13, 30, 60, "Work", "Client call", "Teams"),
    mk(2, 16, 0, 120, "University", "Project group"),
    mk(3, 11, 0, 60, "Work", "Design review", "Room B"),
    mk(3, 14, 0, 45, "Personal", "Dentist", "City clinic"),
    mk(4, 9, 0, 180, "University", "Lab session"),
    mk(5, 18, 0, 60, "Personal", "Friends dinner"),
  ];
}

/** Calcul naïf des “lanes” pour les overlaps (évènements qui se chevauchent s’affichent côte à côte) */
function computeLanes(events: CalEvent[]) {
  // tri par start
  const sorted = [...events].sort((a, b) => a.start.localeCompare(b.start));
  type LaneEvent = CalEvent & { lane: number; lanesTotal: number };
  const lanes: LaneEvent[] = [];

  // on place chaque évènement dans la première lane libre
  const active: { until: number; lane: number }[] = []; // événements en cours (timestamp fin)
  sorted.forEach((e) => {
    const start = new Date(e.start).getTime();
    const end = new Date(e.end).getTime();

    // libère les lanes dont l'event est fini
    for (let i = active.length - 1; i >= 0; i--) {
      if (active[i].until <= start) active.splice(i, 1);
    }
    // trouve la première lane libre
    const used = new Set(active.map((a) => a.lane));
    let lane = 0;
    while (used.has(lane)) lane++;

    active.push({ lane, until: end });
    lanes.push({ ...e, lane, lanesTotal: 0 });
  });

  // détermine lanesTotal par groupe de chevauchement: on refait une passe
  for (let i = 0; i < lanes.length; i++) {
    let maxLane = lanes[i].lane;
    for (let j = i + 1; j < lanes.length; j++) {
      const overlap =
        !(new Date(lanes[j].start).getTime() >= new Date(lanes[i].end).getTime() ||
          new Date(lanes[j].end).getTime() <= new Date(lanes[i].start).getTime());
      if (overlap) {
        maxLane = Math.max(maxLane, lanes[j].lane);
      } else {
        // si plus d'overlap, on peut casser (car trié par start)
        // mais on vérifie que j n'est pas dans la même fenêtre
      }
    }
    lanes[i].lanesTotal = Math.max(lanes[i].lanesTotal, maxLane + 1);
  }

  return lanes;
}

/** ─────────────────────────────
 * Page Calendar (visual only)
 * ───────────────────────────── */
export default function CalendarPage() {
  const [view, setView] = useState<View>("week");
  const [focusDay, setFocusDay] = useState<string>(isoDate(new Date()));
  const [q, setQ] = useState("");
  const [calEnabled, setCalEnabled] = useState<Record<CalKey, boolean>>({
    Personal: true,
    University: true,
    Work: true,
  });
  const [events, setEvents] = useState<CalEvent[]>([]);
  const [loading, setLoading] = useState(false);

  const weekStart = useMemo(() => startOfWeek(focusDay), [focusDay]);

  const days = useMemo(() => {
    const arr: { iso: string; label: string }[] = [];
    const count = view === "week" ? 7 : 1;
    const start = view === "week" ? new Date(weekStart) : new Date(focusDay + "T00:00:00");
    for (let i = 0; i < count; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      arr.push({
        iso: isoDate(d),
        label: d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }),
      });
    }
    return arr;
  }, [view, weekStart, focusDay]);

  const filtered = useMemo(() => {
    const enabled = (e: CalEvent) => calEnabled[e.calendar];
    const text = (e: CalEvent) =>
      `${e.title} ${e.location ?? ""} ${e.calendar}`.toLowerCase().includes(q.toLowerCase());
    return events.filter((e) => enabled(e) && (!q || text(e)));
  }, [events, calEnabled, q]);

  const byDay = useMemo(() => {
    const map: Record<string, CalEvent[]> = {};
    days.forEach((d) => (map[d.iso] = []));
    filtered.forEach((e) => {
      const iso = e.start.slice(0, 10);
      if (map[iso]) map[iso].push(e);
    });
    Object.values(map).forEach((list) => list.sort((a, b) => a.start.localeCompare(b.start)));
    return map;
  }, [filtered, days]);

  // Sync (mock): régénère des événements pour la semaine visible
  const syncMock = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600)); // squelette visible
    setEvents(mockEventsForWeek(weekStart));
    setLoading(false);
  };

  // auto-sync au premier rendu
  useEffect(() => {
    if (events.length === 0) syncMock();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Navigation jour/semaine
  const goPrev = () => {
    const d = new Date(focusDay + "T00:00:00");
    d.setDate(d.getDate() + (view === "week" ? -7 : -1));
    setFocusDay(isoDate(d));
  };
  const goNext = () => {
    const d = new Date(focusDay + "T00:00:00");
    d.setDate(d.getDate() + (view === "week" ? +7 : +1));
    setFocusDay(isoDate(d));
  };

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
      {/* Header row */}
      <div className="md:col-span-12 flex flex-wrap items-center gap-2 justify-between">
        <div className="flex items-center gap-2">
          <CalendarIcon size={18} />
          <h2 className="text-xl font-semibold text-strong">Calendar</h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            className={`rounded-full border px-3 py-1 text-sm surface-soft ${view === "day" ? "ring-1 ring-indigo-400" : ""}`}
            onClick={() => setView("day")}
          >
            Day
          </button>
          <button
            className={`rounded-full border px-3 py-1 text-sm surface-soft ${view === "week" ? "ring-1 ring-indigo-400" : ""}`}
            onClick={() => setView("week")}
          >
            Week
          </button>
          <button
            onClick={syncMock}
            className="ml-1 rounded-full border px-3 py-1 text-sm surface-soft flex items-center gap-2"
            title="Sync (mock)"
          >
            <RefreshCw size={16} /> Sync
          </button>
        </div>
      </div>

      {/* Controls : mini-month + filters */}
      <div className="md:col-span-4">
        <Card>
          <MiniMonth dateISO={focusDay} onChange={setFocusDay} />
          <div className="mt-4 space-y-2">
            <div className="text-sm text-muted">Calendars</div>
            {(Object.keys(CAL_COLORS) as CalKey[]).map((k) => (
              <label key={k} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={calEnabled[k]}
                  onChange={(e) => setCalEnabled((s) => ({ ...s, [k]: e.target.checked }))}
                />
                <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: CAL_COLORS[k] }} />
                {k}
              </label>
            ))}
            <div className="mt-3">
              <input
                placeholder="Search events…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="w-full rounded-xl border px-3 py-2 text-sm surface-soft"
              />
            </div>
          </div>
        </Card>
      </div>

      {/* Main grid */}
      <div className="md:col-span-8">
        <Card>
          {/* Days header */}
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button className="rounded-full border px-2 py-1 surface-soft" onClick={goPrev} aria-label="Previous">
                <ChevronLeft size={16} />
              </button>
              <button className="rounded-full border px-2 py-1 surface-soft" onClick={() => setFocusDay(isoDate(new Date()))}>
                Today
              </button>
              <button className="rounded-full border px-2 py-1 surface-soft" onClick={goNext} aria-label="Next">
                <ChevronRight size={16} />
              </button>
            </div>
            <div className="text-sm text-muted">
              {view === "week"
                ? `${days[0].label} – ${days[6].label}`
                : days[0].label}
            </div>
          </div>

          {loading ? (
            <SkeletonWeek view={view} />
          ) : (
            <WeekGrid
              days={days}
              eventsByDay={byDay}
            />
          )}
        </Card>
      </div>
    </div>
  );
}

/** ─────────────────────────────
 * Mini Month (very light)
 * ───────────────────────────── */
function MiniMonth({ dateISO, onChange }: { dateISO: string; onChange: (iso: string) => void }) {
  const d = new Date(dateISO + "T00:00:00");
  const year = d.getFullYear();
  const month = d.getMonth();

  const start = new Date(year, month, 1);
  const startIdx = (start.getDay() || 7) - 1; // 0..6 (lundi=0)
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const weeks: (Date | null)[][] = [];
  let cur = 1 - startIdx;
  for (let w = 0; w < 6; w++) {
    const row: (Date | null)[] = [];
    for (let i = 0; i < 7; i++) {
      const dd = new Date(year, month, cur);
      row.push(cur >= 1 && cur <= daysInMonth ? dd : null);
      cur++;
    }
    weeks.push(row);
  }

  const prevMonth = () => {
    const p = new Date(year, month - 1, 1);
    onChange(isoDate(p));
  };
  const nextMonth = () => {
    const n = new Date(year, month + 1, 1);
    onChange(isoDate(n));
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <button className="rounded-full border px-2 py-1 surface-soft" onClick={prevMonth}><ChevronLeft size={16} /></button>
        <div className="text-sm text-strong">
          {d.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
        </div>
        <button className="rounded-full border px-2 py-1 surface-soft" onClick={nextMonth}><ChevronRight size={16} /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-muted mb-1">
        {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((l) => <div key={l}>{l}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {weeks.map((row, ri) =>
          row.map((cell, ci) => {
            const iso = cell ? isoDate(cell) : "";
            const isToday = cell && iso === isoDate(new Date());
            const isSelMonth = cell && cell.getMonth() === month;
            return (
              <button
                key={`${ri}-${ci}`}
                disabled={!cell}
                onClick={() => cell && onChange(isoDate(cell))}
                className={`rounded-md px-1 py-1 text-[12px] ${isSelMonth ? "text-strong" : "text-muted"} ${isToday ? "ring-1 ring-indigo-400" : ""} hover:brightness-110`}
              >
                {cell ? cell.getDate() : ""}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

/** ─────────────────────────────
 * Week/Day Grid (visual layout)
 * ───────────────────────────── */
function WeekGrid({
  days,
  eventsByDay,
}: {
  days: { iso: string; label: string }[];
  eventsByDay: Record<string, CalEvent[]>;
}) {
  // configuration de la grille horaire
  const START_H = 8;
  const END_H = 20;
  const totalMinutes = (END_H - START_H) * 60;

  return (
    <div className={`grid gap-3 ${days.length === 7 ? "md:grid-cols-7" : "grid-cols-1"}`}>
      {days.map((d) => {
        const list = eventsByDay[d.iso];
        const lanes = computeLanes(list);
        return (
          <div key={d.iso} className="relative">
            <div className="mb-2 text-sm text-muted">{d.label}</div>

            {/* colonne horaire */}
            <div className="relative h-[900px] rounded-xl surface-weak overflow-hidden">
              {/* lignes d'heures */}
              <div className="absolute inset-0">
                {Array.from({ length: END_H - START_H + 1 }).map((_, i) => (
                  <div
                    key={i}
                    className="absolute left-0 right-0 border-t border-white/20 dark:border-white/10"
                    style={{ top: `${(i * 60 / totalMinutes) * 100}%` }}
                  >
                    <div className="absolute -left-1.5 -top-2 text-[11px] text-muted">
                      {String(START_H + i).padStart(2, "0")}:00
                    </div>
                  </div>
                ))}
              </div>

              {/* events */}
              <div className="absolute inset-0 p-1">
                {lanes.map((e) => {
                  const topMin = Math.max(0, minutesSince(d.iso, e.start) - START_H * 60);
                  const endMin = Math.max(0, minutesSince(d.iso, e.end) - START_H * 60);
                  const heightMin = Math.max(30, endMin - topMin); // min 30min visuel

                  const topPct = (topMin / totalMinutes) * 100;
                  const heightPct = (heightMin / totalMinutes) * 100;
                  const widthPct = 100 / Math.max(1, e.lanesTotal);
                  const leftPct = e.lane * widthPct;

                  const color = CAL_COLORS[e.calendar];

                  return (
                    <div
                      key={e.id}
                      className="absolute rounded-lg p-2 text-xs shadow"
                      style={{
                        top: `${topPct}%`,
                        height: `${heightPct}%`,
                        left: `${leftPct}%`,
                        width: `${widthPct}%`,
                        background: `${color}22`,
                        border: `1px solid ${color}66`,
                      }}
                      title={`${e.title} • ${e.calendar}`}
                    >
                      <div className="flex items-center gap-1">
                        <span className="inline-block h-2 w-2 rounded-full" style={{ background: color }} />
                        <div className="font-medium">{e.title}</div>
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-[11px] text-muted">
                        <Clock size={12} />
                        <span>
                          {new Date(e.start).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}–
                          {new Date(e.end).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                        {e.location && (
                          <>
                            <MapPin size={12} />
                            <span>{e.location}</span>
                          </>
                        )}
                      </div>
                      <div className="mt-1 text-[10px] opacity-70">{e.calendar}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** ─────────────────────────────
 * Skeleton / Empty
 * ───────────────────────────── */
function SkeletonWeek({ view }: { view: View }) {
  const cols = view === "week" ? 7 : 1;
  return (
    <div className={`grid gap-3 ${cols === 7 ? "md:grid-cols-7" : "grid-cols-1"}`}>
      {Array.from({ length: cols }).map((_, i) => (
        <div key={i}>
          <div className="mb-2 h-3 w-24 skeleton" />
          <div className="h-[900px] rounded-xl skeleton" />
        </div>
      ))}
    </div>
  );
}
