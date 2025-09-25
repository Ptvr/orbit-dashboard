"use client";
export default function Error({ error, reset }: any) {
  return (
    <div className="p-6">
      <h2 className="text-lg font-semibold">Something went wrong</h2>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{String(error?.message || "")}</p>
      <button onClick={reset} className="mt-4 rounded-full border px-3 py-1.5 text-sm hover:bg-white dark:hover:bg-white/10">
        Try again
      </button>
    </div>
  );
}
