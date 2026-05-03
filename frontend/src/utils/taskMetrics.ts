import type { Task } from "../types/tasks";

export function buildCompletedVsPendingData(tasks: Task[]) {
  const completed = tasks.filter((task) => task.status === "Completed").length;
  const pending = tasks.length - completed;

  return {
    labels: ["Completed", "Pending"],
    datasets: [
      {
        data: [completed, pending],
        backgroundColor: ["#34d399", "#38bdf8"],
        borderColor: ["#10b981", "#0ea5e9"],
        borderWidth: 1,
      },
    ],
  };
}

export function buildStatusData(tasks: Task[]) {
  const labels = ["Pending", "In Progress", "Completed"];
  const counts = labels.map((status) => tasks.filter((task) => task.status === status).length);

  return {
    labels,
    datasets: [
      {
        label: "Tasks",
        data: counts,
        backgroundColor: ["#f59e0b", "#38bdf8", "#a78bfa", "#34d399"],
        borderRadius: 14,
      },
    ],
  };
}

export function buildWeeklyProductivityData() {
  return {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    datasets: [
      {
        label: "Completed Tasks",
        data: [1, 2, 2, 3, 4, 2, 1],
        borderColor: "#67e8f9",
        backgroundColor: "rgba(103, 232, 249, 0.18)",
        fill: true,
        tension: 0.35,
        pointBackgroundColor: "#22d3ee",
        pointBorderColor: "#cffafe",
        pointRadius: 4,
      },
    ],
  };
}

export function getDashboardSummary(tasks: Task[]) {
  const completedTasks = tasks.filter((task) => task.status === "Completed").length;
  const pendingTasks = tasks.length - completedTasks;
  const weeklyCompleted = 15;
  const completionRate = tasks.length === 0 ? 0 : Math.round((completedTasks / tasks.length) * 100);

  return {
    completedTasks,
    pendingTasks,
    weeklyCompleted,
    completionRate,
  };
}
