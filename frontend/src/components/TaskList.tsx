import { PriorityBadge } from "./PriorityBadge";
import { StatCard } from "./StatCard";
import type { Task, TaskPriority } from "../types/tasks";

type TaskListProps = {
  tasks: Task[];
  error: string;
  isLoading: boolean;
  onOpenCreateTask: () => void;
  onEditTask: (task: Task) => void;
};

const priorityRank: Record<TaskPriority, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
};

const statusStyles: Record<Task["status"], string> = {
  Completed: "bg-emerald-400/15 text-emerald-100 border-emerald-400/30",
  "In Progress": "bg-sky-400/15 text-sky-100 border-sky-400/30",
  Pending: "bg-slate-400/15 text-slate-100 border-slate-400/30",
};

export function TaskList({ tasks, error, isLoading, onOpenCreateTask, onEditTask }: TaskListProps) {
  const sortedTasks = [...tasks].sort((first, second) => {
    const priorityDiff = priorityRank[first.priority] - priorityRank[second.priority];

    if (priorityDiff !== 0) {
      return priorityDiff;
    }

    return new Date(first.deadlineValue).getTime() - new Date(second.deadlineValue).getTime();
  });

  return (
    <section className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          label="Upcoming deadlines"
          value={tasks.filter((task) => task.status !== "Completed").length}
          helper="Tasks still active in your current semester schedule"
        />
        <StatCard
          label="This week's focus"
          value={tasks.filter((task) => task.priority === "High").length}
          helper="High-priority items to handle first"
        />
        <StatCard
          label="Completed tasks"
          value={tasks.filter((task) => task.status === "Completed").length}
          helper="Finished work you can mark as done"
        />
      </div>

      <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-xl shadow-slate-950/30 backdrop-blur sm:p-6">
        <div className="flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">Task List</h2>
            <p className="mt-1 text-sm text-slate-300">
              Tasks are sorted by priority first, then by the nearest deadline.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenCreateTask}
            className="inline-flex items-center justify-center rounded-full bg-cyan-300 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200"
          >
            + Add Task
          </button>
        </div>

        {isLoading ? (
          <div className="mt-5 rounded-3xl border border-white/10 bg-slate-900/70 p-6 text-sm text-slate-300">
            Loading tasks from the backend...
          </div>
        ) : null}

        {!isLoading && error ? (
          <div className="mt-5 rounded-3xl border border-rose-400/20 bg-rose-400/10 p-6 text-sm text-rose-100">
            {error}
          </div>
        ) : null}

        {!isLoading && !error && sortedTasks.length === 0 ? (
          <div className="mt-5 rounded-3xl border border-white/10 bg-slate-900/70 p-6 text-sm text-slate-300">
            No tasks found yet. Use the Add Task button to create your first task.
          </div>
        ) : null}

        {!isLoading && !error ? (
          <div className="mt-5 grid gap-4">
            {sortedTasks.map((task) => (
              <article
                key={task.id}
                className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 transition hover:-translate-y-0.5 hover:border-cyan-300/30"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-lg font-semibold text-white">{task.title}</h3>
                      <PriorityBadge priority={task.priority} />
                    </div>

                    <p className="text-sm leading-6 text-slate-300">
                      {task.description || "No description provided for this task yet."}
                    </p>

                    <div className="flex flex-wrap gap-3 text-xs text-slate-400">
                      <span>Difficulty: {task.difficulty}/5</span>
                      <span>Duration: {task.duration} hours</span>
                      <span>Assignee: {task.assignedUserName ?? "Unassigned"}</span>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => onEditTask(task)}
                        className="rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-white/10"
                      >
                        Edit Task
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-3 text-sm text-slate-200 sm:grid-cols-2 lg:min-w-[320px] lg:grid-cols-2">
                    <div>
                      <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Deadline</p>
                      <p className="mt-1 font-medium text-white">{task.deadline}</p>
                    </div>

                    <div>
                      <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Status</p>
                      <span
                        className={`mt-1 inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${statusStyles[task.status]}`}
                      >
                        {task.status}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
