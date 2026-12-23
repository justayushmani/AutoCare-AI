import { useState } from "react";
import { Lock, ShieldCheck, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";

export function AuthGateModal() {
  const { authModalOpen, setAuthModalOpen, login, authSupported } = useAuth();
  const toast = useToast();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!authModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!authSupported) {
      setError(
        "This backend URL does not expose /api/auth yet. Redeploy server/ or point VITE_API_BASE_URL to http://localhost:5000."
      );
      return;
    }
    if (!username.trim() || !password) {
      setError("Please enter both username and password.");
      return;
    }

    setSubmitting(true);
    setError("");
    const result = await login({ username: username.trim(), password });
    setSubmitting(false);

    if (result.success) {
      setUsername("");
      setPassword("");
      toast.success("Secure HTTP-only admin session established.");
    } else {
      setError(result.message || "Authentication failed.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="animate-fade-slide w-full max-w-md rounded-2xl border border-slate-800 bg-[#0D1017] p-6 shadow-2xl shadow-black/80">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/10 text-blue-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-100">Admin Session Sign-In</h2>
              <p className="text-xs text-slate-400">
                Required for protected Customer, Contact & Support endpoints
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
            aria-label="Close sign-in modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!authSupported ? (
          <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-200">
            The target backend does not expose <code className="text-amber-100">/api/auth</code>{" "}
            yet (or uses wildcard CORS). Deploy the updated <code className="text-amber-100">server/</code>{" "}
            code or set <code className="text-amber-100">VITE_API_BASE_URL=http://localhost:5000</code>{" "}
            in <code className="text-amber-100">client/.env</code>.
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-3 text-xs leading-relaxed text-cyan-200/90">
            Credentials are verified server-side and exchanged for an{" "}
            <span className="font-semibold text-cyan-300">HTTP-only session cookie</span>. No API
            tokens are ever stored in browser storage or client code.
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Admin Username
            </label>
            <input
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter admin username"
              autoFocus
              className="w-full rounded-xl border border-slate-700/80 bg-[#07090D] px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Admin Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full rounded-xl border border-slate-700/80 bg-[#07090D] py-2.5 pl-10 pr-3.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500">
              Validated server-side against <code className="text-slate-400">ADMIN_USERNAME</code>{" "}
              and <code className="text-slate-400">ADMIN_PASSWORD</code> environment variables.
            </p>
          </div>

          {error && (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setAuthModalOpen(false)}
              className="rounded-xl border border-slate-700 bg-slate-800/70 px-4 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:brightness-110 disabled:opacity-60"
            >
              {submitting ? "Verifying..." : "Establish Secure Session"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AuthGateModal;
