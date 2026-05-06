import { useEffect, useState, type FormEvent } from "react";
import type { User, UserPayload } from "../types/users";

type UserFormModalProps = {
  isOpen: boolean;
  isSubmitting: boolean;
  mode: "create" | "edit";
  initialUser?: User | null;
  onClose: () => void;
  onSubmit: (payload: UserPayload) => Promise<void>;
};

const emptyUser: UserPayload = {
  name: "",
  email: "",
  group_id: null,
};

export function UserFormModal({ isOpen, isSubmitting, mode, initialUser, onClose, onSubmit }: UserFormModalProps) {
  const [formData, setFormData] = useState<UserPayload>(emptyUser);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    if (mode === "edit" && initialUser) {
      setFormData({
        name: initialUser.name,
        email: initialUser.email,
        group_id: initialUser.groupId,
      });
    } else {
      setFormData(emptyUser);
    }
  }, [initialUser, isOpen, mode]);

  if (!isOpen) return null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      await onSubmit({
        name: formData.name.trim(),
        email: formData.email.trim(),
        group_id: formData.group_id,
      });
      setFormData(emptyUser);
      onClose();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Gagal menyimpan pengguna");
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="text-2xl font-bold font-display text-text">{mode === "create" ? "Tambah Pengguna" : "Edit Pengguna"}</h2>
        </div>

        <form className="modal-body space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="input-label">Nama Lengkap</label>
              <input
                required
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input"
                placeholder="Budi Santoso"
              />
            </div>

            <div>
              <label className="input-label">Alamat Email</label>
              <input
                required
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="input"
                placeholder="email@contoh.com"
              />
            </div>
          </div>

          {error && <div className="p-3 rounded-xl bg-red-50 text-xs text-red-600 border border-red-100">{error}</div>}

          <div className="modal-footer pt-4 border-t border-accent/10">
            <button type="button" onClick={onClose} className="btn-ghost">Batal</button>
            <button type="submit" disabled={isSubmitting} className="btn-primary">
              {isSubmitting ? "Menyimpan..." : mode === "create" ? "Simpan Pengguna" : "Update Pengguna"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
