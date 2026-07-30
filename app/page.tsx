"use client";

import { useEffect, useState, useCallback, FormEvent } from "react";

type TaskStatus = "todo" | "doing" | "done";

type Task = {
  id: number;
  title: string;
  assignee: string;
  status: TaskStatus;
  created_at: string;
  updated_at: string;
};

const STATUS_ORDER: TaskStatus[] = ["todo", "doing", "done"];

const STATUS_LABEL: Record<TaskStatus, string> = {
  todo: "Belum Mulai",
  doing: "Dikerjakan",
  done: "Selesai",
};

const STATUS_STYLE: Record<TaskStatus, string> = {
  todo: "bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-100",
  doing: "bg-amber-200 text-amber-900 dark:bg-amber-500/30 dark:text-amber-200",
  done: "bg-green-200 text-green-900 dark:bg-green-500/30 dark:text-green-200",
};

const POLL_INTERVAL_MS = 4000;

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDone, setShowDone] = useState(false);
  const [title, setTitle] = useState("");
  const [assignee, setAssignee] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadTasks = useCallback(async () => {
    try {
      const res = await fetch("/api/tasks", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setTasks(data.tasks ?? []);
    } catch {
      // biarkan data lama tetap tampil kalau gagal fetch sesaat
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch-on-mount + polling, setState only happens after the async response
    loadTasks();
    const interval = setInterval(loadTasks, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [loadTasks]);

  async function handleAddTask(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!title.trim() || !assignee.trim()) {
      setError("Nama tugas dan nama penanggung jawab wajib diisi.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, assignee }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Gagal menambah tugas.");
      }
      setTitle("");
      setAssignee("");
      await loadTasks();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menambah tugas.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCycleStatus(task: Task) {
    const currentIndex = STATUS_ORDER.indexOf(task.status);
    const nextStatus = STATUS_ORDER[(currentIndex + 1) % STATUS_ORDER.length];

    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t))
    );

    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error();
    } catch {
      loadTasks();
    }
  }

  const visibleTasks = showDone ? tasks : tasks.filter((t) => t.status !== "done");

  const grouped = visibleTasks.reduce<Record<string, Task[]>>((acc, task) => {
    (acc[task.assignee] ??= []).push(task);
    return acc;
  }, {});

  const assignees = Object.keys(grouped).sort((a, b) => a.localeCompare(b));

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 p-4 sm:p-6">
      <header>
        <h1 className="text-2xl font-bold">Papan Tugas Tim</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Tambah tugas, lalu klik status untuk menandai progresnya.
        </p>
      </header>

      <form
        onSubmit={handleAddTask}
        className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900"
      >
        <div className="flex flex-col gap-1">
          <label htmlFor="title" className="text-sm font-medium">
            Nama tugas
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Kirim laporan mingguan"
            className="rounded-lg border border-slate-300 px-3 py-2 text-base outline-none focus:border-slate-500 dark:border-slate-600 dark:bg-slate-800"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="assignee" className="text-sm font-medium">
            Penanggung jawab
          </label>
          <input
            id="assignee"
            type="text"
            value={assignee}
            onChange={(e) => setAssignee(e.target.value)}
            placeholder="Nama orangnya"
            className="rounded-lg border border-slate-300 px-3 py-2 text-base outline-none focus:border-slate-500 dark:border-slate-600 dark:bg-slate-800"
          />
        </div>
        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-slate-900 px-4 py-2 text-base font-medium text-white active:bg-slate-700 disabled:opacity-50 dark:bg-slate-100 dark:text-slate-900"
        >
          {submitting ? "Menambahkan..." : "Tambah Tugas"}
        </button>
      </form>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={showDone}
          onChange={(e) => setShowDone(e.target.checked)}
          className="h-4 w-4"
        />
        Tampilkan yang sudah selesai
      </label>

      {loading ? (
        <p className="text-sm text-slate-500">Memuat tugas...</p>
      ) : assignees.length === 0 ? (
        <p className="text-sm text-slate-500">
          Belum ada tugas. Tambahkan tugas pertama di atas.
        </p>
      ) : (
        <div className="flex flex-col gap-5">
          {assignees.map((name) => (
            <section key={name}>
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {name}
              </h2>
              <ul className="flex flex-col gap-2">
                {grouped[name].map((task) => (
                  <li
                    key={task.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-700 dark:bg-slate-900"
                  >
                    <span
                      className={
                        task.status === "done"
                          ? "flex-1 text-slate-400 line-through dark:text-slate-500"
                          : "flex-1"
                      }
                    >
                      {task.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCycleStatus(task)}
                      className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium ${STATUS_STYLE[task.status]}`}
                    >
                      {STATUS_LABEL[task.status]}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
