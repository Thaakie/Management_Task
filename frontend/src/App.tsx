import { useEffect, useState } from "react";
import { Dashboard } from "./components/Dashboard";
import { TaskFormModal } from "./components/TaskFormModal";
import { TaskList } from "./components/TaskList";
import { createTask, fetchTasks } from "./services/tasksApi";
import type { CreateTaskPayload, Task } from "./types/tasks";

type Page = "tasks" | "dashboard";

const pageCopy: Record<Page, { eyebrow: string; title: string; description: string }> = {
  tasks: {
    eyebrow: "Academic Task Manager",
    title: "Stay on top of every deadline",
    description:
      "A simple task list for tracking assignments, quizzes, and group work in one clean view.",
  },
  dashboard: {
    eyebrow: "Progress Dashboard",
    title: "See how your week is moving",
    description:
      "Use charts to quickly understand completed work, task status, and weekly productivity trends.",
  },
};

function App() {
  const [activePage, setActivePage] = useState<Page>("tasks");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [error, setError] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const copy = pageCopy[activePage];

  async function loadTasks() {
    try {
      setError("");
      const nextTasks = await fetchTasks();
      setTasks(nextTasks);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? `${loadError.message}. Make sure the backend server and database are running.`
          : "Could not load tasks from the backend.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadTasks();
  }, []);

  async function handleCreateTask(payload: CreateTaskPayload) {
    setIsSubmitting(true);

    try {
      await createTask(payload);
      const refreshedTasks = await fetchTasks();
      setTasks(refreshedTasks);
      setError("");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <header className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/5 shadow-2xl shadow-cyan-950/30 backdrop-blur">
          <div className="grid gap-8 px-6 py-8 sm:px-8 lg:grid-cols-[1.35fr_0.85fr] lg:px-10">
            <div className="space-y-5">
              <span className="inline-flex items-center rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200">
                {copy.eyebrow}
              </span>

              <div className="space-y-3">
                <h1 className="max-w-2xl text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                  {copy.title}
                </h1>
                <p className="max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
                  {copy.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                {(["tasks", "dashboard"] as Page[]).map((page) => {
                  const isActive = activePage === page;

                  return (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setActivePage(page)}
                      className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                        isActive
                          ? "bg-white text-slate-950 shadow-lg shadow-cyan-400/20"
                          : "border border-white/15 bg-white/5 text-slate-200 hover:border-cyan-300/40 hover:bg-white/10"
                      }`}
                    >
                      {page === "tasks" ? "Task List" : "Dashboard"}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
              <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5">
                <p className="text-sm text-slate-400">Total tasks</p>
                <p className="mt-3 text-3xl font-bold text-white">{tasks.length}</p>
                <p className="mt-2 text-sm text-slate-300">Assignments, quizzes, presentations, and team tasks</p>
              </div>

              <div className="rounded-3xl border border-emerald-400/20 bg-emerald-400/10 p-5">
                <p className="text-sm text-emerald-100">Completed</p>
                <p className="mt-3 text-3xl font-bold text-white">
                  {tasks.filter((task) => task.status === "Completed").length}
                </p>
                <p className="mt-2 text-sm text-emerald-50/80">Great momentum this week</p>
              </div>

              <div className="rounded-3xl border border-amber-400/20 bg-amber-400/10 p-5">
                <p className="text-sm text-amber-100">High priority</p>
                <p className="mt-3 text-3xl font-bold text-white">
                  {tasks.filter((task) => task.priority === "High").length}
                </p>
                <p className="mt-2 text-sm text-amber-50/80">Needs attention first</p>
              </div>
            </div>
          </div>
        </header>

        <main className="mt-8 flex-1">
          {activePage === "tasks" ? (
            <TaskList
              tasks={tasks}
              error={error}
              isLoading={isLoading}
              onOpenCreateTask={() => setIsCreateModalOpen(true)}
            />
          ) : (
            <Dashboard tasks={tasks} error={error} isLoading={isLoading} />
          )}
        </main>
      </div>

      <TaskFormModal
        isOpen={isCreateModalOpen}
        isSubmitting={isSubmitting}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateTask}
      />
    </div>
  );
}

export default App;
