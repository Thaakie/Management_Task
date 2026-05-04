import { useState } from "react";
import { StatCard } from "./StatCard";
import type { Group } from "../types/groups";
import type { User } from "../types/users";

type GroupManagementProps = {
  groups: Group[];
  users: User[];
  error: string;
  isLoading: boolean;
  isAssigningUsers: boolean;
  onOpenCreateGroup: () => void;
  onEditGroup: (group: Group) => void;
  onDeleteGroup: (group: Group) => Promise<void>;
  onAssignUserToGroup: (user: User, group: Group) => Promise<void>;
  onRemoveUserFromGroup: (user: User) => Promise<void>;
};

export function GroupManagement({
  groups,
  users,
  error,
  isLoading,
  isAssigningUsers,
  onOpenCreateGroup,
  onEditGroup,
  onDeleteGroup,
  onAssignUserToGroup,
  onRemoveUserFromGroup,
}: GroupManagementProps) {
  const [selectedUsersByGroup, setSelectedUsersByGroup] = useState<Record<number, string>>({});
  const assignedUsers = users.filter((user) => user.groupId !== null).length;
  const unassignedUsers = users.length - assignedUsers;

  function updateSelectedUser(groupId: number, userId: string) {
    setSelectedUsersByGroup((current) => ({
      ...current,
      [groupId]: userId,
    }));
  }

  async function handleAssign(group: Group) {
    const selectedUserId = selectedUsersByGroup[group.id];

    if (!selectedUserId) {
      return;
    }

    const user = users.find((currentUser) => currentUser.id === Number(selectedUserId));

    if (!user) {
      return;
    }

    await onAssignUserToGroup(user, group);

    setSelectedUsersByGroup((current) => ({
      ...current,
      [group.id]: "",
    }));
  }

  return (
    <section className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Total groups" value={groups.length} helper="All academic groups stored in the backend" />
        <StatCard label="Assigned members" value={assignedUsers} helper="Users already connected to a group" />
        <StatCard label="Unassigned users" value={unassignedUsers} helper="Users that are not assigned to any group yet" />
      </div>

      <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-xl shadow-slate-950/30 backdrop-blur sm:p-6">
        <div className="flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">Group Management</h2>
            <p className="mt-1 text-sm text-slate-300">
              Create, edit, and remove project or class groups connected to the backend API.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenCreateGroup}
            className="inline-flex items-center justify-center rounded-full bg-cyan-300 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200"
          >
            + Add Group
          </button>
        </div>

        {isLoading ? (
          <div className="mt-5 rounded-3xl border border-white/10 bg-slate-900/70 p-6 text-sm text-slate-300">
            Loading groups from the backend...
          </div>
        ) : null}

        {!isLoading && error ? (
          <div className="mt-5 rounded-3xl border border-rose-400/20 bg-rose-400/10 p-6 text-sm text-rose-100">
            {error}
          </div>
        ) : null}

        {!isLoading && !error && groups.length === 0 ? (
          <div className="mt-5 rounded-3xl border border-white/10 bg-slate-900/70 p-6 text-sm text-slate-300">
            No groups found yet. Create the first one to start organizing task ownership.
          </div>
        ) : null}

        {!isLoading && !error ? (
          <div className="mt-5 grid gap-4">
            {groups.map((group) => {
              const members = users.filter((user) => user.groupId === group.id);
              const availableUsers = users.filter((user) => user.groupId !== group.id);

              return (
                <article
                  key={group.id}
                  className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 transition hover:-translate-y-0.5 hover:border-cyan-300/30"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="space-y-4">
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-lg font-semibold text-white">{group.name}</h3>
                          <span className="inline-flex rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-100">
                            Group #{group.id}
                          </span>
                          <span className="inline-flex rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-100">
                            {members.length} member{members.length === 1 ? "" : "s"}
                          </span>
                        </div>

                        <p className="text-sm leading-6 text-slate-300">
                          {group.description || "No description has been added for this group yet."}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Members</p>

                        {members.length > 0 ? (
                          <div className="grid gap-2 sm:grid-cols-2">
                            {members.map((member) => (
                              <div
                                key={member.id}
                                className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3"
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div>
                                    <p className="text-sm font-semibold text-white">{member.name}</p>
                                    <p className="mt-1 text-xs text-slate-400">{member.email}</p>
                                  </div>

                                  <button
                                    type="button"
                                    disabled={isAssigningUsers}
                                    onClick={() => void onRemoveUserFromGroup(member)}
                                    className="rounded-full border border-white/15 px-3 py-1 text-xs font-semibold text-slate-200 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
                                  >
                                    Remove
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="rounded-2xl border border-dashed border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-slate-400">
                            No members are assigned to this group yet.
                          </div>
                        )}
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Assign User</p>
                        <div className="flex flex-col gap-3 sm:flex-row">
                          <select
                            value={selectedUsersByGroup[group.id] ?? ""}
                            onChange={(event) => updateSelectedUser(group.id, event.target.value)}
                            disabled={isAssigningUsers || availableUsers.length === 0}
                            className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <option value="">Select a user</option>
                            {availableUsers.map((user) => (
                              <option key={user.id} value={user.id}>
                                {user.name}
                                {user.groupName ? ` (${user.groupName})` : " (Unassigned)"}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            disabled={isAssigningUsers || !selectedUsersByGroup[group.id]}
                            onClick={() => void handleAssign(group)}
                            className="rounded-full bg-cyan-300 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {isAssigningUsers ? "Saving..." : "Assign User"}
                          </button>
                        </div>
                        {availableUsers.length === 0 ? (
                          <p className="text-sm text-slate-400">All available users are already assigned to this group.</p>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => onEditGroup(group)}
                        className="rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-white/10"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void onDeleteGroup(group)}
                        className="rounded-full border border-rose-400/30 bg-rose-400/10 px-4 py-2 text-sm font-semibold text-rose-100 hover:bg-rose-400/20"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : null}
      </div>
    </section>
  );
}
