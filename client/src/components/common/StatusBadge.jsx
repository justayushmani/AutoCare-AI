const VARIANT_CLASSES = {
  booked: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  connected: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  pending: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  medium: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  high: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  error: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  offline: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  low: "border-cyan-500/30 bg-cyan-500/10 text-cyan-300",
  info: "border-blue-500/30 bg-blue-500/10 text-blue-300",
  neutral: "border-slate-700 bg-slate-800/80 text-slate-300"
};

export function StatusBadge({ status, variant, dot = false }) {
  const normalized = (variant || String(status || "")).toLowerCase();
  let style = VARIANT_CLASSES.neutral;

  if (VARIANT_CLASSES[normalized]) {
    style = VARIANT_CLASSES[normalized];
  } else if (normalized.includes("book") || normalized.includes("ok") || normalized.includes("online")) {
    style = VARIANT_CLASSES.booked;
  } else if (normalized.includes("pend") || normalized.includes("warn")) {
    style = VARIANT_CLASSES.pending;
  } else if (normalized.includes("fail") || normalized.includes("err") || normalized.includes("unavail")) {
    style = VARIANT_CLASSES.error;
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${style}`}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {status}
    </span>
  );
}

export default StatusBadge;
