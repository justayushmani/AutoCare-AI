export function Loading({ label = "Loading data...", rows = 3 }) {
  return (
    <div className="space-y-4 rounded-xl border border-slate-800/80 bg-[#0D1017] p-5">
      <div className="flex items-center gap-3">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
        <span className="text-sm font-medium text-slate-300">{label}</span>
      </div>
      <div className="space-y-2.5">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="h-10 animate-pulse rounded-lg bg-slate-800/60"
            style={{ opacity: 1 - i * 0.15 }}
          />
        ))}
      </div>
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="h-28 animate-pulse rounded-xl border border-slate-800/80 bg-[#0D1017] p-5">
      <div className="h-3.5 w-24 rounded bg-slate-800" />
      <div className="mt-4 h-7 w-16 rounded bg-slate-800" />
      <div className="mt-3 h-3 w-32 rounded bg-slate-800/70" />
    </div>
  );
}

export default Loading;
