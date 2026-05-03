import type { TaskPriority } from "../types/tasks";

const priorityStyles: Record<TaskPriority, string> = {
  High: "border-rose-400/30 bg-rose-400/15 text-rose-100",
  Medium: "border-amber-400/30 bg-amber-400/15 text-amber-100",
  Low: "border-emerald-400/30 bg-emerald-400/15 text-emerald-100",
};

type PriorityBadgeProps = {
  priority: TaskPriority;
};

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${priorityStyles[priority]}`}>
      {priority}
    </span>
  );
}
