import { useEffect, useState } from "react";
import { useToast } from "./ToastContext";
import { Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import { TaskFormModal } from "./components/TaskFormModal";
import { TaskDetailModal } from "./components/TaskDetailModal";
import { GroupFormModal } from "./components/GroupFormModal";
import { UserFormModal } from "./components/UserFormModal";
import { TaskList } from "./components/TaskList";
import { LoginForm } from "./components/LoginForm";
import { RegisterForm } from "./components/RegisterForm";
import { Dashboard } from "./components/Dashboard";
import { GroupManagement } from "./components/GroupManagement";
import { createGroup, deleteGroup, fetchGroups, updateGroup } from "./services/groupsApi";
import { createTask, fetchTasks, updateTask } from "./services/tasksApi";
import { createUser, fetchUsers, updateUser } from "./services/usersApi";
import { exportTasksPDF, exportDashboardPDF } from "./services/pdfApi";
import type { Task, CreateTaskPayload, BackendTaskStatus } from "./types/tasks";
import type { Group, GroupPayload } from "./types/groups";
import type { User, UserPayload } from "./types/users";

type Page = "tasks" | "dashboard" | "groups";

const pageCopy: Record<Page, { eyebrow: string; title: string; description: string }> = {
  tasks: {
    eyebrow: "Daftar Tugas",
    title: "Kelola Tugas Akademik",
    description: "Pantau semua tugas, proyek, dan tenggat waktu kuliah Anda dalam satu tempat yang terorganisir.",
  },
  dashboard: {
    eyebrow: "Analitik",
    title: "Ringkasan Progres",
    description: "Visualisasi pencapaian dan produktivitas belajar Anda melalui data yang informatif.",
  },
  groups: {
    eyebrow: "Kolaborasi",
    title: "Manajemen Kelompok",
    description: "Koordinasikan tim proyek dan bagi tugas secara efisien kepada setiap anggota kelompok.",
  },
};

type TaskModalMode = "create" | "edit";
type GroupModalMode = "create" | "edit";

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [user, setUser] = useState<any>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [taskError, setTaskError] = useState("");
  const [groupError, setGroupError] = useState("");
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [isTasksLoading, setIsTasksLoading] = useState(true);
  const [isGroupsLoading, setIsGroupsLoading] = useState(true);
  const [isTaskSubmitting, setIsTaskSubmitting] = useState(false);
  const [isGroupSubmitting, setIsGroupSubmitting] = useState(false);
  const [isUserSubmitting, setIsUserSubmitting] = useState(false);
  const [isUserAssignmentSubmitting, setIsUserAssignmentSubmitting] = useState(false);
  const [taskModalMode, setTaskModalMode] = useState<TaskModalMode>("create");
  const [groupModalMode, setGroupModalMode] = useState<GroupModalMode>("create");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [viewedTask, setViewedTask] = useState<Task | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [userModalMode, setUserModalMode] = useState<"create" | "edit">("create");
  const { addToast } = useToast();

  // Determine active page from URL
  const activePage: Page = location.pathname === "/dashboard" ? "dashboard" : location.pathname === "/groups" ? "groups" : "tasks";

  const copy = pageCopy[activePage];

  useEffect(() => {
    if (token) {
      void loadTasks();
      void loadGroups();
    }
  }, [token]);

  async function loadTasks() {
    try {
      setTaskError("");
      const nextTasks = await fetchTasks(token || undefined);
      setTasks(nextTasks);
    } catch (loadError) {
      setTaskError(loadError instanceof Error ? `${loadError.message}` : "Could not load tasks.");
    } finally {
      setIsTasksLoading(false);
    }
  }

  async function loadGroups() {
    try {
      setGroupError("");
      const [nextGroups, nextUsers] = await Promise.all([fetchGroups(token || undefined), fetchUsers(token || undefined)]);
      setGroups(nextGroups);
      setUsers(nextUsers);
    } catch (loadError) {
      setGroupError(loadError instanceof Error ? `${loadError.message}` : "Could not load groups.");
    } finally {
      setIsGroupsLoading(false);
    }
  }

  function handleLoginSuccess(newToken: string, newUser: any) {
    localStorage.setItem("token", newToken);
    window.location.href = "/";
  }

  function handleLogout() {
    localStorage.removeItem("token");
    window.location.href = "/login";
  }

  async function refreshTasks() {
    const refreshedTasks = await fetchTasks(token || undefined);
    setTasks(refreshedTasks);
  }

  async function refreshGroups() {
    const [refreshedGroups, refreshedUsers] = await Promise.all([fetchGroups(token || undefined), fetchUsers(token || undefined)]);
    setGroups(refreshedGroups);
    setUsers(refreshedUsers);
  }

  async function handleSubmitTask(payload: CreateTaskPayload) {
    setIsTaskSubmitting(true);
    try {
      if (taskModalMode === "edit" && selectedTask) {
        await updateTask(selectedTask.id, payload, token || undefined);
      } else {
        await createTask(payload, token || undefined);
      }
      await refreshTasks();
      addToast(taskModalMode === "edit" ? "Tugas berhasil diperbarui!" : "Tugas baru berhasil dibuat!", "success");
      setTaskError("");
      setSelectedTask(null);
      setIsTaskModalOpen(false);
    } finally {
      setIsTaskSubmitting(false);
    }
  }

  async function handleSubmitGroup(payload: GroupPayload) {
    setIsGroupSubmitting(true);
    try {
      if (groupModalMode === "edit" && selectedGroup) {
        await updateGroup(selectedGroup.id, payload, token || undefined);
      } else {
        await createGroup(payload, token || undefined);
      }
      await refreshGroups();
      addToast(groupModalMode === "edit" ? "Kelompok berhasil diperbarui!" : "Kelompok baru berhasil dibuat!", "success");
      setGroupError("");
      setSelectedGroup(null);
      setIsGroupModalOpen(false);
    } finally {
      setIsGroupSubmitting(false);
    }
  }

  async function handleSubmitUser(payload: UserPayload) {
    setIsUserSubmitting(true);
    try {
      if (userModalMode === "edit" && selectedUser) {
        await updateUser(selectedUser.id, payload, token || undefined);
      } else {
        await createUser(payload, token || undefined);
      }
      await refreshGroups();
      setGroupError("");
      setSelectedUser(null);
      setIsUserModalOpen(false);
    } finally {
      setIsUserSubmitting(false);
    }
  }

  async function handleDeleteGroup(group: Group) {
    const shouldDelete = window.confirm(`Hapus kelompok "${group.name}"?`);
    if (!shouldDelete) return;
    await deleteGroup(group.id, token || undefined);
    await refreshGroups();
  }

  async function handleAssignUserToGroup(user: User, group: Group) {
    setIsUserAssignmentSubmitting(true);
    try {
      await updateUser(
        user.id,
        {
          name: user.name,
          email: user.email,
          group_id: group.id,
        },
        token || undefined,
      );
      await refreshGroups();
      setGroupError("");
    } finally {
      setIsUserAssignmentSubmitting(false);
    }
  }

  async function handleRemoveUserFromGroup(user: User) {
    setIsUserAssignmentSubmitting(true);
    try {
      await updateUser(
        user.id,
        {
          name: user.name,
          email: user.email,
          group_id: null,
        },
        token || undefined,
      );
      await refreshGroups();
      setGroupError("");
    } finally {
      setIsUserAssignmentSubmitting(false);
    }
  }

  async function handleExportPDF() {
    if (!token) return;
    try {
      if (activePage === "tasks") {
        await exportTasksPDF(token);
        addToast("PDF exported successfully!", "success");
      } else if (activePage === "dashboard") {
        await exportDashboardPDF(token);
        addToast("PDF exported successfully!", "success");
      }
    } catch (err) {
      addToast("Gagal mengekspor PDF.", "error");
    }
  }

  return (
    <Routes>
      <Route path="/login" element={!token ? <LoginForm onLoginSuccess={handleLoginSuccess} /> : <Navigate to="/" />} />
      <Route path="/register" element={!token ? <RegisterForm onLoginSuccess={handleLoginSuccess} /> : <Navigate to="/" />} />

      <Route
        path="/*"
        element={
          token ? (
            <div className="min-h-screen bg-background text-text">
              <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
                <header className="overflow-hidden rounded-large border border-accent/20 bg-white shadow-medium">
                  <div className="grid gap-8 px-6 py-8 sm:px-8 lg:grid-cols-[1.35fr_0.85fr] lg:px-10">
                    <div className="space-y-5">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-primary">{copy.eyebrow}</span>
                        <button onClick={handleLogout} className="bg-red-50 text-red p-2 rounded-full text-xs font-medium text-text-light hover:text-primary transition-colors">
                          Keluar
                        </button>
                      </div>

                      <div className="space-y-3">
                        <h1 className="max-w-2xl text-3xl font-extrabold tracking-tight text-text sm:text-4xl lg:text-5xl font-display">{copy.title}</h1>
                        <p className="max-w-2xl text-sm leading-7 text-text-light sm:text-base">{copy.description}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex bg-accent/20 p-1 rounded-full">
                          {(["tasks", "dashboard", "groups"] as Page[]).map((page) => {
                            const isActive = activePage === page;
                            const path = page === "tasks" ? "/" : `/${page}`;
                            return (
                              <button
                                key={page}
                                type="button"
                                onClick={() => navigate(path)}
                                className={`rounded-full px-5 py-2 text-sm font-semibold transition-all duration-200 ${isActive ? "bg-primary text-white shadow-soft" : "text-text-light hover:text-primary hover:bg-white/50"}`}
                              >
                                {page === "tasks" ? "Tugas" : page === "dashboard" ? "Dashboard" : "Kelompok"}
                              </button>
                            );
                          })}
                        </div>

                        {(activePage === "tasks" || activePage === "dashboard") && (
                          <button onClick={handleExportPDF} className="btn-outline py-2 px-4 text-xs flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            Ekspor PDF
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
                      {activePage === "groups" ? (
                        <>
                          <div className="stat-card">
                            <p className="stat-label">Total kelompok</p>
                            <p className="stat-value">{groups.length}</p>
                            <p className="text-[10px] text-text-light">Tim proyek dan kelompok belajar</p>
                          </div>

                          <div className="stat-card border-l-4 border-l-secondary">
                            <p className="stat-label">Terdokumentasi</p>
                            <p className="stat-value">{groups.filter((group) => group.description?.trim()).length}</p>
                            <p className="text-[10px] text-text-light">Kelompok dengan deskripsi</p>
                          </div>

                          <div className="stat-card border-l-4 border-l-accent">
                            <p className="stat-label">Perlu detail</p>
                            <p className="stat-value">{groups.filter((group) => !group.description?.trim()).length}</p>
                            <p className="text-[10px] text-text-light">Kelompok tanpa deskripsi</p>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="stat-card">
                            <p className="stat-label">Total tugas</p>
                            <p className="stat-value">{tasks.length}</p>
                            <p className="text-[10px] text-text-light">Tugas, kuis, dan presentasi</p>
                          </div>

                          <div className="stat-card border-l-4 border-l-secondary">
                            <p className="stat-label">Selesai</p>
                            <p className="stat-value">{tasks.filter((task) => task.status === "Completed").length}</p>
                            <p className="text-[10px] text-text-light">Momentum yang bagus minggu ini</p>
                          </div>

                          <div className="stat-card border-l-4 border-l-red-400">
                            <p className="stat-label">Prioritas Tinggi</p>
                            <p className="stat-value">{tasks.filter((task) => task.priority === "High").length}</p>
                            <p className="text-[10px] text-text-light">Perlu perhatian segera</p>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </header>

                <main className="mt-8 flex-1">
                  <Routes>
                    <Route
                      index
                      element={
                        <TaskList
                          tasks={tasks}
                          error={taskError}
                          isLoading={isTasksLoading}
                          onOpenCreateTask={() => {
                            setTaskModalMode("create");
                            setSelectedTask(null);
                            setIsTaskModalOpen(true);
                          }}
                          onEditTask={(task) => {
                            setTaskModalMode("edit");
                            setSelectedTask(task);
                            setIsTaskModalOpen(true);
                          }}
                          onViewTask={(task) => {
                            setViewedTask(task);
                            setIsDetailModalOpen(true);
                          }}
                        />
                      }
                    />
                    <Route path="dashboard" element={<Dashboard tasks={tasks} error={taskError} isLoading={isTasksLoading} />} />
                    <Route
                      path="groups"
                      element={
                        <GroupManagement
                          groups={groups}
                          users={users}
                          tasks={tasks}
                          token={token || undefined}
                          error={groupError}
                          isLoading={isGroupsLoading}
                          isAssigningUsers={isUserAssignmentSubmitting}
                          onOpenCreateGroup={() => {
                            setGroupModalMode("create");
                            setSelectedGroup(null);
                            setIsGroupModalOpen(true);
                          }}
                          onOpenCreateUser={() => {
                            setUserModalMode("create");
                            setSelectedUser(null);
                            setIsUserModalOpen(true);
                          }}
                          onEditGroup={(group) => {
                            setGroupModalMode("edit");
                            setSelectedGroup(group);
                            setIsGroupModalOpen(true);
                          }}
                          onDeleteGroup={handleDeleteGroup}
                          onAssignUserToGroup={handleAssignUserToGroup}
                          onRemoveUserFromGroup={handleRemoveUserFromGroup}
                          onAddTaskToUser={(user, group) => {
                            setTaskModalMode("create");
                            setSelectedTask({
                              id: 0,
                              title: "",
                              description: "",
                              deadline: "",
                              deadlineValue: "",
                              priority: "Medium",
                              priorityScore: 0,
                              status: "Pending",
                              difficulty: 3,
                              duration: 2,
                              assignedUserName: user.name,
                              assignedUserId: user.id,
                              groupId: group.id,
                            });
                            setIsTaskModalOpen(true);
                          }}
                          onViewTask={(task) => {
                            setViewedTask(task);
                            setIsDetailModalOpen(true);
                          }}
                        />
                      }
                    />
                  </Routes>
                </main>
              </div>

              <TaskFormModal
                isOpen={isTaskModalOpen}
                isSubmitting={isTaskSubmitting}
                mode={taskModalMode}
                initialTask={selectedTask}
                users={users}
                onClose={() => {
                  setIsTaskModalOpen(false);
                  setSelectedTask(null);
                }}
                onSubmit={handleSubmitTask}
              />

              <TaskDetailModal
                isOpen={isDetailModalOpen}
                task={viewedTask}
                onClose={() => {
                  setIsDetailModalOpen(false);
                  setViewedTask(null);
                }}
                onEdit={(task) => {
                  setTaskModalMode("edit");
                  setSelectedTask(task);
                  setIsTaskModalOpen(true);
                }}
              />

              <GroupFormModal
                isOpen={isGroupModalOpen}
                isSubmitting={isGroupSubmitting}
                mode={groupModalMode}
                initialGroup={selectedGroup}
                onClose={() => {
                  setIsGroupModalOpen(false);
                  setSelectedGroup(null);
                }}
                onSubmit={handleSubmitGroup}
              />

              <UserFormModal
                isOpen={isUserModalOpen}
                isSubmitting={isUserSubmitting}
                mode={userModalMode}
                initialUser={selectedUser}
                onClose={() => {
                  setIsUserModalOpen(false);
                  setSelectedUser(null);
                }}
                onSubmit={handleSubmitUser}
              />
            </div>
          ) : (
            <Navigate to="/login" />
          )
        }
      />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
