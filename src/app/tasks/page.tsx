"use client";

import React, { useEffect, useState } from "react";
import Card from "@/components/ui/Card";
import { useTasks, Task, TaskStatus, TaskPriority } from "@/app/lib/tasksStore";
import { DndContext, DragEndEvent, useDraggable, useDroppable } from "@dnd-kit/core";
import {
  Plus, Tag as TagIcon, Trash2, Check, Pencil, Save, X, GripVertical, AlertTriangle,
} from "lucide-react";

/* ---------- UI helpers ---------- */

function DueBadge({ iso }: { iso?: string }) {
  if (!iso) return null;
  const today = new Date().toISOString().slice(0, 10);
  const delta = (new Date(iso).getTime() - new Date(today).getTime()) / 86400000;
  const cls =
    delta < 0 ? "badge-danger" : delta === 0 ? "badge-warning" : delta <= 3 ? "badge-info" : "badge-neutral";
  return <span className={`rounded-full border px-2 py-0.5 text-[11px] ${cls}`}>{iso}</span>;
}

function PriorityDot({ p }: { p?: TaskPriority }) {
  const c = p === "high" ? "bg-rose-500" : p === "med" ? "bg-amber-400" : "bg-emerald-500";
  return <span className={`inline-block h-2.5 w-2.5 rounded-full ${c}`} aria-label={`priority ${p}`} />;
}

/* ---------- Page ---------- */

