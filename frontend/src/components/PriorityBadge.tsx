import type { TaskPriority } from "../types/tasks";

const priorityClasses: Record<TaskPriority, string> = {
  High: "priority-high",
  Medium: "priority-medium",
  Low: "priority-low",
};

type PriorityBadgeProps = {
  priority: TaskPriority;
};

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  return (
    <span className={`inline-block ${priorityClasses[priority]}`}>
      {priority}
    </span>
  );
}
