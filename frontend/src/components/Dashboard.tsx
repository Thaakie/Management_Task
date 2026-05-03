import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import { StatCard } from "./StatCard";
import type { Task } from "../types/tasks";
import {
  buildCompletedVsPendingData,
  buildStatusData,
  buildWeeklyProductivityData,
  getDashboardSummary,
} from "../utils/taskMetrics";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
);

type DashboardProps = {
  tasks: Task[];
  error: string;
  isLoading: boolean;
};

const chartOptions = {
  plugins: {
    legend: {
      labels: {
        color: "#cbd5e1",
      },
    },
  },
  responsive: true,
  maintainAspectRatio: false,
};

export function Dashboard({ tasks, error, isLoading }: DashboardProps) {
  const summary = getDashboardSummary(tasks);

  return (
    <section className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Task completion" value={`${summary.completionRate}%`} helper="Share of tasks already finished" />
        <StatCard label="Pending tasks" value={summary.pendingTasks} helper="Tasks that still need action" />
        <StatCard label="Weekly output" value={summary.weeklyCompleted} helper="Tasks completed across this week" />
      </div>

      {isLoading ? (
        <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 text-sm text-slate-300 backdrop-blur">
          Loading dashboard data from the backend...
        </div>
      ) : null}

      {!isLoading && error ? (
        <div className="rounded-[2rem] border border-rose-400/20 bg-rose-400/10 p-6 text-sm text-rose-100">
          {error}
        </div>
      ) : null}

      {!isLoading && !error ? (
        <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5 backdrop-blur sm:p-6">
            <div className="mb-5">
              <h2 className="text-xl font-bold text-white">Completed vs Pending</h2>
              <p className="mt-1 text-sm text-slate-300">A quick overview of finished work compared with remaining tasks.</p>
            </div>

            <div className="h-[280px]">
              <Doughnut
                data={buildCompletedVsPendingData(tasks)}
                options={{
                  ...chartOptions,
                  cutout: "68%",
                }}
              />
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5 backdrop-blur sm:p-6">
            <div className="mb-5">
              <h2 className="text-xl font-bold text-white">Tasks per Status</h2>
              <p className="mt-1 text-sm text-slate-300">See how many tasks are pending, in progress, or completed.</p>
            </div>

            <div className="h-[280px]">
              <Bar
                data={buildStatusData(tasks)}
                options={{
                  ...chartOptions,
                  scales: {
                    x: {
                      grid: {
                        display: false,
                      },
                      ticks: {
                        color: "#cbd5e1",
                      },
                    },
                    y: {
                      beginAtZero: true,
                      grid: {
                        color: "rgba(148, 163, 184, 0.12)",
                      },
                      ticks: {
                        color: "#cbd5e1",
                        precision: 0,
                      },
                    },
                  },
                }}
              />
            </div>
          </div>
        </div>
      ) : null}

      {!isLoading && !error ? (
        <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5 backdrop-blur sm:p-6">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-white">Weekly Productivity</h2>
            <p className="mt-1 text-sm text-slate-300">
              Demo productivity data to show how the Chart.js line chart is connected in the UI.
            </p>
          </div>

          <div className="h-[320px]">
            <Line
              data={buildWeeklyProductivityData()}
              options={{
                ...chartOptions,
                scales: {
                  x: {
                    grid: {
                      display: false,
                    },
                    ticks: {
                      color: "#cbd5e1",
                    },
                  },
                  y: {
                    beginAtZero: true,
                    grid: {
                      color: "rgba(148, 163, 184, 0.12)",
                    },
                    ticks: {
                      color: "#cbd5e1",
                      precision: 0,
                    },
                  },
                },
              }}
            />
          </div>
        </div>
      ) : null}
    </section>
  );
}
