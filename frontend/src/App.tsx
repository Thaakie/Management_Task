import { useEffect, useState } from "react";
import { Dashboard } from "./components/Dashboard";
import { GroupFormModal } from "./components/GroupFormModal";
import { GroupManagement } from "./components/GroupManagement";
import { TaskFormModal } from "./components/TaskFormModal";
import { UserFormModal } from "./components/UserFormModal";
import { TaskList } from "./components/TaskList";
import { createGroup, deleteGroup, fetchGroups, updateGroup } from "./services/groupsApi";
import { createTask, fetchTasks, updateTask } from "./services/tasksApi";
import { createUser, fetchUsers, updateUser } from "./services/usersApi";
import type { Group, GroupPayload } from "./types/groups";
import type { CreateTaskPayload, Task } from "./types/tasks";
import type { User, UserPayload } from "./types/users";

type Page = "tasks" | "dashboard" | "groups";
type TaskModalMode = "create" | "edit";
type GroupModalMode = "create" | "edit";

const pageCopy: Record<Page, { eyebrow: string; title: string; description: string }> = {
  tasks: {
    eyebrow: "Academic Task Manager",
    title: "Stay on top of every deadline",
    description: "A simple task list for tracking assignments, quizzes, and group work in one clean view.",
  },
  dashboard: {
    eyebrow: "Progress Dashboard",
    title: "See how your week is moving",
    description: "Use charts to quickly understand completed work, task status, and weekly productivity trends.",
  },
  groups: {
    eyebrow: "Ruang Kerja Kelompok",
    title: "Kelola kelompok belajar dan proyek",
    description: "Buat dan atur kelompok akademik sehingga detail kolaborasi tersimpan bersama sistem tugas Anda.",
  },
};

