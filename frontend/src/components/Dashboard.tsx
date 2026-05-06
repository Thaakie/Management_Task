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
        color: "#2D3B24",
        font: {
          family: "Inter",
          size: 12,
        }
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
      {isLoading && (
        <div className="card p-6 text-sm text-text-light">
          Memuat data dasbor...
        </div>
      )}

      {!isLoading && error && (
        <div className="card p-6 rounded-xl bg-red-50 text-sm text-red-600 border border-red-100">
          {error}
        </div>
      )}

      {!isLoading && !error && (
        <>
          <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
            <div className="card">
              <div className="mb-8">
                <h2 className="text-xl font-bold text-text font-display">Status Penyelesaian</h2>
                <p className="mt-1 text-sm text-text-light">Perbandingan tugas selesai vs belum selesai.</p>
              </div>

              <div className="h-[280px]">
                <Doughnut
                  data={buildCompletedVsPendingData(tasks)}
                  options={{
                    ...chartOptions,
                    cutout: "75%",
                  }}
                />
              </div>
            </div>

            <div className="card">
              <div className="mb-8">
                <h2 className="text-xl font-bold text-text font-display">Tugas per Kategori Status</h2>
                <p className="mt-1 text-sm text-text-light">Distribusi tugas berdasarkan status saat ini.</p>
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
                          color: "#5A6B4F",
                        },
                      },
                      y: {
                        beginAtZero: true,
                        grid: {
                          color: "rgba(84, 107, 65, 0.05)",
                        },
                        ticks: {
                          color: "#5A6B4F",
                          precision: 0,
                        },
                      },
                    },
                  }}
                />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="mb-8">
              <h2 className="text-xl font-bold text-text font-display">Produktivitas Mingguan</h2>
              <p className="mt-1 text-sm text-text-light">
                Tren penyelesaian tugas dalam satu minggu terakhir.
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
                        color: "#5A6B4F",
                      },
                    },
                    y: {
                      beginAtZero: true,
                      grid: {
                        color: "rgba(84, 107, 65, 0.05)",
                      },
                      ticks: {
                        color: "#5A6B4F",
                        precision: 0,
                      },
                    },
                  },
                }}
              />
            </div>
          </div>
        </>
      )}
    </section>
  );
}
