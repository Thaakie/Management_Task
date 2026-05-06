type StatCardProps = {
  label: string;
  value: string | number;
  helper: string;
};

export function StatCard({ label, value, helper }: StatCardProps) {
  return (
    <div className="stat-card">
      <p className="text-[10px] font-bold uppercase tracking-widest text-text-light/60">{label}</p>
      <p className="mt-3 text-4xl font-black text-text font-display leading-tight">{value}</p>
      <p className="mt-2 text-xs text-text-light leading-relaxed">{helper}</p>
    </div>
  );
}
