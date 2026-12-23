import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  Lock,
  LogOut,
  Menu,
  ShieldCheck,
  UserCheck,
  CalendarClock,
  LifeBuoy
} from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";

export function Navbar({ pageMeta, onOpenMobileMenu, notifications = [] }) {
  const { user, authenticated, checkingSession, setAuthModalOpen, logout } = useAuth();
  const toast = useToast();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    setProfileOpen(false);
    toast.info("Signed out of admin session.");
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-800/80 bg-[#090C11]/90 px-4 backdrop-blur-md sm:px-6">
      {/* Left: Mobile trigger + Page Heading */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:bg-slate-800 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold text-slate-100 sm:text-lg">
            {pageMeta.title}
          </h1>
          <p className="hidden truncate text-xs text-slate-400 sm:block">{pageMeta.subtitle}</p>
        </div>
      </div>

      {/* Right: Notifications & Profile/Auth */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Notification Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative rounded-xl border border-slate-800 bg-[#0E131D] p-2.5 text-slate-300 transition hover:border-slate-700 hover:text-slate-100"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {notifications.length > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400" />
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="animate-fade-slide absolute right-0 mt-2 w-80 rounded-2xl border border-slate-800 bg-[#0D1017] p-3 shadow-2xl shadow-black/70">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                <span className="text-xs font-semibold text-slate-200">Live Activity Feed</span>
                <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-400">
                  {notifications.length} items
                </span>
              </div>

              <div className="mt-2 max-h-72 space-y-1.5 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-500">
                    No active booking or support alerts yet.
                  </p>
                ) : (
                  notifications.map((item) => (
                    <Link
                      key={item.id}
                      to={item.to}
                      onClick={() => setNotifOpen(false)}
                      className="flex items-start gap-2.5 rounded-xl p-2 transition hover:bg-slate-800/60"
                    >
                      <div className="mt-0.5 rounded-lg bg-blue-500/10 p-1.5 text-cyan-400">
                        {item.kind === "support" ? (
                          <LifeBuoy className="h-3.5 w-3.5" />
                        ) : (
                          <CalendarClock className="h-3.5 w-3.5" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-slate-200">{item.title}</p>
                        <p className="truncate text-[11px] text-slate-400">{item.detail}</p>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile / Session Dropdown */}
        <div className="relative" ref={profileRef}>
          {checkingSession ? (
            <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#0E131D] px-3 py-2 text-xs text-slate-400">
              <span className="h-3 w-3 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
              <span className="hidden sm:inline">Session...</span>
            </div>
          ) : authenticated ? (
            <button
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-[#0E161A] px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-emerald-500/40"
            >
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span className="hidden sm:inline">{user?.username || "Admin"}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-blue-500/35 bg-blue-600/15 px-3 py-2 text-xs font-semibold text-blue-300 transition hover:bg-blue-600/25"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Admin Sign In</span>
            </button>
          )}

          {profileOpen && authenticated && (
            <div className="animate-fade-slide absolute right-0 mt-2 w-60 rounded-2xl border border-slate-800 bg-[#0D1017] p-3 shadow-2xl shadow-black/70">
              <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/15 text-blue-400">
                  <UserCheck className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-100">
                    {user?.username || "admin"}
                  </p>
                  <p className="text-[11px] text-emerald-400">HTTP-only Session Active</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-500/10"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
