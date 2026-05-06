import type { Task } from "../types/tasks";

export function buildCompletedVsPendingData(tasks: Task[]) {
  const completed = tasks.filter((task) => task.status === "Completed").length;
  const pending = tasks.length - completed;

  return {
    labels: ["Selesai", "Belum Selesai"],
    datasets: [
      {
        data: [completed, pending],
        backgroundColor: ["#546B41", "#DCCCAC"],
        borderColor: ["#3D4F2F", "#C4B896"],
        borderWidth: 2,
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
        label: "Jumlah Tugas",
        data: counts,
        backgroundColor: ["#DCCCAC", "#99AD7A", "#546B41"],
        borderRadius: 8,
      },
    ],
  };
}

export function buildWeeklyProductivityData() {
  return {
    labels: ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"],
    datasets: [
      {
        label: "Tugas Selesai",
        data: [1, 2, 2, 3, 4, 2, 1],
        borderColor: "#546B41",
        backgroundColor: "rgba(84, 107, 65, 0.1)",
        fill: true,
        tension: 0.4,
        pointBackgroundColor: "#546B41",
        pointBorderColor: "#FFF8EC",
        pointRadius: 6,
        pointHoverRadius: 8,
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
