import { useEffect, useState, type FormEvent } from "react";
import type { BackendTaskStatus, CreateTaskPayload, Task } from "../types/tasks";

type TaskFormModalProps = {
  isOpen: boolean;
  isSubmitting: boolean;
  mode: "create" | "edit";
  initialTask?: Task | null;
  onClose: () => void;
  onSubmit: (payload: CreateTaskPayload) => Promise<void>;
};

const initialFormState: CreateTaskPayload = {
  title: "",
  description: "",
  deadline: "",
  difficulty: 3,
  duration: 2,
  status: "pending",
};

function toLocalDateTimeValue(dateString: string) {
  const date = new Date(dateString);
  const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return offsetDate.toISOString().slice(0, 16);
}

function mapTaskStatusToBackend(status: Task["status"]): BackendTaskStatus {
  if (status === "Completed") {
    return "done";
  }

  if (status === "In Progress") {
    return "in_progress";
  }

  return "pending";
}

export function TaskFormModal({
  isOpen,
  isSubmitting,
  mode,
  initialTask,
  onClose,
  onSubmit,
}: TaskFormModalProps) {
  const [formData, setFormData] = useState<CreateTaskPayload>(initialFormState);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (mode === "edit" && initialTask) {
      setFormData({
        title: initialTask.title,
        description: initialTask.description ?? "",
        deadline: toLocalDateTimeValue(initialTask.deadlineValue),
        difficulty: initialTask.difficulty,
        duration: initialTask.duration,
        status: mapTaskStatusToBackend(initialTask.status),
      });
      return;
    }

    setFormData(initialFormState);
  }, [initialTask, isOpen, mode]);

  if (!isOpen) {
    return null;
  }

  function handleTextChange(field: "title" | "description" | "deadline", value: string) {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function handleNumberChange(field: "difficulty" | "duration", value: number) {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function handleStatusChange(status: BackendTaskStatus) {
    setFormData((current) => ({
      ...current,
      status,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!formData.deadline) {
      setError("Please choose a deadline.");
      return;
    }

    try {
      await onSubmit({
        ...formData,
        deadline: new Date(formData.deadline).toISOString(),
      });
      setFormData(initialFormState);
      onClose();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Failed to create task");
    }
  }

  function handleClose() {
    setError("");
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 px-4 py-6 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-[2rem] border border-white/10 bg-slate-900 p-6 shadow-2xl shadow-slate-950/50 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white">{mode === "create" ? "Create Task" : "Edit Task"}</h2>
            <p className="mt-1 text-sm text-slate-300">
              {mode === "create"
                ? "This form sends data directly to the Express backend."
                : "Update the task details and save the changes back to the backend."}
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="rounded-full border border-white/15 px-3 py-1.5 text-sm font-medium text-slate-200 hover:bg-white/10"
          >
            Close
          </button>
        </div>

        <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
          <label className="sm:col-span-2">
            <span className="mb-2 block text-sm font-medium text-slate-200">Title</span>
            <input
              required
              type="text"
              value={formData.title}
              onChange={(event) => handleTextChange("title", event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white placeholder:text-slate-500"
              placeholder="Finish database report"
            />
          </label>

          <label className="sm:col-span-2">
            <span className="mb-2 block text-sm font-medium text-slate-200">Description</span>
            <textarea
              rows={4}
              value={formData.description}
              onChange={(event) => handleTextChange("description", event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white placeholder:text-slate-500"
              placeholder="Add short details for the task"
            />
          </label>

          <label>
            <span className="mb-2 block text-sm font-medium text-slate-200">Deadline</span>
            <input
              required
              type="datetime-local"
              value={formData.deadline}
              onChange={(event) => handleTextChange("deadline", event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white"
            />
          </label>

          <label>
            <span className="mb-2 block text-sm font-medium text-slate-200">Status</span>
            <select
              value={formData.status}
              onChange={(event) => handleStatusChange(event.target.value as BackendTaskStatus)}
              className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white"
            >
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </label>

          <label>
            <span className="mb-2 block text-sm font-medium text-slate-200">Difficulty</span>
            <input
              required
              min="1"
              max="5"
              type="number"
              value={formData.difficulty}
              onChange={(event) => handleNumberChange("difficulty", Number(event.target.value))}
              className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white"
            />
          </label>

          <label>
            <span className="mb-2 block text-sm font-medium text-slate-200">Duration (hours)</span>
            <input
              required
              min="1"
              type="number"
              value={formData.duration}
              onChange={(event) => handleNumberChange("duration", Number(event.target.value))}
              className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white"
            />
          </label>

          {error ? (
            <div className="sm:col-span-2 rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
              {error}
            </div>
          ) : null}

          <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-slate-200 hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-full bg-cyan-300 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? "Saving..." : mode === "create" ? "Save Task" : "Update Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
