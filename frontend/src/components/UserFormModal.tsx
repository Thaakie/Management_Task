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
    if (!isOpen) {
      return;
    }

    if (mode === "edit" && initialUser) {
      setFormData({
        name: initialUser.name,
        email: initialUser.email,
        group_id: initialUser.groupId,
      });
      return;
    }

    setFormData(emptyUser);
  }, [initialUser, isOpen, mode]);

  if (!isOpen) {
    return null;
  }

  function handleChange(field: keyof UserPayload, value: string | number | null) {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));
  }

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

  function handleClose() {
    setError("");
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 px-4 py-6 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-[2rem] border border-white/10 bg-slate-900 p-6 shadow-2xl shadow-slate-950/50 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white">{mode === "create" ? "Tambah Pengguna" : "Edit Pengguna"}</h2>
            <p className="mt-1 text-sm text-slate-300">Tambahkan atau edit anggota kelompok.</p>
          </div>

          <button type="button" onClick={handleClose} className="rounded-full border border-white/15 px-3 py-1.5 text-sm font-medium text-slate-200 hover:bg-white/10">
            Tutup
          </button>
        </div>

        <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
          <label>
            <span className="mb-2 block text-sm font-medium text-slate-200">Nama</span>
            <input
              required
              type="text"
              value={formData.name}
              onChange={(event) => handleChange("name", event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white placeholder:text-slate-500"
              placeholder="Nama pengguna"
            />
          </label>

          <label>
            <span className="mb-2 block text-sm font-medium text-slate-200">Email</span>
            <input
              required
              type="email"
              value={formData.email}
              onChange={(event) => handleChange("email", event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white placeholder:text-slate-500"
              placeholder="email@contoh.com"
            />
          </label>

          {error ? <div className="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">{error}</div> : null}

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={handleClose} className="rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-slate-200 hover:bg-white/10">
              Batal
            </button>
            <button type="submit" disabled={isSubmitting} className="rounded-full bg-cyan-300 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-70">
              {isSubmitting ? "Menyimpan..." : mode === "create" ? "Simpan Pengguna" : "Perbarui Pengguna"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