function App() {
  const [activePage, setActivePage] = useState<Page>("tasks");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [taskError, setTaskError] = useState("");
  const [groupError, setGroupError] = useState("");
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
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
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [userModalMode, setUserModalMode] = useState<"create" | "edit">("create");
  const copy = pageCopy[activePage];

  async function loadTasks() {
    try {
      setTaskError("");
      const nextTasks = await fetchTasks();
      setTasks(nextTasks);
    } catch (loadError) {
      setTaskError(loadError instanceof Error ? `${loadError.message}. Make sure the backend server and database are running.` : "Could not load tasks from the backend.");
    } finally {
      setIsTasksLoading(false);
    }
  }

  async function loadGroups() {
    try {
      setGroupError("");
      const [nextGroups, nextUsers] = await Promise.all([fetchGroups(), fetchUsers()]);
      setGroups(nextGroups);
      setUsers(nextUsers);
    } catch (loadError) {
      setGroupError(loadError instanceof Error ? `${loadError.message}. Make sure the group API and database are running.` : "Could not load groups from the backend.");
    } finally {
      setIsGroupsLoading(false);
    }
  }

  useEffect(() => {
    void loadTasks();
    void loadGroups();
  }, []);

  async function refreshTasks() {
    const refreshedTasks = await fetchTasks();
    setTasks(refreshedTasks);
  }

  async function refreshGroups() {
    const [refreshedGroups, refreshedUsers] = await Promise.all([fetchGroups(), fetchUsers()]);
    setGroups(refreshedGroups);
    setUsers(refreshedUsers);
  }

  async function handleSubmitTask(payload: CreateTaskPayload) {
    setIsTaskSubmitting(true);

    try {
      if (taskModalMode === "edit" && selectedTask) {
        await updateTask(selectedTask.id, payload);
      } else {
        await createTask(payload);
      }

      await refreshTasks();
      setTaskError("");
      setSelectedTask(null);
    } finally {
      setIsTaskSubmitting(false);
    }
  }

  async function handleSubmitGroup(payload: GroupPayload) {
    setIsGroupSubmitting(true);

    try {
      if (groupModalMode === "edit" && selectedGroup) {
        await updateGroup(selectedGroup.id, payload);
      } else {
        await createGroup(payload);
      }

      await refreshGroups();
      setGroupError("");
      setSelectedGroup(null);
    } finally {
      setIsGroupSubmitting(false);
    }
  }

  async function handleSubmitUser(payload: UserPayload) {
    setIsUserSubmitting(true);

    try {
      if (userModalMode === "edit" && selectedUser) {
        await updateUser(selectedUser.id, payload);
      } else {
        await createUser(payload);
      }

      await refreshGroups();
      setGroupError("");
      setSelectedUser(null);
    } finally {
      setIsUserSubmitting(false);
    }
  }

  async function handleDeleteGroup(group: Group) {
    const shouldDelete = window.confirm(`Hapus kelompok "${group.name}"?`);

    if (!shouldDelete) {
      return;
    }

    await deleteGroup(group.id);
    await refreshGroups();
  }

  async function handleAssignUserToGroup(user: User, group: Group) {
    setIsUserAssignmentSubmitting(true);

    try {
      await updateUser(user.id, {
        name: user.name,
        email: user.email,
        group_id: group.id,
      });

      await refreshGroups();
      setGroupError("");
    } finally {
      setIsUserAssignmentSubmitting(false);
    }
  }

  async function handleRemoveUserFromGroup(user: User) {
    setIsUserAssignmentSubmitting(true);

    try {
      await updateUser(user.id, {
        name: user.name,
        email: user.email,
        group_id: null,
      });

      await refreshGroups();
      setGroupError("");
    } finally {
      setIsUserAssignmentSubmitting(false);
    }
  }

  function openCreateTaskModal() {
    setTaskModalMode("create");
    setSelectedTask(null);
    setIsTaskModalOpen(true);
  }

  function openEditTaskModal(task: Task) {
    setTaskModalMode("edit");
    setSelectedTask(task);
    setIsTaskModalOpen(true);
  }

  function openCreateGroupModal() {
    setGroupModalMode("create");
    setSelectedGroup(null);
    setIsGroupModalOpen(true);
  }

  function openEditGroupModal(group: Group) {
    setGroupModalMode("edit");
    setSelectedGroup(group);
    setIsGroupModalOpen(true);
  }

  function openCreateUserModal() {
    setUserModalMode("create");
    setSelectedUser(null);
    setIsUserModalOpen(true);
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <header className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/5 shadow-2xl shadow-cyan-950/30 backdrop-blur">
          <div className="grid gap-8 px-6 py-8 sm:px-8 lg:grid-cols-[1.35fr_0.85fr] lg:px-10">
            <div className="space-y-5">
              <span className="inline-flex items-center rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200">{copy.eyebrow}</span>

              <div className="space-y-3">
                <h1 className="max-w-2xl text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">{copy.title}</h1>
                <p className="max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">{copy.description}</p>
              </div>

              <div className="flex flex-wrap gap-3">
                {(["tasks", "dashboard", "groups"] as Page[]).map((page) => {
                  const isActive = activePage === page;

                  return (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setActivePage(page)}
                      className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                        isActive ? "bg-white text-slate-950 shadow-lg shadow-cyan-400/20" : "border border-white/15 bg-white/5 text-slate-200 hover:border-cyan-300/40 hover:bg-white/10"
                      }`}
                    >
                      {page === "tasks" ? "Daftar Tugas" : page === "dashboard" ? "Dasbor" : "Kelompok"}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
              {activePage === "groups" ? (
                <>
                  <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5">
                    <p className="text-sm text-slate-400">Total kelompok</p>
                    <p className="mt-3 text-3xl font-bold text-white">{groups.length}</p>
                    <p className="mt-2 text-sm text-slate-300">Tim proyek dan kelompok belajar di backend</p>
                  </div>

                  <div className="rounded-3xl border border-emerald-400/20 bg-emerald-400/10 p-5">
                    <p className="text-sm text-emerald-100">Terdokumentasi</p>
                    <p className="mt-3 text-3xl font-bold text-white">{groups.filter((group) => group.description?.trim()).length}</p>
                    <p className="mt-2 text-sm text-emerald-50/80">Kelompok yang sudah memiliki deskripsi</p>
                  </div>

                  <div className="rounded-3xl border border-amber-400/20 bg-amber-400/10 p-5">
                    <p className="text-sm text-amber-100">Perlu detail</p>
                    <p className="mt-3 text-3xl font-bold text-white">{groups.filter((group) => !group.description?.trim()).length}</p>
                    <p className="mt-2 text-sm text-amber-50/80">Kelompok yang perlu didokumentasikan lebih lanjut</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5">
                    <p className="text-sm text-slate-400">Total tasks</p>
                    <p className="mt-3 text-3xl font-bold text-white">{tasks.length}</p>
                    <p className="mt-2 text-sm text-slate-300">Assignments, quizzes, presentations, and team tasks</p>
                  </div>

                  <div className="rounded-3xl border border-emerald-400/20 bg-emerald-400/10 p-5">
                    <p className="text-sm text-emerald-100">Completed</p>
                    <p className="mt-3 text-3xl font-bold text-white">{tasks.filter((task) => task.status === "Completed").length}</p>
                    <p className="mt-2 text-sm text-emerald-50/80">Great momentum this week</p>
                  </div>

                  <div className="rounded-3xl border border-amber-400/20 bg-amber-400/10 p-5">
                    <p className="text-sm text-amber-100">High priority</p>
                    <p className="mt-3 text-3xl font-bold text-white">{tasks.filter((task) => task.priority === "High").length}</p>
                    <p className="mt-2 text-sm text-amber-50/80">Needs attention first</p>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="mt-8 flex-1">
          {activePage === "tasks" ? (
            <TaskList tasks={tasks} error={taskError} isLoading={isTasksLoading} onOpenCreateTask={openCreateTaskModal} onEditTask={openEditTaskModal} />
          ) : activePage === "dashboard" ? (
            <Dashboard tasks={tasks} error={taskError} isLoading={isTasksLoading} />
          ) : (
            <GroupManagement
              groups={groups}
              users={users}
              error={groupError}
              isLoading={isGroupsLoading}
              isAssigningUsers={isUserAssignmentSubmitting}
              onOpenCreateGroup={openCreateGroupModal}
              onOpenCreateUser={openCreateUserModal}
              onEditGroup={openEditGroupModal}
              onDeleteGroup={handleDeleteGroup}
              onAssignUserToGroup={handleAssignUserToGroup}
              onRemoveUserFromGroup={handleRemoveUserFromGroup}
            />
          )}
        </main>
      </div>

      <TaskFormModal
        isOpen={isTaskModalOpen}
        isSubmitting={isTaskSubmitting}
        mode={taskModalMode}
        initialTask={selectedTask}
        onClose={() => {
          setIsTaskModalOpen(false);
          setSelectedTask(null);
        }}
        onSubmit={handleSubmitTask}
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
  );
}

export default App;
