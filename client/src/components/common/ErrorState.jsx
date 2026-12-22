import { AlertTriangle, Lock, RefreshCw } from "lucide-react";

export function ErrorState({
  title = "Unable to load data",
  message,
  onRetry,
  isAuthError = false,
  onAuthenticate
}) {
  return (
    <div className="rounded-xl border border-rose-500/25 bg-[#130E14] p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2.5 text-rose-400">
            {isAuthError ? <Lock className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100">{title}</h3>
            <p className="mt-1 text-sm text-slate-400">
              {message || "An unexpected error occurred while communicating with the backend."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {isAuthError && onAuthenticate && (
            <button
              type="button"
              onClick={onAuthenticate}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
            >
              <Lock className="h-3.5 w-3.5" />
              Sign In for Protected Access
            </button>
          )}
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default ErrorState;
