import Card from "./Card";

export default function KPICard({ title, value, sub }: { title: string; value: string; sub: string }) {
  return (
    <Card compact>
      <span className="text-sm text-slate-600 dark:text-slate-400">{title}</span>
      <span className="mt-1 text-3xl font-bold text-slate-800 dark:text-white">{value}</span>
      <span className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sub}</span>
    </Card>
  );
}
