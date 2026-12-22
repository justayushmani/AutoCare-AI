import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarClock,
  CarFront,
  Gauge,
  Mail,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Tag,
  UserPlus,
  Users,
  X
} from "lucide-react";
import * as customerService from "../services/customerService.js";
import * as bookingService from "../services/bookingService.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import Loading from "../components/common/Loading.jsx";
import ErrorState from "../components/common/ErrorState.jsx";
import StatusBadge from "../components/common/StatusBadge.jsx";
import { formatDateTime } from "../utils/dateUtils.js";
import { extractApiError, isValidEmail, isValidPhone, normalizePhone } from "../utils/validation.js";

const QUICK_TAGS = ["Service Booked", "VIP Customer", "Follow-up Pending", "Service Completed"];

export function Customers() {
  const { authenticated, checkingSession, setAuthModalOpen } = useAuth();
  const toast = useToast();

  const [customers, setCustomers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAuthError, setIsAuthError] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // Direct phone lookup (GET /api/customers/vehicle)
  const [phoneLookupLoading, setPhoneLookupLoading] = useState(false);

  // Tagging state
  const [tagInput, setTagInput] = useState("");
  const [tagging, setTagging] = useState(false);

  // Add customer modal state
  const [addOpen, setAddOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newCustomer, setNewCustomer] = useState({
    first_name: "",
    last_name: "",
    phone_number: "",
    email: "",
    vehicle_model: "",
    vehicle_number: "",
    current_km: ""
  });

  const loadCustomers = useCallback(async () => {
    if (!authenticated) {
      setLoading(false);
      setIsAuthError(true);
      setError("Admin authentication is required to access /api/customers.");
      return;
    }

    setLoading(true);
    setError(null);
    setIsAuthError(false);

    const [custRes, bookRes] = await Promise.allSettled([
      customerService.listCustomers(),
      bookingService.getAllBookings()
    ]);

    if (custRes.status === "fulfilled") {
      const list = Array.isArray(custRes.value?.customers) ? custRes.value.customers : [];
      setCustomers(list);
      setSelectedCustomer((prev) =>
        prev ? list.find((c) => c.phone_number === prev.phone_number) || list[0] || null : list[0] || null
      );
    } else {
      const status = custRes.reason?.response?.status;
      setIsAuthError(status === 401);
      setError(extractApiError(custRes.reason, "Failed to load customers"));
    }

    if (bookRes.status === "fulfilled") {
      setBookings(Array.isArray(bookRes.value?.data) ? bookRes.value.data : []);
    }

    setLoading(false);
  }, [authenticated]);

  useEffect(() => {
    if (!checkingSession) {
      loadCustomers();
    }
  }, [checkingSession, loadCustomers]);

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone_number.toLowerCase().includes(q) ||
        c.vehicle_model.toLowerCase().includes(q) ||
        c.vehicle_number.toLowerCase().includes(q)
    );
  }, [customers, searchQuery]);

  const selectedCustomerBookings = useMemo(() => {
    if (!selectedCustomer) return [];
    return bookings.filter((b) => b.phone_number === selectedCustomer.phone_number);
  }, [bookings, selectedCustomer]);

  const handleExactPhoneLookup = async () => {
    const cleaned = normalizePhone(searchQuery);
    if (!isValidPhone(cleaned)) {
      toast.warning("Enter a valid phone number in the search box to run direct Kipps lookup.");
      return;
    }
    setPhoneLookupLoading(true);
    try {
      const res = await customerService.getCustomerByPhone(cleaned);
      if (res?.found && res?.customer) {
        const matchedFromList = customers.find((c) => c.phone_number === res.customer.phone_number);
        setSelectedCustomer(
          matchedFromList || {
            ...res.customer,
            tags: [],
            service_status: "",
            appointment_date: "",
            appointment_time: ""
          }
        );
        toast.success(`Found customer: ${res.customer.name || cleaned}`);
      } else {
        toast.info("No customer found with that exact phone number.");
      }
    } catch (err) {
      toast.error(extractApiError(err, "Direct customer lookup failed"));
    } finally {
      setPhoneLookupLoading(false);
    }
  };

  const handleCreateCustomer = async (e) => {
    e.preventDefault();
    const cleanedPhone = normalizePhone(newCustomer.phone_number);

    if (!newCustomer.first_name.trim()) {
      toast.error("First name is required.");
      return;
    }
    if (!isValidPhone(cleanedPhone)) {
      toast.error("Enter a valid phone number (8–15 digits).");
      return;
    }
    if (!isValidEmail(newCustomer.email)) {
      toast.error("Enter a valid email address.");
      return;
    }
    if (!newCustomer.vehicle_model.trim() || !newCustomer.vehicle_number.trim()) {
      toast.error("Vehicle model and vehicle number are required.");
      return;
    }
    if (
      newCustomer.current_km === "" ||
      Number.isNaN(Number(newCustomer.current_km)) ||
      Number(newCustomer.current_km) < 0
    ) {
      toast.error("Enter a valid non-negative Current KM value.");
      return;
    }

    setCreating(true);
    try {
      await customerService.createCustomer({
        first_name: newCustomer.first_name.trim(),
        last_name: newCustomer.last_name.trim(),
        phone_number: cleanedPhone,
        email: newCustomer.email.trim(),
        vehicle_model: newCustomer.vehicle_model.trim(),
        vehicle_number: newCustomer.vehicle_number.trim().toUpperCase(),
        current_km: Number(newCustomer.current_km)
      });

      toast.success("Customer saved to Kipps.AI CMS.");
      setAddOpen(false);
      setNewCustomer({
        first_name: "",
        last_name: "",
        phone_number: "",
        email: "",
        vehicle_model: "",
        vehicle_number: "",
        current_km: ""
      });
      await loadCustomers();
    } catch (err) {
      toast.error(extractApiError(err, "Unable to create customer"));
    } finally {
      setCreating(false);
    }
  };

  const handleApplyTag = async (tagToApply) => {
    const cleanTag = (tagToApply || tagInput).trim();
    if (!selectedCustomer?.phone_number || !cleanTag) {
      toast.warning("Select a customer and enter a tag name.");
      return;
    }

    setTagging(true);
    try {
      const res = await customerService.tagCustomer({
        phone_number: selectedCustomer.phone_number,
        tag_name: cleanTag
      });
      toast.success(`Tag "${cleanTag}" applied to ${selectedCustomer.name}`);
      setTagInput("");
      setSelectedCustomer((prev) =>
        prev ? { ...prev, tags: res.tags || [...prev.tags, cleanTag] } : prev
      );
      await loadCustomers();
    } catch (err) {
      toast.error(extractApiError(err, "Unable to apply tag"));
    } finally {
      setTagging(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-2 sm:max-w-lg sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, phone, or vehicle..."
              className="w-full rounded-xl border border-slate-800 bg-[#0D1017] py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-blue-500"
            />
          </div>
          <button
            type="button"
            onClick={handleExactPhoneLookup}
            disabled={!authenticated || phoneLookupLoading || !searchQuery.trim()}
            className="rounded-xl border border-slate-700 bg-[#0D1017] px-3.5 py-2.5 text-xs font-medium text-slate-200 transition hover:border-blue-500/50 disabled:opacity-40"
            title="Run direct backend lookup via GET /api/customers/vehicle"
          >
            {phoneLookupLoading ? "Looking up..." : "Lookup Phone"}
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadCustomers}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-[#0D1017] px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:border-slate-700"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => {
              if (!authenticated) {
                setAuthModalOpen(true);
                return;
              }
              setAddOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/20 hover:brightness-110"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Add Customer
          </button>
        </div>
      </div>

      {/* Main Content */}
      {loading ? (
        <Loading label="Loading customers from Kipps.AI..." rows={5} />
      ) : error ? (
        <ErrorState
          title={isAuthError ? "Admin sign-in required" : "Unable to load customers"}
          message={error}
          isAuthError={isAuthError}
          onAuthenticate={() => setAuthModalOpen(true)}
          onRetry={loadCustomers}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Customer List */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#0D1017] p-5 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-100">
                Registered Customers ({filteredCustomers.length})
              </h2>
              <span className="text-[11px] text-slate-500">Source: /api/customers</span>
            </div>

            {filteredCustomers.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-800 p-10 text-center">
                <Users className="mx-auto h-8 w-8 text-slate-600" />
                <p className="mt-2 text-sm font-medium text-slate-300">No matching customers</p>
                <p className="mt-1 text-xs text-slate-500">
                  Adjust your search query or register a new customer.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredCustomers.map((c) => {
                  const isSelected = selectedCustomer?.phone_number === c.phone_number;
                  return (
                    <button
                      key={c.id || c.phone_number}
                      type="button"
                      onClick={() => setSelectedCustomer(c)}
                      className={`w-full rounded-xl border p-4 text-left transition ${
                        isSelected
                          ? "border-cyan-500/50 bg-blue-600/10"
                          : "border-slate-800/80 bg-[#090C11] hover:border-slate-700"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-slate-100">{c.name}</p>
                          <p className="mt-0.5 text-xs text-slate-400">{c.phone_number}</p>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {c.service_status && <StatusBadge status={c.service_status} dot />}
                          {(c.tags || []).slice(0, 2).map((tag) => (
                            <StatusBadge key={tag} status={tag} variant="info" />
                          ))}
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                        <span className="inline-flex items-center gap-1.5 text-cyan-300">
                          <CarFront className="h-3.5 w-3.5" />
                          {c.vehicle_model || "Vehicle not set"}
                        </span>
                        {c.vehicle_number && <span>Plate: {c.vehicle_number}</span>}
                        {c.current_km !== null && c.current_km !== undefined && (
                          <span>{c.current_km} km</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Customer Inspector & Tagging */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#0D1017] p-5 lg:col-span-5">
            {!selectedCustomer ? (
              <div className="flex h-full min-h-[260px] flex-col items-center justify-center text-center text-xs text-slate-500">
                <Users className="mb-2 h-7 w-7 text-slate-600" />
                Select a customer to view vehicle details, booking records, and CRM tags.
              </div>
            ) : (
              <div className="space-y-5">
                <div className="border-b border-slate-800 pb-4">
                  <h3 className="text-base font-bold text-slate-100">{selectedCustomer.name}</h3>
                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-cyan-400" />
                      {selectedCustomer.phone_number}
                    </span>
                    {selectedCustomer.email && (
                      <span className="inline-flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5 text-blue-400" />
                        {selectedCustomer.email}
                      </span>
                    )}
                  </div>
                </div>

                {/* Vehicle Info */}
                <div className="rounded-xl border border-slate-800/80 bg-[#090C11] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Vehicle Details
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <p className="text-slate-500">Model</p>
                      <p className="mt-0.5 font-semibold text-cyan-300">
                        {selectedCustomer.vehicle_model || "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Registration No.</p>
                      <p className="mt-0.5 font-mono text-slate-100">
                        {selectedCustomer.vehicle_number || "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Odometer</p>
                      <p className="mt-0.5 inline-flex items-center gap-1 text-slate-200">
                        <Gauge className="h-3.5 w-3.5 text-blue-400" />
                        {selectedCustomer.current_km !== null &&
                        selectedCustomer.current_km !== undefined
                          ? `${selectedCustomer.current_km} km`
                          : "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Service Status</p>
                      <div className="mt-0.5">
                        {selectedCustomer.service_status ? (
                          <StatusBadge status={selectedCustomer.service_status} dot />
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Appointment Metadata */}
                <div className="rounded-xl border border-slate-800/80 bg-[#090C11] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Booking Information
                  </p>
                  {selectedCustomer.appointment_date || selectedCustomerBookings.length > 0 ? (
                    <div className="mt-2.5 space-y-2 text-xs">
                      {selectedCustomer.appointment_date && (
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Kipps CMS Appointment</span>
                          <span className="font-medium text-emerald-300">
                            {selectedCustomer.appointment_date} ·{" "}
                            {selectedCustomer.appointment_time}
                          </span>
                        </div>
                      )}
                      {selectedCustomer.follow_up_date && (
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Follow-up Reminder</span>
                          <span className="text-slate-200">{selectedCustomer.follow_up_date}</span>
                        </div>
                      )}
                      {selectedCustomerBookings.map((b) => (
                        <div
                          key={b.id}
                          className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0D1017] px-3 py-2"
                        >
                          <span className="inline-flex items-center gap-1.5 text-slate-200">
                            <CalendarClock className="h-3.5 w-3.5 text-cyan-400" />
                            {b.date} · {b.time}
                          </span>
                          <StatusBadge status={b.status} />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-slate-500">
                      No service booking recorded for this customer.
                    </p>
                  )}
                </div>

                {/* Customer Tags */}
                <div className="rounded-xl border border-slate-800/80 bg-[#090C11] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Kipps.AI CRM Tags
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {(selectedCustomer.tags || []).length === 0 ? (
                      <span className="text-xs text-slate-500">No tags assigned yet.</span>
                    ) : (
                      selectedCustomer.tags.map((tag) => (
                        <StatusBadge key={tag} status={tag} variant="info" />
                      ))
                    )}
                  </div>

                  <div className="mt-3 flex gap-2">
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      placeholder="Add tag (e.g. Service Booked)"
                      className="flex-1 rounded-xl border border-slate-700 bg-[#0D1017] px-3 py-2 text-xs text-slate-100 outline-none focus:border-blue-500"
                    />
                    <button
                      type="button"
                      disabled={tagging || !tagInput.trim()}
                      onClick={() => handleApplyTag()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                    >
                      <Tag className="h-3.5 w-3.5" />
                      Apply
                    </button>
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {QUICK_TAGS.map((qt) => (
                      <button
                        key={qt}
                        type="button"
                        disabled={tagging}
                        onClick={() => handleApplyTag(qt)}
                        className="rounded-lg border border-slate-800 bg-[#0D1017] px-2 py-1 text-[11px] text-slate-400 transition hover:border-cyan-500/40 hover:text-cyan-300"
                      >
                        + {qt}
                      </button>
                    ))}
                  </div>
                </div>

                {selectedCustomer.updated_at && (
                  <p className="text-[11px] text-slate-500">
                    Last updated in Kipps.AI: {formatDateTime(selectedCustomer.updated_at)}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Customer Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="animate-fade-slide w-full max-w-lg rounded-2xl border border-slate-800 bg-[#0D1017] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Plus className="h-5 w-5 text-cyan-400" />
                <h2 className="text-base font-semibold text-slate-100">Add New Customer</h2>
              </div>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCustomer} className="mt-4 space-y-3.5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-slate-300">First Name *</label>
                  <input
                    type="text"
                    required
                    value={newCustomer.first_name}
                    onChange={(e) => setNewCustomer((p) => ({ ...p, first_name: e.target.value }))}
                    className="w-full rounded-xl border border-slate-700 bg-[#07090D] px-3 py-2 text-sm text-slate-100 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-300">Last Name</label>
                  <input
                    type="text"
                    value={newCustomer.last_name}
                    onChange={(e) => setNewCustomer((p) => ({ ...p, last_name: e.target.value }))}
                    className="w-full rounded-xl border border-slate-700 bg-[#07090D] px-3 py-2 text-sm text-slate-100 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-300">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="+919876543210"
                    value={newCustomer.phone_number}
                    onChange={(e) =>
                      setNewCustomer((p) => ({ ...p, phone_number: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-700 bg-[#07090D] px-3 py-2 text-sm text-slate-100 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-300">Email</label>
                  <input
                    type="email"
                    value={newCustomer.email}
                    onChange={(e) => setNewCustomer((p) => ({ ...p, email: e.target.value }))}
                    className="w-full rounded-xl border border-slate-700 bg-[#07090D] px-3 py-2 text-sm text-slate-100 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-300">Vehicle Model *</label>
                  <input
                    type="text"
                    required
                    placeholder="Hyundai Creta"
                    value={newCustomer.vehicle_model}
                    onChange={(e) =>
                      setNewCustomer((p) => ({ ...p, vehicle_model: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-700 bg-[#07090D] px-3 py-2 text-sm text-slate-100 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-300">Vehicle Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="DL01AB1234"
                    value={newCustomer.vehicle_number}
                    onChange={(e) =>
                      setNewCustomer((p) => ({ ...p, vehicle_number: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-700 bg-[#07090D] px-3 py-2 text-sm uppercase text-slate-100 outline-none focus:border-blue-500"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs text-slate-300">Current KM *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="24500"
                    value={newCustomer.current_km}
                    onChange={(e) => setNewCustomer((p) => ({ ...p, current_km: e.target.value }))}
                    className="w-full rounded-xl border border-slate-700 bg-[#07090D] px-3 py-2 text-sm text-slate-100 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="rounded-xl border border-slate-700 bg-slate-800/70 px-4 py-2 text-xs font-medium text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
                >
                  {creating ? "Saving..." : "Save Customer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Customers;
