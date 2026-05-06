import { useEffect, useState, type FormEvent } from "react";
import type { Group, GroupPayload } from "../types/groups";

type GroupFormModalProps = {
  isOpen: boolean;
  isSubmitting: boolean;
  mode: "create" | "edit";
  initialGroup?: Group | null;
  onClose: () => void;
  onSubmit: (payload: GroupPayload) => Promise<void>;
};

const emptyGroup: GroupPayload = {
  name: "",
  description: "",
};

export function GroupFormModal({ isOpen, isSubmitting, mode, initialGroup, onClose, onSubmit }: GroupFormModalProps) {
  const [formData, setFormData] = useState<GroupPayload>(emptyGroup);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    if (mode === "edit" && initialGroup) {
      setFormData({
        name: initialGroup.name,
        description: initialGroup.description ?? "",
      });
    } else {
      setFormData(emptyGroup);
    }
  }, [initialGroup, isOpen, mode]);

  if (!isOpen) return null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      await onSubmit({
        name: formData.name.trim(),
        description: formData.description.trim(),
      });
      setFormData(emptyGroup);
      onClose();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Gagal menyimpan kelompok");
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="text-2xl font-bold font-display text-text">{mode === "create" ? "Buat Kelompok" : "Edit Kelompok"}</h2>
        </div>

        <form className="modal-body space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="input-label">Nama Kelompok</label>
              <input
                required
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input"
                placeholder="Tim Pemrograman Web"
              />
            </div>

            <div>
              <label className="input-label">Deskripsi</label>
              <textarea
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="input"
                placeholder="Deskripsi singkat tentang kelompok"
              />
            </div>
          </div>

          {error && <div className="p-3 rounded-xl bg-red-50 text-xs text-red-600 border border-red-100">{error}</div>}

          <div className="modal-footer pt-4 border-t border-accent/10">
            <button type="button" onClick={onClose} className="btn-ghost">Batal</button>
            <button type="submit" disabled={isSubmitting} className="btn-primary">
              {isSubmitting ? "Menyimpan..." : mode === "create" ? "Simpan Kelompok" : "Update Kelompok"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
