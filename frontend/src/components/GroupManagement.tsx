import { useState } from "react";
import { useToast } from "../ToastContext";
import { exportGroupPDF } from "../services/pdfApi";
import type { Group } from "../types/groups";
import type { User } from "../types/users";
import type { Task } from "../types/tasks";

type GroupManagementProps = {
  groups: Group[];
  users: User[];
  tasks: Task[];
  token?: string;
  error: string;
  isLoading: boolean;
  isAssigningUsers: boolean;
  currentUser?: any;
  onOpenCreateGroup: () => void;
  onOpenCreateUser: () => void;
  onEditGroup: (group: Group) => void;
  onDeleteGroup: (group: Group) => Promise<void>;
  onAssignUserToGroup: (user: User, group: Group) => Promise<void>;
  onRemoveUserFromGroup: (user: User) => Promise<void>;
  onAddTaskToUser: (user: User, group: Group) => void;
  onViewTask: (task: Task) => void;
};

export function GroupManagement({ groups, users, tasks, token, error, isLoading, isAssigningUsers, currentUser, onOpenCreateGroup, onOpenCreateUser, onEditGroup, onDeleteGroup, onAssignUserToGroup, onRemoveUserFromGroup, onAddTaskToUser, onViewTask }: GroupManagementProps) {
  const { addToast } = useToast();
  const [selectedUsersByGroup, setSelectedUsersByGroup] = useState<Record<number, string>>({});

  function updateSelectedUser(groupId: number, userId: string) {
    setSelectedUsersByGroup((current) => ({
      ...current,
      [groupId]: userId,
    }));
  }

  async function handleAssign(group: Group) {
    const selectedUserId = selectedUsersByGroup[group.id];
    if (!selectedUserId) return;
    const user = users.find((currentUser) => currentUser.id === Number(selectedUserId));
    if (!user) return;
    await onAssignUserToGroup(user, group);
    setSelectedUsersByGroup((current) => ({
      ...current,
      [group.id]: "",
    }));
  }

  async function handleExportGroup(group: Group) {
    if (!token) return;
    try {
      await exportGroupPDF(group.id, group.name, token);
      addToast(`PDF Kelompok "${group.name}" berhasil diekspor!`, "success");
    } catch (err) {
      addToast("Gagal mengekspor PDF Kelompok", "error");
    }
  }

  return (
    <section className="space-y-6">
      <div className="card">
        <div className="flex flex-col gap-4 border-b border-accent/20 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold font-display text-text">Manajemen Kelompok</h2>
            <p className="mt-1 text-sm text-text-light">Atur tim proyek dan kolaborasi akademik Anda.</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={onOpenCreateUser} className="btn-outline py-2 text-sm">
              + Pengguna
            </button>
            <button type="button" onClick={onOpenCreateGroup} className="btn-primary py-2 text-sm">
              + Kelompok
            </button>
          </div>
        </div>

        {isLoading && <div className="mt-5 p-6 text-sm text-text-light">Memuat data kelompok...</div>}
        {!isLoading && error && <div className="mt-5 p-6 rounded-xl bg-red-50 text-sm text-red-600 border border-red-100">{error}</div>}
        {!isLoading && !error && groups.length === 0 && (
          <div className="mt-5 p-12 text-center border-2 border-dashed border-accent/30 rounded-xl">
            <p className="text-text-light">Belum ada kelompok yang dibuat.</p>
          </div>
        )}

        {!isLoading && !error && (
          <div className="mt-5 grid gap-6">
            {groups.map((group) => {
              const members = users.filter((user) => user.groupId === group.id);
              const availableUsers = users.filter((user) => user.groupId !== group.id);

              return (
                <article key={group.id} className="group-card border border-accent/20 overflow-hidden">
                  <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between px-6 pt-6">
                      <div className="space-y-4 flex-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-xl font-bold text-text font-display">{group.name}</h3>
                          <span className="badge-primary">ID: {group.id}</span>
                          <span className="badge-secondary">{members.length} anggota</span>
                        </div>
                        <p className="text-sm leading-relaxed text-text-light max-w-2xl">{group.description || "Belum ada deskripsi."}</p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button onClick={() => handleExportGroup(group)} className="p-2 rounded-full border border-accent hover:bg-accent/20 transition-colors text-text-light" title="Ekspor PDF">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </button>
                        <button type="button" onClick={() => onEditGroup(group)} className="btn-ghost py-1 px-3 text-xs border border-accent/30">
                          Edit
                        </button>
                        <button type="button" onClick={() => void onDeleteGroup(group)} className="btn-ghost py-1 px-3 text-xs border border-red-100 text-red-600 hover:bg-red-50">
                          Hapus
                        </button>
                      </div>
                    </div>

                    <div className="grid lg:grid-cols-[1fr_300px] gap-6 p-6 pt-4 border-t border-accent/10 bg-background-light/30">
                      <div className="space-y-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-text-light/60">Daftar Anggota & Tugas</p>
                        {members.length > 0 ? (
                          <div className="grid gap-3">
                            {members.map((member) => {
                              const memberTasks = tasks.filter(t => t.assignedUserId === member.id);
                              return (
                                <div key={member.id} className="flex flex-col gap-3 p-4 bg-white rounded-2xl border border-accent/10 shadow-sm transition-all hover:shadow-soft">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                                        {member.name.charAt(0)}
                                      </div>
                                      <div>
                                        <p className="text-sm font-semibold text-text">
                                          {member.name} {member.authUserId === currentUser?.id && <span className="text-primary text-[10px] ml-1 font-bold">(Me)</span>}
                                        </p>
                                        <p className="text-[10px] text-text-light">{member.email}</p>
                                      </div>
                                    </div>
                                    <div className="flex gap-2">
                                      <button
                                        type="button"
                                        onClick={() => onAddTaskToUser(member, group)}
                                        className="text-[10px] font-bold text-primary hover:underline"
                                      >
                                        + TUGAS
                                      </button>
                                      <button
                                        type="button"
                                        disabled={isAssigningUsers}
                                        onClick={() => void onRemoveUserFromGroup(member)}
                                        className="text-[10px] font-bold text-red-500 hover:text-red-700 disabled:opacity-50"
                                      >
                                        KELUARKAN
                                      </button>
                                    </div>
                                  </div>

                                  {memberTasks.length > 0 ? (
                                    <div className="grid gap-2 pt-2 border-t border-accent/5">
                                      {memberTasks.map(task => (
                                        <div 
                                          key={task.id} 
                                          onClick={() => onViewTask(task)}
                                          className="group/task relative flex items-center justify-between p-2 rounded-xl bg-background/50 border border-accent/10 hover:border-primary/30 hover:bg-white transition-all cursor-pointer"
                                        >
                                          <div className="flex flex-col gap-1 overflow-hidden">
                                            <div className="flex items-center gap-2">
                                              <span className={`w-2 h-2 rounded-full shrink-0 ${
                                                task.priority === "High" ? "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]" :
                                                task.priority === "Medium" ? "bg-yellow-500" : "bg-green-500"
                                              }`}></span>
                                              <span className="text-[11px] font-bold text-text truncate">{task.title}</span>
                                            </div>
                                            <div className="flex items-center gap-3 text-[9px] text-text-light/80">
                                              <span className="flex items-center gap-1">
                                                <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                                                {task.deadline}
                                              </span>
                                            </div>
                                          </div>
                                          
                                          <div className="flex items-center gap-2">
                                            <div className={`text-[8px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                                              task.status === "Completed" ? "bg-green-100 text-green-700" : 
                                              task.status === "In Progress" ? "bg-blue-100 text-blue-700" : "bg-accent/30 text-text-light"
                                            }`}>
                                              {task.status}
                                            </div>
                                            <span className="text-[8px] font-bold text-primary opacity-0 group-hover/task:opacity-100 transition-opacity">DETAIL →</span>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-2 pt-2 border-t border-accent/5 text-[10px] text-text-light/50 italic">
                                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                                      Belum ada tugas khusus untuk anggota ini
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="p-8 rounded-2xl border border-dashed border-accent/30 text-sm text-text-light italic text-center">Belum ada anggota di kelompok ini</div>
                        )}
                      </div>

                      <div className="space-y-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-text-light/60">Tambah Anggota</p>
                        <div className="space-y-3 p-4 bg-white rounded-2xl border border-accent/10">
                          <select
                            value={selectedUsersByGroup[group.id] ?? ""}
                            onChange={(event) => updateSelectedUser(group.id, event.target.value)}
                            disabled={isAssigningUsers || availableUsers.length === 0}
                            className="input py-2 text-sm w-full"
                          >
                            <option value="">Pilih pengguna...</option>
                            {availableUsers.map((user) => (
                              <option key={user.id} value={user.id}>
                                {user.name} {user.groupName ? `(${user.groupName})` : ""}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            disabled={isAssigningUsers || !selectedUsersByGroup[group.id]}
                            onClick={() => void handleAssign(group)}
                            className="btn-primary py-2 px-4 text-xs w-full"
                          >
                            {isAssigningUsers ? "Memproses..." : "Masukkan ke Kelompok"}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
