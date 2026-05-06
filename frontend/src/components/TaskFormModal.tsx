import { useEffect, useState, type FormEvent } from "react";
import type { BackendTaskStatus, CreateTaskPayload, Task } from "../types/tasks";
import type { User } from "../types/users";

type TaskFormModalProps = {
  isOpen: boolean;
  isSubmitting: boolean;
  mode: "create" | "edit";
  initialTask?: Task | null;
  users: User[];
  onClose: () => void;
  onSubmit: (payload: CreateTaskPayload) => Promise<void>;
  currentMemberId?: number;
  hideAssignment?: boolean;
};

const initialFormState: CreateTaskPayload = {
  title: "",
  description: "",
  deadline: "",
  difficulty: 3,
  duration: 2,
  status: "pending",
  assigned_user_id: null,
};

function toLocalDateTimeValue(dateString: string) {
  const date = new Date(dateString);
  const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return offsetDate.toISOString().slice(0, 16);
}

function mapTaskStatusToBackend(status: Task["status"]): BackendTaskStatus {
  if (status === "Completed") return "done";
  if (status === "In Progress") return "in_progress";
  return "pending";
}

export function TaskFormModal({ isOpen, isSubmitting, mode, initialTask, users, onClose, onSubmit, currentMemberId, hideAssignment }: TaskFormModalProps) {
  const [formData, setFormData] = useState<CreateTaskPayload>(initialFormState);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    if (initialTask) {
      setFormData({
        title: initialTask.title || "",
        description: initialTask.description ?? "",
        deadline: initialTask.deadlineValue ? toLocalDateTimeValue(initialTask.deadlineValue) : "",
        difficulty: initialTask.difficulty || 3,
        duration: initialTask.duration || 2,
        status: initialTask.status ? mapTaskStatusToBackend(initialTask.status) : "pending",
        assigned_user_id: initialTask.assignedUserId ?? currentMemberId ?? null,
        group_id: initialTask.groupId ?? null,
      });
    } else {
      setFormData({
        ...initialFormState,
        assigned_user_id: currentMemberId ?? null,
        group_id: null
      });
    }
  }, [initialTask, isOpen, mode, currentMemberId]);

  if (!isOpen) return null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!formData.deadline) {
      setError("Silakan pilih tenggat waktu.");
      return;
    }
    try {
      await onSubmit({ ...formData, deadline: new Date(formData.deadline).toISOString() });
      setFormData(initialFormState);
      onClose();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Gagal menyimpan tugas");
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content max-w-2xl">
        <div className="modal-header">
          <h2 className="text-2xl font-bold font-display text-text">{mode === "create" ? "Tambah Tugas" : "Edit Tugas"}</h2>
        </div>

        <form className="modal-body space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="input-label">Judul Tugas</label>
              <input
                required
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="input"
                placeholder="Contoh: Laporan Basis Data"
              />
            </div>

            <div>
              <label className="input-label">Deskripsi</label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="input"
                placeholder="Tambahkan detail tugas..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="input-label">Tenggat Waktu</label>
                <input
                  required
                  type="datetime-local"
                  value={formData.deadline}
                  onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="input-label">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as BackendTaskStatus })}
                  className="input"
                >
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Selesai</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="input-label">Kesulitan (1-5)</label>
                <input
                  required
                  min="1"
                  max="5"
                  type="number"
                  value={formData.difficulty}
                  onChange={(e) => setFormData({ ...formData, difficulty: Number(e.target.value) })}
                  className="input"
                />
              </div>
              <div>
                <label className="input-label">Estimasi Durasi (Jam)</label>
                <input
                  required
                  min="1"
                  type="number"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: Number(e.target.value) })}
                  className="input"
                />
              </div>
            </div>

            {!(hideAssignment || (mode === "create" && initialTask?.assignedUserId)) && (
              <div>
                <label className="input-label">Tugaskan Ke (Anggota)</label>
                <select
                  value={formData.assigned_user_id ?? ""}
                  onChange={(e) => setFormData({ ...formData, assigned_user_id: e.target.value ? Number(e.target.value) : null })}
                  className="input"
                >
                  <option value="">-- Tanpa Penugasan --</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.email})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {error && <div className="p-3 rounded-xl bg-red-50 text-xs text-red-600 border border-red-100">{error}</div>}

          <div className="modal-footer pt-4 border-t border-accent/10">
            <button type="button" onClick={onClose} className="btn-ghost">Batal</button>
            <button type="submit" disabled={isSubmitting} className="btn-primary">
              {isSubmitting ? "Menyimpan..." : mode === "create" ? "Simpan Tugas" : "Update Tugas"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
