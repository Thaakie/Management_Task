import { useEffect, useState } from "react";
import { useToast } from "./ToastContext";
import { ConfirmModal } from "./components/ConfirmModal";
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
import { getMe } from "./services/authApi";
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
  const [isTaskAssignmentHidden, setIsTaskAssignmentHidden] = useState(false);
  const [groupModalMode, setGroupModalMode] = useState<GroupModalMode>("create");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [viewedTask, setViewedTask] = useState<Task | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [userModalMode, setUserModalMode] = useState<"create" | "edit">("create");
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState({ title: "", message: "", onConfirm: () => {} });
  const { addToast } = useToast();

  // Determine active page from URL
  const activePage: Page = location.pathname === "/dashboard" ? "dashboard" : location.pathname === "/groups" ? "groups" : "tasks";

  const copy = pageCopy[activePage];

  useEffect(() => {
    if (token) {
      void loadProfile();
      void loadTasks();
      void loadGroups();
    }
  }, [token]);

  async function loadProfile() {
    try {
      if (!token) return;
      const profileResponse = await getMe(token);
      // Backend returns { success: true, data: user }
      const userData = (profileResponse as any).data || profileResponse;
      setUser(userData);
    } catch (err) {
      console.error("Failed to load profile:", err);
      if ((err as Error).message.includes("Token")) {
        handleLogout();
      }
    }
  }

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
    setConfirmConfig({
      title: "Keluar dari Aplikasi?",
      message: "Apakah Anda yakin ingin keluar? Anda perlu login kembali untuk mengakses data Anda.",
      onConfirm: () => {
        localStorage.removeItem("token");
        window.location.href = "/login";
      },
    });
    setIsConfirmModalOpen(true);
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
    setConfirmConfig({
      title: "Hapus Kelompok?",
      message: `Apakah Anda yakin ingin menghapus kelompok "${group.name}"? Semua data di dalamnya akan hilang secara permanen.`,
      onConfirm: async () => {
        await deleteGroup(group.id, token || undefined);
        await refreshGroups();
        addToast("Kelompok berhasil dihapus", "success");
        setIsConfirmModalOpen(false);
      },
    });
    setIsConfirmModalOpen(true);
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
    setConfirmConfig({
      title: "Keluarkan Anggota?",
      message: `Apakah Anda yakin ingin mengeluarkan "${user.name}" dari kelompok?`,
      onConfirm: async () => {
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
          addToast("Anggota berhasil dikeluarkan", "success");
          setIsConfirmModalOpen(false);
        } finally {
          setIsUserAssignmentSubmitting(false);
        }
      },
    });
    setIsConfirmModalOpen(true);
  }

  async function handleDeleteTask(task: Task) {
    setConfirmConfig({
      title: "Hapus Tugas?",
      message: `Apakah Anda yakin ingin menghapus tugas "${task.title}"?`,
      onConfirm: async () => {
        await deleteTask(task.id, token || undefined);
        await refreshTasks();
        addToast("Tugas berhasil dihapus", "success");
        setIsConfirmModalOpen(false);
        setIsDetailModalOpen(false);
      },
    });
    setIsConfirmModalOpen(true);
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
            <div className="min-h-screen bg-background text-text flex">
              {/* Modern Sidebar */}
              <aside className="w-64 border-r border-accent/10 bg-white flex flex-col h-screen sticky top-0">
                <div className="p-6">
                  <div className="flex items-center gap-3 mb-10">
                    <div className="h-10 w-10 bg-primary rounded-xl flex items-center justify-center shadow-soft">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                    </div>
                    <span className="font-display font-black text-xl tracking-tight">Blackiee<span className="text-primary"></span></span>
                  </div>

                  <nav className="space-y-1">
                    {(["tasks", "dashboard", "groups"] as Page[]).map((page) => {
                      const isActive = activePage === page;
                      const path = page === "tasks" ? "/" : `/${page}`;
                      const icons = {
                        tasks: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>,
                        dashboard: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 8v8m-4-5v5m-4-2v2" /></svg>,
                        groups: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                      };
                      return (
                        <button
                          key={page}
                          onClick={() => navigate(path)}
                          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all ${isActive ? "bg-primary/5 text-primary" : "text-text-light hover:bg-background hover:text-text"}`}
                        >
                          {icons[page]}
                          {page === "tasks" ? "Daftar Tugas" : page === "dashboard" ? "Dashboard" : "Kelompok"}
                        </button>
                      );
                    })}
                  </nav>
                </div>

                <div className="mt-auto p-6 border-t border-accent/10">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="h-10 w-10 rounded-full bg-secondary/10 flex items-center justify-center text-secondary font-bold">
                      {user?.name?.[0]?.toUpperCase()}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-bold text-text truncate">{user?.name}</span>
                      <span className="text-[10px] text-primary font-bold uppercase tracking-wider">{user?.role}</span>
                    </div>
                  </div>
                  <button onClick={handleLogout} className="w-full btn-ghost text-red-500 bg-red-50 hover:bg-red-500 hover:text-white py-2 text-xs font-bold transition-all duration-300">
                    Keluar
                  </button>
                </div>
              </aside>

              {/* Main Content Area */}
              <main className="flex-1 overflow-y-auto h-screen bg-background-light">
                <div className="mx-auto max-w-6xl p-8 lg:p-12">
                  <header className="mb-12">
                    <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-primary mb-4">
                      {copy.eyebrow}
                    </span>
                    <h1 className="text-4xl font-extrabold tracking-tight text-text sm:text-5xl font-display mb-4">
                      {copy.title}
                    </h1>
                    <div className="flex flex-wrap items-center justify-between gap-6">
                      <p className="max-w-2xl text-base text-text-light leading-relaxed">
                        {copy.description}
                      </p>
                      {(activePage === "tasks" || activePage === "dashboard") && (
                        <button onClick={handleExportPDF} className="btn-outline py-2.5 px-5 text-xs flex items-center gap-2 bg-white shadow-sm hover:shadow-medium transition-all">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          Ekspor Laporan PDF
                        </button>
                      )}
                    </div>

                    <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                      {activePage === "groups" ? (
                        <>
                          <div className="stat-card bg-white border border-accent/10">
                            <p className="stat-label">Total kelompok</p>
                            <p className="stat-value">{groups.length}</p>
                            <p className="text-[10px] text-text-light">Tim proyek aktif</p>
                          </div>
                          <div className="stat-card bg-white border border-accent/10 border-l-4 border-l-secondary">
                            <p className="stat-label">Terdokumentasi</p>
                            <p className="stat-value">{groups.filter((group) => group.description?.trim()).length}</p>
                          </div>
                          <div className="stat-card bg-white border border-accent/10 border-l-4 border-l-accent">
                            <p className="stat-label">Perlu detail</p>
                            <p className="stat-value">{groups.filter((group) => !group.description?.trim()).length}</p>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="stat-card bg-white border border-accent/10 shadow-sm">
                            <p className="stat-label">Total tugas Anda</p>
                            <p className="stat-value">{tasks.filter(t => t.assignedUserId === users.find(u => u.authUserId === user?.id)?.id).length}</p>
                          </div>
                          <div className="stat-card bg-white border border-accent/10 border-l-4 border-l-secondary shadow-sm">
                            <p className="stat-label">Selesai (Anda)</p>
                            <p className="stat-value">{tasks.filter(t => t.assignedUserId === users.find(u => u.authUserId === user?.id)?.id && t.status === "Completed").length}</p>
                          </div>
                          <div className="stat-card bg-white border border-accent/10 border-l-4 border-l-red-400 shadow-sm">
                            <p className="stat-label">Prioritas Tinggi</p>
                            <p className="stat-value">{tasks.filter(t => t.assignedUserId === users.find(u => u.authUserId === user?.id)?.id && t.priority === "High").length}</p>
                          </div>
                        </>
                      )}
                    </div>
                  </header>

                <div className="mt-8">
                  <Routes>
                    <Route
                      index
                      element={
                        <TaskList
                          tasks={tasks}
                          currentMemberId={users.find(u => u.authUserId === user?.id)?.id}
                          error={taskError}
                          isLoading={isTasksLoading}
                          onOpenCreateTask={() => {
                            setTaskModalMode("create");
                            setIsTaskAssignmentHidden(true);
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
                          currentUser={user}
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
                            setIsTaskAssignmentHidden(false);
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
                </div>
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
                currentMemberId={users.find(u => u.authUserId === user?.id)?.id}
                hideAssignment={isTaskAssignmentHidden}
              />

              <TaskDetailModal
                isOpen={isDetailModalOpen}
                task={viewedTask}
                onClose={() => {
                  setIsDetailModalOpen(false);
                  setViewedTask(null);
                }}
                onEdit={(task) => {
                  setIsDetailModalOpen(false);
                  handleEditTask(task);
                }}
                onDelete={handleDeleteTask}
              />

              <ConfirmModal
                isOpen={isConfirmModalOpen}
                title={confirmConfig.title}
                message={confirmConfig.message}
                confirmLabel="Hapus Sekarang"
                cancelLabel="Batal"
                isDanger={true}
                onConfirm={confirmConfig.onConfirm}
                onCancel={() => setIsConfirmModalOpen(false)}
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
            </main>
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
