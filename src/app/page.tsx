"use client";

import React from "react";
import Card from "@/components/ui/Card";
import KPICard from "@/components/ui/KPI";
import Toolbar from "@/components/ui/Toolbar";
import { useTasks } from "@/app/lib/tasksStore";

function useDarkFromHtml() {
  const [dark, setDark] = React.useState(false);
  React.useEffect(() => {
    const read = () => setDark(document.documentElement.classList.contains("dark"));
    read(); window.addEventListener("orbit:themechange", read);
    return () => window.removeEventListener("orbit:themechange", read);
  }, []);
  return dark;
}

export default function Page() {
  const dark = useDarkFromHtml();
  const { all } = useTasks();

  const next3 = [...all]
    .filter(t => t.status !== "done")
    .sort((a,b)=> (a.due ?? "").localeCompare(b.due ?? ""))
    .slice(0,3);

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
      <div className="md:col-span-12">
        <Toolbar onNew={() => (window.location.href = "/tasks?new=1")} />
      </div>

      <section className="space-y-6 md:col-span-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <KPICard title="Tasks" value={all.length.toString()} sub="Total tasks" />
          <KPICard title="Events" value="12" sub="On your calendar" />
          <KPICard title="GitHub" value="23" sub="Open items" />
        </div>

        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-strong">Progress</h3>
            <span className="text-xs text-muted">This week</span>
          </div>
          <div className="mt-6 grid grid-cols-7 gap-3">
            {["M","T","W","T","F","S","S"].map((d, i) => (
              <div key={d} className="flex flex-col items-center gap-2">
                <div className="relative h-24 w-8 overflow-hidden rounded-xl surface-weak">
                  <div className="absolute bottom-0 left-0 right-0 rounded-xl bg-gradient-to-t from-indigo-400 via-indigo-200 to-indigo-100 dark:from-indigo-500 dark:via-indigo-700 dark:to-indigo-900" style={{ height: `${30 + i * 8}%` }} />
                </div>
                <span className="text-xs text-muted">{d}</span>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <aside className="space-y-6 md:col-span-4">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-strong">My Tasks</h3>
            <a href="/tasks" className="rounded-full border px-2 py-1 text-xs surface-soft hover:brightness-110">View all</a>
          </div>
          {next3.length ? (
            <ul className="space-y-2">
              {next3.map(t => (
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

        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-strong">GitHub</h3>
            <button className="rounded-full border px-2 py-1 text-xs surface-soft hover:brightness-110">Open</button>
          </div>
          <div className="rounded-xl p-6 text-center surface-weak">
            <p className="mb-2 font-medium text-muted">No GitHub issues</p>
            <p className="text-xs text-muted mb-4">Connect your repo to see activity.</p>
            <button className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500">Connect GitHub</button>
          </div>
        </Card>
      </aside>
    </div>
  );
}
