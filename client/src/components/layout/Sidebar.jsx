import { NavLink } from "react-router-dom";
import {
  Activity,
  Bot,
  CalendarCheck,
  CarFront,
  ChevronLeft,
  ChevronRight,
  Contact,
  LayoutDashboard,
  LifeBuoy,
  Users,
  X
} from "lucide-react";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/bookings", label: "Service Booking", icon: CalendarCheck },
  { to: "/customers", label: "Customers", icon: Users },
  { to: "/support", label: "Support Center", icon: LifeBuoy },
  { to: "/contacts", label: "Contacts (Kipps)", icon: Contact },
  { to: "/voice-agent", label: "AI Voice Agent", icon: Bot },
  { to: "/system-status", label: "System Status", icon: Activity }
];

export function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-slate-800/90 bg-[#0A0D13] transition-all duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } ${collapsed ? "lg:w-20" : "lg:w-64"} w-64`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-4">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-400 text-white shadow-lg shadow-blue-600/25">
              <CarFront className="h-5 w-5" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-bold tracking-tight text-slate-100">
                  AutoCare <span className="text-cyan-400">AI</span>
                </p>
                <p className="truncate text-[10px] font-medium uppercase tracking-wider text-slate-500">
                  Service Automation
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden rounded-lg border border-slate-800 bg-slate-900/70 p-1.5 text-slate-400 transition hover:border-slate-700 hover:text-slate-100 lg:inline-flex"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onCloseMobile}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? "border border-blue-500/30 bg-gradient-to-r from-blue-600/20 to-cyan-500/10 text-cyan-300 shadow-sm shadow-blue-500/10"
                      : "border border-transparent text-slate-400 hover:border-slate-800 hover:bg-slate-800/50 hover:text-slate-100"
                  } ${collapsed ? "lg:justify-center lg:px-2" : ""}`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer Platform Pill */}
        <div className="border-t border-slate-800/80 p-3">
          <div
            className={`rounded-xl border border-slate-800/90 bg-[#0F141E] p-3 ${
              collapsed ? "lg:flex lg:justify-center lg:p-2" : ""
            }`}
          >
            {collapsed ? (
              <Bot className="h-4 w-4 text-cyan-400" />
            ) : (
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-300">Kipps.AI Powered</span>
                  <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-sm shadow-cyan-400" />
                </div>
                <p className="mt-1 text-[11px] leading-snug text-slate-500">
                  Voice Agent &amp; CMS synced via Express API
                </p>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
