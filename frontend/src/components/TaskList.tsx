import { useState } from "react";
import { PriorityBadge } from "./PriorityBadge";
import type { Task, TaskPriority } from "../types/tasks";

type TaskListProps = {
  tasks: Task[];
  error: string;
  isLoading: boolean;
  onOpenCreateTask: () => void;
  onEditTask: (task: Task) => void;
  onViewTask: (task: Task) => void;
  currentMemberId?: number;
};

const priorityRank: Record<TaskPriority, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
};

const statusClasses: Record<Task["status"], string> = {
  Completed: "status-done",
  "In Progress": "status-in_progress",
  Pending: "status-pending",
};

export function TaskList({ tasks, error, isLoading, onOpenCreateTask, onEditTask, onViewTask, currentMemberId }: TaskListProps) {
  const [filter, setFilter] = useState<"all" | "individual" | "group">("individual");

  // Only show tasks assigned to ME in this view
  // Strictly only show tasks assigned to ME in this view
  const myTasks = currentMemberId 
    ? tasks.filter((task) => task.assignedUserId === currentMemberId)
    : [];

  const filteredTasks = myTasks.filter((task) => {
    if (filter === "individual") return !task.groupId;
    if (filter === "group") return !!task.groupId;
    return true;
  });

  const sortedTasks = [...filteredTasks].sort((first, second) => {
    const priorityDiff = priorityRank[first.priority] - priorityRank[second.priority];
    if (priorityDiff !== 0) return priorityDiff;
    return new Date(first.deadlineValue).getTime() - new Date(second.deadlineValue).getTime();
  });

  return (
    <section className="space-y-6">
      <div className="card">
        <div className="flex flex-col gap-4 border-b border-accent/20 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold font-display text-text">Daftar Tugas</h2>
            <p className="mt-1 text-sm text-text-light">
              Tugas diurutkan berdasarkan prioritas dan tenggat waktu.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex bg-accent/20 p-1 rounded-xl">
              {(["individual", "group", "all"] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setFilter(type)}
                  className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all ${
                    filter === type ? "bg-white text-primary shadow-sm" : "text-text-light hover:text-text"
                  }`}
                >
                  {type === "individual" ? "Individu" : type === "group" ? "Kelompok" : "Semua"}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onOpenCreateTask}
              className="btn-primary py-2"
            >
              + Tugas
            </button>
          </div>
        </div>

        {isLoading && <div className="mt-5 p-6 text-sm text-text-light">Memuat tugas dari database...</div>}
        {!isLoading && error && <div className="mt-5 p-6 rounded-xl bg-red-50 text-sm text-red-600 border border-red-100">{error}</div>}
        {!isLoading && !error && sortedTasks.length === 0 && (
          <div className="mt-5 p-12 text-center border-2 border-dashed border-accent/30 rounded-xl">
            <p className="text-text-light">
              {filter === "individual" ? "Tidak ada tugas individu." : filter === "group" ? "Tidak ada tugas kelompok." : "Belum ada tugas."}
            </p>
          </div>
        )}

        {!isLoading && !error && (
          <div className="mt-5 grid gap-4">
            {sortedTasks.map((task) => (
              <article
                key={task.id}
                onClick={() => onViewTask(task)}
                className="task-card border border-accent/10 cursor-pointer hover:shadow-medium transition-all"
              >
                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-3 flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-lg font-bold text-text font-display">{task.title}</h3>
                        <PriorityBadge priority={task.priority} />
                        {sortedTasks[0].id === task.id && task.status !== "Completed" && (
                          <span className="inline-flex items-center rounded-full bg-orange-500 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white shadow-[0_0_10px_rgba(249,115,22,0.4)] animate-pulse">
                            Fokus Utama
                          </span>
                        )}
                        {task.groupName && (
                          <span className="inline-flex items-center rounded-full bg-secondary/10 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-secondary border border-secondary/20">
                            Kelompok: {task.groupName}
                          </span>
                        )}
                      </div>

                    <p className="text-sm leading-relaxed text-text-light line-clamp-2 max-w-2xl">
                      {task.description || "Tidak ada deskripsi."}
                    </p>

                    <div className="flex flex-wrap gap-4 text-[10px] font-bold uppercase tracking-wider text-text-light/60">
                      <span className="flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        Kesulitan: {task.difficulty}/5
                      </span>
                      <span className="flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Durasi: {task.duration} jam
                      </span>
                      <span className="flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        PIC: {task.assignedUserName ?? "Belum ada"}
                      </span>
                    </div>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2 lg:min-w-[300px] border-l border-accent/10 pl-6">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-text-light/50">Tenggat Waktu</p>
                      <p className="mt-1 text-sm font-semibold text-text">{task.deadline}</p>
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-text-light/50">Status</p>
                      <span className={`mt-1 inline-block ${statusClasses[task.status]}`}>
                        {task.status}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
