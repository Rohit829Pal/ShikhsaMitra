export default function StatCard({ label, value, subtitle, icon: Icon, accent = 'purple' }) {
  const iconBox =
    accent === 'blue'
      ? 'bg-blue-50 text-blue-600 ring-blue-100'
      : accent === 'indigo'
      ? 'bg-indigo-50 text-indigo-600 ring-indigo-100'
      : 'bg-violet-50 text-violet-600 ring-violet-100';

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:border-violet-200 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {value}
          </p>
          {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl ring-1 ${iconBox}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