export default function TasksPage() {
  const { tasks, tags, filter, setFilter, add, update, remove, removeMany, all } = useTasks();

  // open /tasks?new=1
  const [openNew, setOpenNew] = useState(false);
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get("new") === "1") setOpenNew(true);
  }, []);

  // bulk selection
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const toggleSel = (id: string) =>
    setSelected((s) => (s.has(id) ? new Set([...s].filter((x) => x !== id)) : new Set(s).add(id)));
  const selectClear = () => setSelected(new Set());

  // progression
  const total = all.length;
  const done = all.filter((t) => t.status === "done").length;

  const onDragEnd = (e: DragEndEvent) => {
    const id = e.active?.id as string | undefined;
    const to = e.over?.id as TaskStatus | undefined;
    if (id && to) update(id, { status: to });
  };

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
      <div className="md:col-span-12 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-strong">My Tasks</h2>
        <NewTask open={openNew} onOpenChange={setOpenNew} onCreate={(t) => add(t)} />
      </div>

      {/* Filtres + progression */}
      <div className="md:col-span-12">
        <Card>
          <div className="flex flex-wrap items-center gap-3">
            <input
              value={filter.query}
              onChange={(e) => setFilter({ query: e.target.value })}
              placeholder="Search…"
              className="w-full sm:w-72 rounded-xl border px-3 py-2 text-sm surface-soft"
            />
            <select
              value={filter.status}
              onChange={(e) => setFilter({ status: e.target.value as any })}
              className="rounded-xl border px-3 py-2 text-sm surface-soft"
            >
              <option value="all">All</option>
              <option value="todo">To-do</option>
              <option value="doing">In progress</option>
              <option value="done">Done</option>
            </select>
            <select
              value={filter.tag}
              onChange={(e) => setFilter({ tag: e.target.value })}
              className="rounded-xl border px-3 py-2 text-sm surface-soft"
            >
              <option value="">All tags</option>
              {tags.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <div className="ml-auto flex items-center gap-2 text-sm text-muted">
              <span>
                {done}/{total} completed
              </span>
              <div className="h-1 w-24 rounded bg-white/20">
                <div className="h-1 rounded bg-indigo-500" style={{ width: `${(done / Math.max(1, total)) * 100}%` }} />
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Kanban */}
      <DndContext onDragEnd={onDragEnd}>
        <KanbanColumn
          id="todo"
          title="To-do"
          items={tasks.filter((t) => t.status === "todo")}
          add={(v) => add({ ...v, status: "todo" })}
          update={update}
          remove={remove}
          selected={selected}
          toggleSel={toggleSel}
        />
        <KanbanColumn
          id="doing"
          title="In progress"
          items={tasks.filter((t) => t.status === "doing")}
          add={(v) => add({ ...v, status: "doing" })}
          update={update}
          remove={remove}
          selected={selected}
          toggleSel={toggleSel}
        />
        <KanbanColumn
          id="done"
          title="Done"
          items={tasks.filter((t) => t.status === "done")}
          add={(v) => add({ ...v, status: "done" })}
          update={update}
          remove={remove}
          selected={selected}
          toggleSel={toggleSel}
        />
      </DndContext>

      {/* Bulk bar */}
      {selected.size > 0 && (
        <div className="fixed left-1/2 bottom-6 z-50 -translate-x-1/2 rounded-2xl border px-3 py-2 surface shadow"
             role="region" aria-label="Bulk actions">
          <span className="mr-3 text-sm text-strong">{selected.size} selected</span>
          <button
            className="rounded-full border px-2 py-1 text-xs surface-soft mr-2"
            onClick={() => {
              selected.forEach((id) => update(id, { status: "done" }));
              selectClear();
            }}
          >
            Mark done
          </button>
          <button
            className="rounded-full border px-2 py-1 text-xs surface-soft"
            onClick={() => {
              removeMany(Array.from(selected));
              selectClear();
            }}
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------- Kanban Column ---------- */

function KanbanColumn({
  id,
  title,
  items,
  add,
  update,
  remove,
  selected,
  toggleSel,
}: {
  id: TaskStatus;
  title: string;
  items: Task[];
  add: (input: { title: string; due?: string; tags?: string[]; priority?: TaskPriority }) => void;
  update: (id: string, patch: Partial<Task>) => void;
  remove: (id: string) => void;
  selected: Set<string>;
  toggleSel: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });

  // Quick-add par colonne
  const [quick, setQuick] = useState(false);
  const [qTitle, setQTitle] = useState("");
  const [qPrio, setQPrio] = useState<TaskPriority>("med");

  const createQuick = () => {
    if (!qTitle.trim()) return;
    add({ title: qTitle.trim(), priority: qPrio });
    setQTitle(""); setQPrio("med"); setQuick(false);
  };

  return (
    <section
      ref={setNodeRef}
      className={`md:col-span-4 space-y-2 rounded-xl p-1 transition ${isOver ? "ring-2 ring-indigo-300" : ""}`}
      aria-label={`${title} column`}
      role="list"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-strong font-semibold">{title}</h3>
        {quick ? (
          <div className="flex gap-1">
            <input
              value={qTitle}
              onChange={(e) => setQTitle(e.target.value)}
              placeholder="Task title"
              className="rounded border px-2 py-1 text-sm surface-soft"
              autoFocus
              onKeyDown={(e) => e.key === "Enter" && createQuick()}
            />
            <select
              value={qPrio}
              onChange={(e) => setQPrio(e.target.value as TaskPriority)}
              className="rounded border px-2 py-1 text-sm surface-soft"
              aria-label="Priority"
            >
              <option value="high">High</option>
              <option value="med">Medium</option>
              <option value="low">Low</option>
            </select>
            <button className="rounded bg-indigo-600 text-white px-2 text-xs" onClick={createQuick}>
              Add
            </button>
            <button className="rounded border px-2 text-xs surface-soft" onClick={() => setQuick(false)}>
              Cancel
            </button>
          </div>
        ) : (
          <button className="rounded-full border px-2 py-1 text-xs surface-soft" onClick={() => setQuick(true)}>
            + Quick
          </button>
        )}
      </div>

      <div className="space-y-2">
        {items.map((t) => (
          <Draggable key={t.id} id={t.id}>
            <TaskCard
              task={t}
              update={update}
              remove={remove}
              checked={selected.has(t.id)}
              onCheck={() => toggleSel(t.id)}
            />
          </Draggable>
        ))}
        {items.length === 0 && <Card className="text-center text-muted">No task here.</Card>}
      </div>
    </section>
  );
}

/* ---------- Draggable wrapper (avec handle) ---------- */
function Draggable({ id, children }: { id: string; children: React.ReactNode }) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id });
  const style = transform ? { transform: `translate3d(${transform.x}px,${transform.y}px,0)` } : undefined;

  // On ne met les listeners que sur le handle (GripVertical)
  return (
    <div ref={setNodeRef} style={style} role="listitem" aria-roledescription="Draggable task">
      {React.cloneElement(children as any, { dragHandle: { attributes, listeners } })}
    </div>
  );
}

