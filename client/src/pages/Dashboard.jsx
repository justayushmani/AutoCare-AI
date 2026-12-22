import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  CarFront,
  LifeBuoy,
  Lock,
  RefreshCw,
  Users
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import * as bookingService from "../services/bookingService.js";
import * as customerService from "../services/customerService.js";
import * as supportService from "../services/supportService.js";
import { useAuth } from "../context/AuthContext.jsx";
import { CardSkeleton, Loading } from "../components/common/Loading.jsx";
import ErrorState from "../components/common/ErrorState.jsx";
import StatusBadge from "../components/common/StatusBadge.jsx";
import {
  PREDEFINED_SLOTS,
  formatDateReadable,
  formatDateTime,
  getTodayDateString,
  isSundayDate
} from "../utils/dateUtils.js";
import { extractApiError } from "../utils/validation.js";

export function Dashboard() {
  const { authenticated, checkingSession, setAuthModalOpen } = useAuth();
  const todayStr = getTodayDateString();
  const todayIsSunday = isSundayDate(todayStr);

  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState([]);
  const [bookingsError, setBookingsError] = useState(null);

  const [slots, setSlots] = useState([]);
  const [slotsError, setSlotsError] = useState(null);

  const [customersState, setCustomersState] = useState({
    total: null,
    items: [],
    error: null,
    authRequired: false
  });

  const [supportState, setSupportState] = useState({
    total: null,
    requests: [],
    error: null,
    authRequired: false
  });

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setBookingsError(null);
    setSlotsError(null);

    const [bookingsRes, slotsRes] = await Promise.allSettled([
      bookingService.getAllBookings(),
      bookingService.getAvailableSlots(todayStr)
    ]);

    if (bookingsRes.status === "fulfilled") {
      setBookings(Array.isArray(bookingsRes.value?.data) ? bookingsRes.value.data : []);
    } else {
      setBookingsError(extractApiError(bookingsRes.reason, "Failed to load bookings"));
    }

    if (slotsRes.status === "fulfilled") {
      setSlots(
        Array.isArray(slotsRes.value?.available_slots) ? slotsRes.value.available_slots : []
      );
    } else {
      setSlotsError(extractApiError(slotsRes.reason, "Failed to load slots"));
    }

    if (authenticated) {
      const [custRes, supRes] = await Promise.allSettled([
        customerService.listCustomers(),
        supportService.getSupportRequests()
      ]);

      if (custRes.status === "fulfilled") {
        setCustomersState({
          total: custRes.value?.total ?? custRes.value?.customers?.length ?? 0,
          items: Array.isArray(custRes.value?.customers) ? custRes.value.customers : [],
          error: null,
          authRequired: false
        });
      } else {
        setCustomersState({
          total: null,
          items: [],
          error: extractApiError(custRes.reason, "Unable to fetch customers"),
          authRequired: custRes.reason?.response?.status === 401
        });
      }

      if (supRes.status === "fulfilled") {
        const reqs = Array.isArray(supRes.value?.requests) ? supRes.value.requests : [];
        setSupportState({
          total: supRes.value?.total ?? reqs.length,
          requests: reqs,
          error: null,
          authRequired: false
        });
      } else {
        setSupportState({
          total: null,
          requests: [],
          error: extractApiError(supRes.reason, "Unable to fetch support requests"),
          authRequired: supRes.reason?.response?.status === 401
        });
      }
    } else {
      setCustomersState({ total: null, items: [], error: null, authRequired: true });
      setSupportState({ total: null, requests: [], error: null, authRequired: true });
    }

    setLoading(false);
  }, [authenticated, todayStr]);

  useEffect(() => {
    if (!checkingSession) {
      fetchDashboardData();
    }
  }, [checkingSession, fetchDashboardData]);

  const pendingSupportCount = useMemo(() => {
    if (supportState.total === null) return null;
    return supportState.requests.filter(
      (r) => String(r.status || "").toLowerCase() === "pending"
    ).length;
  }, [supportState]);

  const recentBookings = useMemo(() => {
    return [...bookings]
      .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
      .slice(0, 6);
  }, [bookings]);

  const recentCustomers = useMemo(() => {
    return [...customersState.items]
      .sort(
        (a, b) =>
          new Date(b.updated_at || b.created_at || 0) -
          new Date(a.updated_at || a.created_at || 0)
      )
      .slice(0, 5);
  }, [customersState.items]);

  const slotChartData = useMemo(() => {
    if (slotsError) return [];
    const bookedToday = new Set(
      bookings
        .filter((b) => b.date === todayStr && b.status === "BOOKED")
        .map((b) => b.time)
    );
    return PREDEFINED_SLOTS.map((slot) => ({
      slot: slot.replace(":00 ", " "),
      Available: !todayIsSunday && slots.includes(slot) ? 1 : 0,
      Booked: bookedToday.has(slot) ? 1 : 0
    }));
  }, [bookings, slots, slotsError, todayIsSunday, todayStr]);

  const bookingStatusSummary = useMemo(() => {
    const counts = bookings.reduce((acc, b) => {
      const key = b.status || "UNKNOWN";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts);
  }, [bookings]);

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-cyan-400">
            Live Workshop Overview
          </p>
          <p className="mt-0.5 text-sm text-slate-400">
            Real-time metrics synced directly from Express API &amp; Kipps.AI Contacts
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={fetchDashboardData}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-[#0D1017] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-slate-700 hover:bg-slate-800/80 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh Metrics
          </button>
          <Link
            to="/bookings"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:brightness-110"
          >
            <CalendarCheck className="h-3.5 w-3.5" />
            New Booking
          </Link>
        </div>
      </div>

      {/* Protected Data Auth Prompt */}
      {!checkingSession && !authenticated && (
        <div className="flex flex-col gap-3 rounded-2xl border border-blue-500/25 bg-blue-500/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-2 text-blue-400">
              <Lock className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-100">
                Sign in to unlock protected Customer &amp; Support metrics
              </p>
              <p className="text-xs text-slate-400">
                <code className="text-slate-300">/api/customers</code> and{" "}
                <code className="text-slate-300">/api/support</code> require an authenticated admin
                session via HTTP-only cookie.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="shrink-0 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
          >
            Admin Sign In
          </button>
        </div>
      )}

      {/* KPI Cards */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {/* Total Customers */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#0D1017] p-5 transition hover:border-slate-700">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Total Customers</span>
              <div className="rounded-lg bg-blue-500/10 p-2 text-blue-400">
                <Users className="h-4 w-4" />
              </div>
            </div>
            {customersState.authRequired ? (
              <div className="mt-3">
                <p className="text-sm font-semibold text-slate-300">Unavailable</p>
                <p className="mt-1 text-xs text-slate-500">Admin sign-in required</p>
              </div>
            ) : customersState.error ? (
              <div className="mt-3">
                <p className="text-sm font-semibold text-rose-400">Unavailable</p>
                <p className="mt-1 truncate text-xs text-slate-500" title={customersState.error}>
                  {customersState.error}
                </p>
              </div>
            ) : (
              <>
                <p className="mt-3 text-3xl font-bold text-slate-100">{customersState.total}</p>
                <p className="mt-1 text-xs text-slate-500">Synced from Kipps.AI Contacts</p>
              </>
            )}
          </div>

          {/* Total Service Bookings */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#0D1017] p-5 transition hover:border-slate-700">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Total Service Bookings</span>
              <div className="rounded-lg bg-cyan-500/10 p-2 text-cyan-400">
                <CalendarCheck className="h-4 w-4" />
              </div>
            </div>
            {bookingsError ? (
              <div className="mt-3">
                <p className="text-sm font-semibold text-rose-400">Unavailable</p>
                <p className="mt-1 truncate text-xs text-slate-500">{bookingsError}</p>
              </div>
            ) : (
              <>
                <p className="mt-3 text-3xl font-bold text-slate-100">{bookings.length}</p>
                <p className="mt-1 text-xs text-slate-500">Active in-memory booking records</p>
              </>
            )}
          </div>

          {/* Available Service Slots Today */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#0D1017] p-5 transition hover:border-slate-700">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Available Slots Today</span>
              <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-400">
                <CalendarClock className="h-4 w-4" />
              </div>
            </div>
            {slotsError ? (
              <div className="mt-3">
                <p className="text-sm font-semibold text-rose-400">Unavailable</p>
                <p className="mt-1 truncate text-xs text-slate-500">{slotsError}</p>
              </div>
            ) : (
              <>
                <p className="mt-3 text-3xl font-bold text-slate-100">
                  {todayIsSunday ? 0 : slots.length}
                  <span className="ml-1.5 text-sm font-normal text-slate-500">
                    / {PREDEFINED_SLOTS.length}
                  </span>
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {todayIsSunday
                    ? "Closed on Sundays"
                    : `Open for ${formatDateReadable(todayStr)}`}
                </p>
              </>
            )}
          </div>

          {/* Pending Support Requests */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#0D1017] p-5 transition hover:border-slate-700">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Pending Support Requests</span>
              <div className="rounded-lg bg-amber-500/10 p-2 text-amber-400">
                <LifeBuoy className="h-4 w-4" />
              </div>
            </div>
            {supportState.authRequired ? (
              <div className="mt-3">
                <p className="text-sm font-semibold text-slate-300">Unavailable</p>
                <p className="mt-1 text-xs text-slate-500">Admin sign-in required</p>
              </div>
            ) : supportState.error ? (
              <div className="mt-3">
                <p className="text-sm font-semibold text-rose-400">Unavailable</p>
                <p className="mt-1 truncate text-xs text-slate-500">{supportState.error}</p>
              </div>
            ) : (
              <>
                <p className="mt-3 text-3xl font-bold text-slate-100">{pendingSupportCount}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {supportState.total} total escalations logged
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {/* Charts & Booking Status Overview */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Today's Slot Availability Chart */}
        <div className="rounded-2xl border border-slate-800/90 bg-[#0D1017] p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Daily Service Slot Capacity ({formatDateReadable(todayStr)})
              </h2>
              <p className="text-xs text-slate-400">
                Live breakdown of the 6 predefined service-centre appointment slots
              </p>
            </div>
            <StatusBadge
              status={todayIsSunday ? "Sunday Closed" : `${slots.length} Open`}
              variant={todayIsSunday ? "pending" : "booked"}
            />
          </div>

          {slotsError ? (
            <div className="mt-4">
              <ErrorState
                title="Slot availability unavailable"
                message={slotsError}
                onRetry={fetchDashboardData}
              />
            </div>
          ) : (
            <div className="mt-5 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={slotChartData} barSize={28}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                  <XAxis
                    dataKey="slot"
                    tick={{ fill: "#94A3B8", fontSize: 11 }}
                    axisLine={{ stroke: "#1E293B" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    domain={[0, 1]}
                    ticks={[0, 1]}
                    tick={{ fill: "#64748B", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0D1017",
                      borderColor: "#1E293B",
                      borderRadius: "12px",
                      fontSize: "12px"
                    }}
                  />
                  <Bar dataKey="Available" stackId="a" fill="#22D3EE" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Booked" stackId="a" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Booking Status Overview */}
        <div className="rounded-2xl border border-slate-800/90 bg-[#0D1017] p-5">
          <h2 className="text-sm font-semibold text-slate-100">Booking Status Overview</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Status distribution across current bookings
          </p>

          {bookingsError ? (
            <div className="mt-4">
              <ErrorState title="Bookings unavailable" message={bookingsError} />
            </div>
          ) : bookings.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-800 p-6 text-center">
              <CalendarCheck className="mx-auto h-7 w-7 text-slate-600" />
              <p className="mt-2 text-xs font-medium text-slate-300">No bookings recorded yet</p>
              <p className="mt-1 text-[11px] text-slate-500">
                Create a service booking to see live status breakdowns.
              </p>
              <Link
                to="/bookings"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300"
              >
                Open Service Booking <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {bookingStatusSummary.map(([status, count]) => {
                const pct = Math.round((count / bookings.length) * 100);
                return (
                  <div
                    key={status}
                    className="rounded-xl border border-slate-800/80 bg-[#090C11] p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <StatusBadge status={status} dot />
                      <span className="text-sm font-bold text-slate-100">
                        {count} <span className="text-xs font-normal text-slate-500">({pct}%)</span>
                      </span>
                    </div>
                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent Bookings & Recent Customer Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Bookings */}
        <div className="rounded-2xl border border-slate-800/90 bg-[#0D1017] p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Recent Bookings</h2>
              <p className="text-xs text-slate-400">Latest appointments from /api/bookings</p>
            </div>
            <Link
              to="/bookings"
              className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4">
            {loading ? (
              <Loading label="Loading recent bookings..." rows={3} />
            ) : bookingsError ? (
              <ErrorState title="Unable to load bookings" message={bookingsError} />
            ) : recentBookings.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-800 p-8 text-center text-xs text-slate-500">
                No appointments booked in the current session.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="pb-2.5 font-medium">Phone</th>
                      <th className="pb-2.5 font-medium">Appointment</th>
                      <th className="pb-2.5 font-medium">Follow-up</th>
                      <th className="pb-2.5 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {recentBookings.map((booking) => (
                      <tr key={booking.id} className="hover:bg-slate-800/30">
                        <td className="py-3 font-medium text-slate-200">{booking.phone_number}</td>
                        <td className="py-3 text-slate-300">
                          {booking.date} · {booking.time}
                        </td>
                        <td className="py-3 text-slate-400">{booking.follow_up_date || "—"}</td>
                        <td className="py-3">
                          <StatusBadge status={booking.status} dot />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Recent Customer Activity */}
        <div className="rounded-2xl border border-slate-800/90 bg-[#0D1017] p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Recent Customer Activity</h2>
              <p className="text-xs text-slate-400">
                Recently updated Kipps.AI vehicle owner records
              </p>
            </div>
            <Link
              to="/customers"
              className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300"
            >
              Manage <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4">
            {loading ? (
              <Loading label="Loading customer records..." rows={3} />
            ) : customersState.authRequired ? (
              <ErrorState
                title="Authentication required"
                message="Sign in to view customer records from Kipps.AI."
                isAuthError
                onAuthenticate={() => setAuthModalOpen(true)}
              />
            ) : customersState.error ? (
              <ErrorState
                title="Customer activity unavailable"
                message={customersState.error}
                onRetry={fetchDashboardData}
              />
            ) : recentCustomers.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-800 p-8 text-center text-xs text-slate-500">
                No customers found in Kipps.AI Contacts.
              </div>
            ) : (
              <div className="space-y-2.5">
                {recentCustomers.map((customer) => (
                  <div
                    key={customer.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-[#090C11] p-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
                        <CarFront className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-100">
                          {customer.name}
                        </p>
                        <p className="truncate text-[11px] text-slate-400">
                          {customer.vehicle_model || "No vehicle model"} ·{" "}
                          {customer.phone_number}
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      {customer.service_status ? (
                        <StatusBadge status={customer.service_status} />
                      ) : (
                        <StatusBadge status={customer.tags[0] || "Registered"} variant="info" />
                      )}
                      <p className="mt-1 text-[10px] text-slate-500">
                        {formatDateTime(customer.updated_at || customer.created_at)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
