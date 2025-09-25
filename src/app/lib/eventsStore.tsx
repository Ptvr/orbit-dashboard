"use client";
import React, { createContext, useContext, useEffect, useMemo, useReducer } from "react";

export type CalView = "day" | "week";

export type EventItem = {
  id: string;
  title: string;
  start: string; // ISO "2025-09-23T10:00"
  end?: string;  // ISO
  location?: string;
  source?: "manual" | "ics";
  calendar?: string; // nom de calendrier
  createdAt: number;
  updatedAt: number;
};

type State = {
  events: EventItem[];
  view: CalView;
  focusDate: string; // ISO date "YYYY-MM-DD"
  filterQuery: string;
  calendars: string[]; // juste des labels
};

type Action =
  | { type: "LOAD"; events: EventItem[] }
  | { type: "ADD"; event: EventItem }
  | { type: "UPDATE"; id: string; patch: Partial<EventItem> }
  | { type: "REMOVE"; id: string }
  | { type: "SET_VIEW"; view: CalView }
  | { type: "SET_FOCUS"; date: string }
  | { type: "SET_QUERY"; q: string }
  | { type: "SET_CALENDARS"; list: string[] };

const LS_KEY = "orbit:events";

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "LOAD":
      return { ...state, events: action.events };
    case "ADD":
      return { ...state, events: [action.event, ...state.events] };
    case "UPDATE":
      return {
        ...state,
        events: state.events.map((e) => (e.id === action.id ? { ...e, ...action.patch, updatedAt: Date.now() } : e)),
      };
    case "REMOVE":
      return { ...state, events: state.events.filter((e) => e.id !== action.id) };
    case "SET_VIEW":
      return { ...state, view: action.view };
    case "SET_FOCUS":
      return { ...state, focusDate: action.date };
    case "SET_QUERY":
      return { ...state, filterQuery: action.q };
    case "SET_CALENDARS":
      return { ...state, calendars: action.list };
    default:
      return state;
  }
}

const Ctx = createContext<{
  state: State;
  add: (input: Omit<EventItem, "id" | "createdAt" | "updatedAt">) => void;
  update: (id: string, patch: Partial<EventItem>) => void;
  remove: (id: string) => void;
  setView: (v: CalView) => void;
  setFocus: (isoDate: string) => void;
  setQuery: (q: string) => void;
  setCalendars: (list: string[]) => void;
  filtered: EventItem[];
} | null>(null);

export function EventsProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = React.useReducer(reducer, {
    events: [],
    view: "week",
    focusDate: new Date().toISOString().slice(0, 10),
    filterQuery: "",
    calendars: ["Personal"],
  });

  useEffect(() => {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) dispatch({ type: "LOAD", events: JSON.parse(raw) });
  }, []);
  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(state.events));
  }, [state.events]);

  const filtered = useMemo(() => {
    const q = state.filterQuery.toLowerCase();
    return state.events
      .filter((e) => !q || `${e.title} ${e.location ?? ""} ${e.calendar ?? ""}`.toLowerCase().includes(q))
      .sort((a, b) => a.start.localeCompare(b.start));
  }, [state.events, state.filterQuery]);

  const api = useMemo(
    () => ({
      state,
      filtered,
      add: (input: Omit<EventItem, "id" | "createdAt" | "updatedAt">) =>
        dispatch({
          type: "ADD",
          event: { id: crypto.randomUUID(), createdAt: Date.now(), updatedAt: Date.now(), ...input },
        }),
      update: (id: string, patch: Partial<EventItem>) => dispatch({ type: "UPDATE", id, patch }),
      remove: (id: string) => dispatch({ type: "REMOVE", id }),
      setView: (v: CalView) => dispatch({ type: "SET_VIEW", view: v }),
      setFocus: (d: string) => dispatch({ type: "SET_FOCUS", date: d }),
      setQuery: (q: string) => dispatch({ type: "SET_QUERY", q }),
      setCalendars: (list: string[]) => dispatch({ type: "SET_CALENDARS", list }),
    }),
    [state]
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useEvents() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useEvents must be used inside <EventsProvider>");
  return ctx;
}