/* ---------- Task card ---------- */
function TaskCard({
  task,
  update,
  remove,
  dragHandle,
  checked,
  onCheck,
}: {
  task: Task;
  update: (id: string, patch: Partial<Task>) => void;
  remove: (id: string) => void;
  dragHandle?: any;
  checked: boolean;
  onCheck: () => void;
}) {
  const [edit, setEdit] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [due, setDue] = useState(task.due ?? "");
  const [tagsStr, setTagsStr] = useState(task.tags.join(", "));
  const [prio, setPrio] = useState<TaskPriority>(task.priority ?? "med");

  const save = () => {
    update(task.id, {
      title: title.trim(),
      due: due || undefined,
      tags: tagsStr.split(",").map((s) => s.trim()).filter(Boolean),
      priority: prio,
    });
    setEdit(false);
  };

  return (
    <Card className="p-3 surface-weak">
      <div className="flex items-start gap-3">
        {/* checkbox multi-sélection */}
        <input
          type="checkbox"
          aria-label="Select task"
          checked={checked}
          onChange={onCheck}
          className="mt-1 h-4 w-4 accent-indigo-600"
        />

        {/* handle drag */}
        <div
          className="mt-0.5 cursor-grab active:cursor-grabbing rounded border surface-soft p-1"
          title="Drag to move"
          {...(dragHandle?.listeners ?? {})}
          {...(dragHandle?.attributes ?? {})}
        >
          <GripVertical size={14} />
        </div>

        {/* toggle done */}
        <button
          onClick={() =>
            update(task.id, { status: task.status === "done" ? "todo" : "done" })
          }
          className={`mt-0.5 grid h-5 w-5 place-items-center rounded border ${
            task.status === "done"
              ? "bg-emerald-500 text-white border-emerald-500"
              : "surface-soft"
          }`}
          title={task.status === "done" ? "Mark to-do" : "Mark done"}
          aria-label="Toggle status"
        >
          {task.status === "done" ? <Check size={14} /> : null}
        </button>

        {/* content */}
        <div className="flex-1">
          {edit ? (
            <div className="space-y-2">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded border px-2 py-1 text-sm surface-soft"
              />
              <div className="flex flex-wrap gap-2">
                <input
                  type="date"
                  value={due}
                  onChange={(e) => setDue(e.target.value)}
                  className="rounded border px-2 py-1 text-sm surface-soft"
                />
                <div className="relative flex-1 min-w-[180px]">
                  <TagIcon
                    size={14}
                    className="absolute left-2 top-1/2 -translate-y-1/2 text-muted"
                  />
                  <input
                    value={tagsStr}
                    onChange={(e) => setTagsStr(e.target.value)}
                    placeholder="tags, comma,separated"
                    className="w-full rounded border pl-7 px-2 py-1 text-sm surface-soft"
                  />
                </div>
                <select
                  value={prio}
                  onChange={(e) => setPrio(e.target.value as TaskPriority)}
                  className="rounded border px-2 py-1 text-sm surface-soft"
                  aria-label="Priority"
                >
                  <option value="high">High</option>
                  <option value="med">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>
          ) : (
            <>
              <div
                className={`font-medium ${
                  task.status === "done" ? "line-through text-muted" : "text-strong"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <PriorityDot p={task.priority} />
                  {task.title}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                <DueBadge iso={task.due} />
                {task.tags.map((tg) => (
                  <span key={tg} className="rounded-full border px-2 py-0.5 surface-soft">
                    {tg}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>

        {/* actions */}
        <div className="flex items-center gap-1">
          {edit ? (
            <>
              <button
                className="rounded border p-1 surface-soft"
                onClick={save}
                title="Save"
              >
                <Save size={14} />
              </button>
              <button
                className="rounded border p-1 surface-soft"
                onClick={() => setEdit(false)}
                title="Cancel"
              >
                <X size={14} />
              </button>
            </>
          ) : (
            <>
              {task.status !== "done" && (
                <button
                  className="rounded border p-1 surface-soft"
                  onClick={() => setEdit(true)}
                  title="Edit"
                >
                  <Pencil size={14} />
                </button>
              )}
              <button
                className="rounded border p-1 surface-soft"
                onClick={() => remove(task.id)}
                title="Delete"
              >
                <Trash2 size={14} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* warning overdue */}
      {!edit && task.due && new Date(task.due) < new Date() && task.status !== "done" && (
        <div className="mt-2 flex items-center gap-2 text-[12px] text-rose-400">
          <AlertTriangle size={14} /> Overdue
        </div>
      )}
    </Card>
  );
}

/* ---------- New Task (inline) ---------- */
function NewTask({
  open,
  onOpenChange,
  onCreate,
}: {
  open?: boolean;
  onOpenChange?: (v: boolean) => void;
  onCreate: (t: {
    title: string;
    due?: string;
    tags?: string[];
    priority?: TaskPriority;
  }) => void;
}) {
  const [isOpen, setIsOpen] = useState(!!open);
  useEffect(() => setIsOpen(!!open), [open]);

  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [tags, setTags] = useState("");
  const [prio, setPrio] = useState<TaskPriority>("med");

  const submit = () => {
    if (!title.trim()) return;
    onCreate({
      title: title.trim(),
      due: due || undefined,
      tags: tags.split(",").map((s) => s.trim()).filter(Boolean),
      priority: prio,
    });
    setTitle("");
    setDue("");
    setTags("");
    setPrio("med");
    setIsOpen(false);
    onOpenChange?.(false);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => {
          setIsOpen(true);
          onOpenChange?.(true);
        }}
        className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-md hover:bg-indigo-500 active:scale-95 flex items-center gap-2"
      >
        <Plus size={16} /> New
      </button>
    );
  }

  return (
    <Card>
      <div className="grid gap-2 sm:grid-cols-3">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Task title"
          className="rounded border px-3 py-2 text-sm surface-soft sm:col-span-2"
          autoFocus
        />
        <input
          type="date"
          value={due}
          onChange={(e) => setDue(e.target.value)}
          className="rounded border px-3 py-2 text-sm surface-soft"
        />
        <input
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="tag1, tag2"
          className="rounded border px-3 py-2 text-sm surface-soft sm:col-span-2"
        />
        <select
          value={prio}
          onChange={(e) => setPrio(e.target.value as TaskPriority)}
          className="rounded border px-3 py-2 text-sm surface-soft"
          aria-label="Priority"
        >
          <option value="high">High</option>
          <option value="med">Medium</option>
          <option value="low">Low</option>
        </select>
        <div className="flex gap-2">
          <button
            onClick={submit}
            className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
          >
            Add
          </button>
          <button
            onClick={() => {
              setIsOpen(false);
              onOpenChange?.(false);
            }}
            className="rounded-full border px-4 py-2 text-sm surface-soft"
          >
            Cancel
          </button>
        </div>
      </div>
    </Card>
  );
}
