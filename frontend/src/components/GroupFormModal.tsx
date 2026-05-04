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

export function GroupFormModal({
  isOpen,
  isSubmitting,
  mode,
  initialGroup,
  onClose,
  onSubmit,
}: GroupFormModalProps) {
  const [formData, setFormData] = useState<GroupPayload>(emptyGroup);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (mode === "edit" && initialGroup) {
      setFormData({
        name: initialGroup.name,
        description: initialGroup.description ?? "",
      });
      return;
    }

    setFormData(emptyGroup);
  }, [initialGroup, isOpen, mode]);

  if (!isOpen) {
    return null;
  }

  function handleChange(field: keyof GroupPayload, value: string) {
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
        description: formData.description.trim(),
      });
      setFormData(emptyGroup);
      onClose();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Failed to save group");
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
            <h2 className="text-2xl font-bold text-white">{mode === "create" ? "Create Group" : "Edit Group"}</h2>
            <p className="mt-1 text-sm text-slate-300">
              Organize academic work into project or class groups.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="rounded-full border border-white/15 px-3 py-1.5 text-sm font-medium text-slate-200 hover:bg-white/10"
          >
            Close
          </button>
        </div>

        <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
          <label>
            <span className="mb-2 block text-sm font-medium text-slate-200">Group Name</span>
            <input
              required
              type="text"
              value={formData.name}
              onChange={(event) => handleChange("name", event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white placeholder:text-slate-500"
              placeholder="Web Programming Team"
            />
          </label>

          <label>
            <span className="mb-2 block text-sm font-medium text-slate-200">Description</span>
            <textarea
              rows={4}
              value={formData.description}
              onChange={(event) => handleChange("description", event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white placeholder:text-slate-500"
              placeholder="Short description about the group"
            />
          </label>

          {error ? (
            <div className="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
              {error}
            </div>
          ) : null}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-slate-200 hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-full bg-cyan-300 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? "Saving..." : mode === "create" ? "Save Group" : "Update Group"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
