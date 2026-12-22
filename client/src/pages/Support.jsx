import { useCallback, useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  LifeBuoy,
  MessageSquareText,
  Phone,
  RefreshCw,
  Send
} from "lucide-react";
import * as supportService from "../services/supportService.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import Loading from "../components/common/Loading.jsx";
import ErrorState from "../components/common/ErrorState.jsx";
import StatusBadge from "../components/common/StatusBadge.jsx";
import { formatDateTime } from "../utils/dateUtils.js";
import { extractApiError, isValidPhone, normalizePhone } from "../utils/validation.js";

const PRIORITIES = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" }
];

export function Support() {
  const { refreshNotifications } = useOutletContext() || {};
  const { authenticated, checkingSession, setAuthModalOpen } = useAuth();
  const toast = useToast();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAuthError, setIsAuthError] = useState(false);

  const [priorityFilter, setPriorityFilter] = useState("all");
  const [selectedTicket, setSelectedTicket] = useState(null);

  // Escalation form state
  const [form, setForm] = useState({
    phone_number: "",
    customer_name: "",
    priority: "medium",
    reason: "",
    conversation_summary: ""
  });
  const [submitting, setSubmitting] = useState(false);
  const [lastCreated, setLastCreated] = useState(null);

  const loadSupportRequests = useCallback(async () => {
    if (!authenticated) {
      setLoading(false);
      setIsAuthError(true);
      setError("Admin authentication is required to access /api/support.");
      return;
    }

    setLoading(true);
    setError(null);
    setIsAuthError(false);

    try {
      const res = await supportService.getSupportRequests();
      const list = Array.isArray(res?.requests) ? res.requests : [];
      setRequests(list);
      setSelectedTicket((prev) =>
        prev ? list.find((r) => r.ticket_id === prev.ticket_id) || list[0] || null : list[0] || null
      );
    } catch (err) {
      setIsAuthError(err?.response?.status === 401);
      setError(extractApiError(err, "Unable to load support escalations"));
    } finally {
      setLoading(false);
    }
  }, [authenticated]);

  useEffect(() => {
    if (!checkingSession) {
      loadSupportRequests();
    }
  }, [checkingSession, loadSupportRequests]);

  const handleSubmitEscalation = async (e) => {
    e.preventDefault();
    if (!authenticated) {
      setAuthModalOpen(true);
      return;
    }

    const cleanedPhone = normalizePhone(form.phone_number);
    if (!isValidPhone(cleanedPhone)) {
      toast.error("Please enter a valid phone number (8–15 digits).");
      return;
    }
    if (!form.reason.trim()) {
      toast.error("Escalation reason is required.");
      return;
    }
    if (!form.conversation_summary.trim()) {
      toast.error("Conversation summary is required.");
      return;
    }

    setSubmitting(true);
    setLastCreated(null);
    try {
      const res = await supportService.createSupportEscalation({
        phone_number: cleanedPhone,
        customer_name: form.customer_name.trim(),
        reason: form.reason.trim(),
        conversation_summary: form.conversation_summary.trim(),
        priority: form.priority
      });

      setLastCreated(res);
      toast.success(`Support ticket ${res.ticket_id} created (${res.status}).`);
      setForm({
        phone_number: "",
        customer_name: "",
        priority: "medium",
        reason: "",
        conversation_summary: ""
      });
      await loadSupportRequests();
      if (refreshNotifications) refreshNotifications();
    } catch (err) {
      toast.error(extractApiError(err, "Failed to create support request"));
    } finally {
      setSubmitting(false);
    }
  };

  const priorityCounts = useMemo(() => {
    return requests.reduce(
      (acc, r) => {
        const p = String(r.priority || "").toLowerCase();
        if (p === "high" || p === "medium" || p === "low") acc[p] += 1;
        return acc;
      },
      { high: 0, medium: 0, low: 0 }
    );
  }, [requests]);

  const filteredRequests = useMemo(() => {
    const list = [...requests].reverse();
    if (priorityFilter === "all") return list;
    return list.filter((r) => r.priority === priorityFilter);
  }, [requests, priorityFilter]);

  return (
    <div className="space-y-6">
      {/* Priority Overview */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800/90 bg-[#0D1017] p-4">
          <p className="text-xs text-slate-400">Total Escalations</p>
          <p className="mt-2 text-2xl font-bold text-slate-100">
            {authenticated && !error ? requests.length : "—"}
          </p>
        </div>
        <div className="rounded-2xl border border-rose-500/25 bg-[#0D1017] p-4">
          <p className="text-xs text-rose-300">High Priority</p>
          <p className="mt-2 text-2xl font-bold text-rose-400">
            {authenticated && !error ? priorityCounts.high : "—"}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-500/25 bg-[#0D1017] p-4">
          <p className="text-xs text-amber-300">Medium Priority</p>
          <p className="mt-2 text-2xl font-bold text-amber-400">
            {authenticated && !error ? priorityCounts.medium : "—"}
          </p>
        </div>
        <div className="rounded-2xl border border-cyan-500/25 bg-[#0D1017] p-4">
          <p className="text-xs text-cyan-300">Low Priority</p>
          <p className="mt-2 text-2xl font-bold text-cyan-400">
            {authenticated && !error ? priorityCounts.low : "—"}
          </p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Escalation Form */}
        <div className="rounded-2xl border border-slate-800/90 bg-[#0D1017] p-5 sm:p-6 xl:col-span-5">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              Create Human Support Escalation
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Submits directly to <code className="text-slate-300">POST /api/support/escalate</code>
          </p>

          <form onSubmit={handleSubmitEscalation} className="mt-4 space-y-3.5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-slate-300">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={form.phone_number}
                  onChange={(e) => setForm((p) => ({ ...p, phone_number: e.target.value }))}
                  placeholder="+919876543210"
                  className="w-full rounded-xl border border-slate-700 bg-[#07090D] px-3 py-2 text-sm text-slate-100 outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-300">Customer Name</label>
                <input
                  type="text"
                  value={form.customer_name}
                  onChange={(e) => setForm((p) => ({ ...p, customer_name: e.target.value }))}
                  placeholder="Optional (defaults to Unknown)"
                  className="w-full rounded-xl border border-slate-700 bg-[#07090D] px-3 py-2 text-sm text-slate-100 outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-300">Priority *</label>
              <div className="grid grid-cols-3 gap-2">
                {PRIORITIES.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, priority: p.value }))}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      form.priority === p.value
                        ? "border-cyan-400 bg-blue-600/20 text-cyan-200"
                        : "border-slate-800 bg-[#07090D] text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-300">Escalation Reason *</label>
              <input
                type="text"
                required
                value={form.reason}
                onChange={(e) => setForm((p) => ({ ...p, reason: e.target.value }))}
                placeholder="e.g. Check-engine light persists after service"
                className="w-full rounded-xl border border-slate-700 bg-[#07090D] px-3 py-2 text-sm text-slate-100 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-300">Conversation Summary *</label>
              <textarea
                rows={4}
                required
                value={form.conversation_summary}
                onChange={(e) =>
                  setForm((p) => ({ ...p, conversation_summary: e.target.value }))
                }
                placeholder="Provide full call or customer issue context for the human advisor..."
                className="w-full rounded-xl border border-slate-700 bg-[#07090D] px-3 py-2 text-sm text-slate-100 outline-none focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/20 hover:brightness-110 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting ? "Creating Support Ticket..." : "Escalate to Human Support"}
            </button>
          </form>

          {lastCreated?.ticket_id && (
            <div className="animate-fade-slide mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs">
              <div className="flex items-center gap-2 font-semibold text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                Escalation Created
              </div>
              <p className="mt-1 font-mono text-[11px] text-slate-200">{lastCreated.ticket_id}</p>
              <p className="mt-0.5 text-slate-400">Status: {lastCreated.status}</p>
            </div>
          )}
        </div>

        {/* Support Ticket List + Details */}
        <div className="space-y-5 xl:col-span-7">
          <div className="rounded-2xl border border-slate-800/90 bg-[#0D1017] p-5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-100">Support Requests</h2>
                <p className="text-xs text-slate-400">
                  Live tickets stored in <code className="text-slate-300">GET /api/support</code>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {["all", "high", "medium", "low"].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setPriorityFilter(lvl)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium capitalize transition ${
                      priorityFilter === lvl
                        ? "bg-blue-600 text-white"
                        : "border border-slate-800 bg-[#090C11] text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={loadSupportRequests}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#090C11] px-2.5 py-1 text-xs text-slate-300 hover:border-slate-700"
                >
                  <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
                  Refresh
                </button>
              </div>
            </div>

            <div className="mt-4">
              {loading ? (
                <Loading label="Loading support tickets..." rows={4} />
              ) : error ? (
                <ErrorState
                  title={isAuthError ? "Admin sign-in required" : "Unable to load support requests"}
                  message={error}
                  isAuthError={isAuthError}
                  onAuthenticate={() => setAuthModalOpen(true)}
                  onRetry={loadSupportRequests}
                />
              ) : filteredRequests.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-800 p-10 text-center">
                  <LifeBuoy className="mx-auto h-8 w-8 text-slate-600" />
                  <p className="mt-2 text-sm font-medium text-slate-300">
                    No support requests in queue
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Escalations from the AI Voice Agent or the form will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredRequests.map((ticket) => {
                    const isSelected = selectedTicket?.ticket_id === ticket.ticket_id;
                    return (
                      <button
                        key={ticket.ticket_id}
                        type="button"
                        onClick={() => setSelectedTicket(ticket)}
                        className={`w-full rounded-xl border p-4 text-left transition ${
                          isSelected
                            ? "border-cyan-500/50 bg-blue-600/10"
                            : "border-slate-800/80 bg-[#090C11] hover:border-slate-700"
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-slate-100">{ticket.reason}</p>
                            <p className="mt-0.5 text-xs text-slate-400">
                              {ticket.customer_name || "Unknown"} · {ticket.phone_number}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <StatusBadge status={ticket.priority.toUpperCase()} variant={ticket.priority} />
                            <StatusBadge status={ticket.status} dot />
                          </div>
                        </div>
                        <p className="mt-2 line-clamp-2 text-xs text-slate-400">
                          {ticket.conversation_summary}
                        </p>
                        <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500">
                          <span className="font-mono">{ticket.ticket_id}</span>
                          <span>{formatDateTime(ticket.created_at)}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Selected Ticket Escalation Details */}
          {selectedTicket && !error && (
            <div className="rounded-2xl border border-slate-800/90 bg-[#0D1017] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <MessageSquareText className="h-4 w-4 text-cyan-400" />
                  <h3 className="text-sm font-semibold text-slate-100">Escalation Ticket Details</h3>
                </div>
                <span className="font-mono text-xs text-cyan-300">{selectedTicket.ticket_id}</span>
              </div>

              <div className="mt-4 grid gap-3 text-xs sm:grid-cols-3">
                <div>
                  <p className="text-slate-500">Customer</p>
                  <p className="mt-0.5 font-medium text-slate-100">
                    {selectedTicket.customer_name || "Unknown"}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Phone</p>
                  <p className="mt-0.5 inline-flex items-center gap-1 font-mono text-slate-200">
                    <Phone className="h-3 w-3 text-cyan-400" />
                    {selectedTicket.phone_number}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Priority &amp; Status</p>
                  <div className="mt-0.5 flex gap-1.5">
                    <StatusBadge
                      status={selectedTicket.priority.toUpperCase()}
                      variant={selectedTicket.priority}
                    />
                    <StatusBadge status={selectedTicket.status} dot />
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-slate-800 bg-[#090C11] p-3.5 text-xs">
                <p className="font-semibold text-slate-300">Issue &amp; Conversation Summary</p>
                <p className="mt-1.5 font-medium text-slate-200">{selectedTicket.reason}</p>
                <p className="mt-2 leading-relaxed text-slate-400">
                  {selectedTicket.conversation_summary}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Support;
