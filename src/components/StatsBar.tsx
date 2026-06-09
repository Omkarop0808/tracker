export default function StatsBar({ stats }: { stats: any }) {
  if (!stats) return null;
  
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
      {Object.entries(stats).map(([label, count]) => (
        <div key={label} className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-slate-800">{count as number}</span>
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wider mt-1">{label}</span>
        </div>
      ))}
    </div>
  );
}
