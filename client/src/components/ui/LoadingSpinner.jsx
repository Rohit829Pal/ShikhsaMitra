export default function LoadingSpinner({ label = 'Loading ShikshaMitra...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <div className="h-9 w-9 rounded-full border-3 border-violet-200 border-t-violet-600 animate-spin" />
      <p className="text-sm font-medium text-slate-500">{label}</p>
    </div>
  );
}
