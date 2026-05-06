import type { Task } from "../types/tasks";

type TaskDetailModalProps = {
  isOpen: boolean;
  task: Task | null;
  onClose: () => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
};

export function TaskDetailModal({ isOpen, task, onClose, onEdit, onDelete }: TaskDetailModalProps) {
  if (!isOpen || !task) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content max-w-xl overflow-hidden">
        <div className="relative h-32 gradient-primary">
          <button 
            onClick={onClose}
            className="absolute right-4 top-4 rounded-full bg-white/20 p-2 text-white hover:bg-white/30 transition-colors"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <div className="absolute -bottom-6 left-8 flex h-20 w-20 items-center justify-center rounded-2xl bg-white shadow-large border border-accent/10">
            <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${
              task.priority === "High" ? "bg-red-50 text-red-500" :
              task.priority === "Medium" ? "bg-yellow-50 text-yellow-500" : "bg-green-50 text-green-500"
            }`}>
              <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
          </div>
        </div>

        <div className="px-8 pb-8 pt-10">
          <div className="flex items-center justify-between">
            <span className={`badge ${
              task.status === "Completed" ? "badge-success" : 
              task.status === "In Progress" ? "badge-secondary" : "badge-accent"
            }`}>
              {task.status}
            </span>
            <span className="text-xs font-bold text-text-light uppercase tracking-widest">
              Prioritas {task.priority}
            </span>
          </div>

          <h2 className="mt-4 text-2xl font-bold font-display text-text">{task.title}</h2>
          
          <div className="mt-6 grid grid-cols-2 gap-6 border-y border-accent/10 py-6">
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-text-light/60 uppercase">Tenggat Waktu</p>
              <p className="text-sm font-semibold text-text flex items-center gap-2">
                <svg className="h-4 w-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {task.deadline}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-text-light/60 uppercase">Penanggung Jawab</p>
              <p className="text-sm font-semibold text-text flex items-center gap-2">
                <svg className="h-4 w-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                {task.assignedUserName || "Belum ditugaskan"}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-text-light/60 uppercase">Tingkat Kesulitan</p>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((level) => (
                  <div 
                    key={level}
                    className={`h-1.5 w-6 rounded-full ${level <= task.difficulty ? "bg-primary" : "bg-accent/30"}`}
                  />
                ))}
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-text-light/60 uppercase">Estimasi Waktu</p>
              <p className="text-sm font-semibold text-text">{task.duration} Jam Kerja</p>
            </div>
          </div>

          <div className="mt-6">
            <p className="text-[10px] font-bold text-text-light/60 uppercase mb-2">Deskripsi Tugas</p>
            <div className="rounded-xl bg-background-light p-4 text-sm text-text-light leading-relaxed border border-accent/5">
              {task.description || "Tidak ada deskripsi tambahan untuk tugas ini."}
            </div>
          </div>

          <div className="mt-8 flex gap-3">
            <button 
              onClick={() => {
                onClose();
                onEdit(task);
              }}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-5M16.242 16.242L19.071 13.428a1.414 1.414 0 00-2 2L13.428 19.071m2.814-2.814L19.071 13.428" />
              </svg>
              Edit Tugas
            </button>
            <button 
              onClick={() => {
                onDelete(task);
              }}
              className="btn-ghost border border-red-200 text-red-600 hover:bg-red-50 px-4"
              title="Hapus Tugas"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
            <button onClick={onClose} className="btn-ghost border border-accent px-6">Tutup</button>
          </div>
        </div>
      </div>
    </div>
  );
}
