"use client";
import React, { createContext, useContext, useEffect, useMemo, useReducer } from "react";

export type TaskStatus = "todo" | "doing" | "done";
export type TaskPriority = "low" | "med" | "high";

export type Task = {
  id: string;
  title: string;
  notes?: string;
  due?: string;              // YYYY-MM-DD
  status: TaskStatus;
  priority?: TaskPriority;   // NEW
  tags: string[];
  createdAt: number;
  updatedAt: number;
};

type Filter = { query: string; status: "all" | TaskStatus; tag: string };

type State = { tasks: Task[]; filter: Filter };

type Action =
  | { type: "LOAD"; tasks: Task[] }
  | { type: "ADD"; task: Task }
  | { type: "UPDATE"; id: string; patch: Partial<Task> }
  | { type: "REMOVE"; id: string }
  | { type: "REMOVE_MANY"; ids: string[] }
  | { type: "SET_FILTER"; filter: Partial<Filter> };

const LS_KEY = "orbit:tasks";

const seed: Task[] = [
  {
    id: crypto.randomUUID(),
    title: "Groceries",
    status: "doing",
    priority: "low",
    tags: ["personal"],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: crypto.randomUUID(),
    title: "Finish report",
    status: "todo",
    priority: "high",
    tags: ["work"],
    createdAt: Date.now(),
    updatedAt: Date.now(),
    due: new Date().toISOString().slice(0, 10),
  },
];

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "LOAD":
      return { ...state, tasks: action.tasks };
    case "ADD":
      return { ...state, tasks: [action.task, ...state.tasks] };
    case "UPDATE":
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.id ? { ...t, ...action.patch, updatedAt: Date.now() } : t
        ),
      };
    case "REMOVE":
      return { ...state, tasks: state.tasks.filter((t) => t.id !== action.id) };
    case "REMOVE_MANY":
      return { ...state, tasks: state.tasks.filter((t) => !action.ids.includes(t.id)) };
    case "SET_FILTER":
      return { ...state, filter: { ...state.filter, ...action.filter } };
    default:
      return state;
  }
}

const Ctx = createContext<{
  state: State;
  add: (input: {
    title: string;
    due?: string;
    tags?: string[];
    status?: TaskStatus;
    priority?: TaskPriority;
    notes?: string;
  }) => void;
  update: (id: string, patch: Partial<Task>) => void;
  remove: (id: string) => void;
  removeMany: (ids: string[]) => void;
  setFilter: (f: Partial<Filter>) => void;
} | null>(null);

export function TasksProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = React.useReducer(reducer, {
    tasks: [],
    filter: { query: "", status: "all", tag: "" },
  });

  // load
  useEffect(() => {
    const raw = localStorage.getItem(LS_KEY);
    dispatch({ type: "LOAD", tasks: raw ? JSON.parse(raw) : seed });
  }, []);

  // persist
  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(state.tasks));
  }, [state.tasks]);

  const api = useMemo(
    () => ({
      state,
      add: (input: {
        title: string;
        due?: string;
        tags?: string[];
        status?: TaskStatus;
        priority?: TaskPriority;
        notes?: string;
      }) => {
        const now = Date.now();
        const task: Task = {
          id: crypto.randomUUID(),
          title: input.title.trim(),
          notes: input.notes?.trim(),
          due: input.due || undefined,
          tags: input.tags ?? [],
          status: input.status ?? "todo",
          priority: input.priority ?? "med",
          createdAt: now,
          updatedAt: now,
        };
        dispatch({ type: "ADD", task });
      },
      update: (id: string, patch: Partial<Task>) => dispatch({ type: "UPDATE", id, patch }),
      remove: (id: string) => dispatch({ type: "REMOVE", id }),
      removeMany: (ids: string[]) => dispatch({ type: "REMOVE_MANY", ids }),
      setFilter: (f: Partial<Filter>) => dispatch({ type: "SET_FILTER", filter: f }),
    }),
    [state]
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useTasks() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useTasks must be used inside <TasksProvider>");
  const { state, add, update, remove, removeMany, setFilter } = ctx;

  const filtered = useMemo(() => {
    const q = state.filter.query.toLowerCase();
    const score = (p?: TaskPriority) => ({ high: 0, med: 1, low: 2 }[p ?? "med"]);
    return state.tasks
      .filter((t) => state.filter.status === "all" || t.status === state.filter.status)
      .filter((t) => !state.filter.tag || t.tags.includes(state.filter.tag))
      .filter(
        (t) =>
          !q ||
          `${t.title} ${t.notes ?? ""} ${t.tags.join(" ")}`.toLowerCase().includes(q)
      )
      .sort(
        (a, b) =>
          // done en bas
          (a.status === "done" ? 1 : 0) - (b.status === "done" ? 1 : 0) ||
          // priorité
          score(a.priority) - score(b.priority) ||
          // due date
          (a.due ?? "").localeCompare(b.due ?? "")
      );
  }, [state.tasks, state.filter]);

  const tags = useMemo(() => {
    const s = new Set<string>();
    state.tasks.forEach((t) => t.tags.forEach((tg) => s.add(tg)));
    return Array.from(s).sort();
  }, [state.tasks]);

  return {
    tasks: filtered,
    all: state.tasks,
    filter: state.filter,
    tags,
    add,
    update,
    remove,
    removeMany,
    setFilter,
  };
}
