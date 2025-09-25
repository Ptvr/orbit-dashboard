"use client";

import React from "react";
import Card from "@/components/ui/Card";
import KPICard from "@/components/ui/KPI";
import Toolbar from "@/components/ui/Toolbar";
import { useTasks } from "@/app/lib/tasksStore";
import Link from "next/link";

/** Dark flag lu depuis <html class="dark"> (pour cohérence UI) */
function useDarkFromHtml() {
  const [dark, setDark] = React.useState(false);
  React.useEffect(() => {
    const read = () =>
      setDark(document.documentElement.classList.contains("dark"));
    read();
    window.addEventListener("orbit:themechange", read);
    return () => window.removeEventListener("orbit:themechange", read);
  }, []);
  return dark;
}

/** ⚠️ Placeholder d’évènements tant qu’il n’y a pas encore l’API calendrier */
type CalEvent = { id: string; title: string; start: string; location?: string };
const MOCK_EVENTS: CalEvent[] = [
  { id: "e1", title: "Weekly Sync",    start: "2025-09-24T10:00:00", location: "Meet" },
  { id: "e2", title: "Design Review",  start: "2025-09-25T14:00:00", location: "Room B" },
  { id: "e3", title: "Client Call",    start: "2025-09-26T11:00:00", location: "Zoom" },
  { id: "e4", title: "Project Update", start: "2025-09-28T09:30:00" },
];

export default function Page() {
  const dark = useDarkFromHtml();
  const { all } = useTasks();

  // 3 prochaines tâches non terminées (pour l’aperçu)
  const nextTasks = [...all]
    .filter((t) => t.status !== "done")
    .sort((a, b) => (a.due ?? "").localeCompare(b.due ?? ""))
    .slice(0, 3);

  // 3 prochains évènements (à remplacer par les données réelles plus tard)
  const nowISO = new Date().toISOString();
  const nextEvents = [...MOCK_EVENTS]
    .filter((e) => e.start >= nowISO)
    .sort((a, b) => a.start.localeCompare(b.start))
    .slice(0, 3);

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
      {/* Toolbar (recherche + filtres + bouton New) */}
      <div className="md:col-span-12">
        <Toolbar onNew={() => (window.location.href = "/tasks?new=1")} />
      </div>

      {/* Colonne gauche : KPI uniquement (Progress supprimé) */}
      <section className="space-y-6 md:col-span-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <KPICard title="Tasks" value={all.length.toString()} sub="Total tasks" />
          <KPICard title="Events" value={MOCK_EVENTS.length.toString()} sub="On your calendar" />
          <KPICard title="GitHub" value="23" sub="Open items" />
        </div>
      </section>

      {/* Colonne droite : My Tasks + Upcoming Events + GitHub */}
      <aside className="space-y-6 md:col-span-4">
        {/* Aperçu tâches */}
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-strong">My Tasks</h3>
            <Link
              href="/tasks"
              className="rounded-full border px-2 py-1 text-xs surface-soft hover:brightness-110"
            >
              View all
            </Link>
          </div>
          {nextTasks.length ? (
            <ul className="space-y-2">
              {nextTasks.map((t) => (
                <li key={t.id} className="rounded-xl p-3 shadow-sm surface-weak">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-strong">{t.title}</span>
                    <span className="text-xs text-muted">{t.due ?? ""}</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-muted text-sm">No upcoming task.</div>
          )}
        </Card>

        {/* Mini-vue Calendrier : prochains évènements */}
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-strong">Upcoming events</h3>
            <Link
              href="/calendar"
              className="rounded-full border px-2 py-1 text-xs surface-soft hover:brightness-110"
            >
              Open
            </Link>
          </div>
          {nextEvents.length ? (
            <ul className="space-y-2">
              {nextEvents.map((e) => {
                const d = new Date(e.start);
                const day = d.toLocaleDateString(undefined, {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                });
                const time = d.toLocaleTimeString(undefined, {
                  hour: "2-digit",
                  minute: "2-digit",
                });
                return (
                  <li key={e.id} className="rounded-xl p-3 shadow-sm surface-weak">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-strong">{e.title}</div>
                        <div className="text-xs text-muted">
                          {day} · {time}
                          {e.location ? ` · ${e.location}` : ""}
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="text-sm text-muted">No upcoming events.</div>
          )}
        </Card>

        {/* Carte GitHub (placeholder) */}
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-strong">GitHub</h3>
            <button className="rounded-full border px-2 py-1 text-xs surface-soft hover:brightness-110">
              Open
            </button>
          </div>
          <div className="rounded-xl p-6 text-center surface-weak">
            <p className="mb-2 font-medium text-muted">No GitHub issues</p>
            <p className="text-xs text-muted mb-4">
              Connect your repo to see activity.
            </p>
            <button className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500">
              Connect GitHub
            </button>
          </div>
        </Card>
      </aside>
    </div>
  );
}
