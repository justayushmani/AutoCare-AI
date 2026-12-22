import { useCallback, useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  CalendarCheck,
  CalendarClock,
  CarFront,
  CheckCircle2,
  Clock,
  Lock,
  Phone,
  RefreshCw,
  Search,
  UserPlus
} from "lucide-react";
import * as bookingService from "../services/bookingService.js";
import * as customerService from "../services/customerService.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import Loading from "../components/common/Loading.jsx";
import ErrorState from "../components/common/ErrorState.jsx";
import StatusBadge from "../components/common/StatusBadge.jsx";
import {
  PREDEFINED_SLOTS,
  formatDateReadable,
  formatDateTime,
  getNextOpenDateString,
  getTodayDateString,
  isPastDate,
  isSundayDate
} from "../utils/dateUtils.js";
import { extractApiError, isValidEmail, isValidPhone, normalizePhone } from "../utils/validation.js";

const COMMON_VEHICLE_MODELS = [
  "Hyundai Creta",
  "Maruti Suzuki Swift",
  "Maruti Suzuki Baleno",
  "Tata Nexon",
  "Mahindra XUV700",
  "Honda City",
  "Kia Seltos",
  "Toyota Innova Crysta"
];

export function Bookings() {
  const { refreshNotifications } = useOutletContext() || {};
  const { authenticated, setAuthModalOpen } = useAuth();
  const toast = useToast();

  // Existing bookings state
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [bookingsError, setBookingsError] = useState(null);

  // Step 1: Customer phone lookup / registration
  const [phoneInput, setPhoneInput] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupResult, setLookupResult] = useState(null); // { found: boolean, customer?: object, phone: string }
  const [lookupError, setLookupError] = useState("");

  // New customer registration form
  const [regForm, setRegForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    vehicle_model: "",
    custom_vehicle_model: "",
    vehicle_number: "",
    current_km: ""
  });
  const [registering, setRegistering] = useState(false);

  // Step 2: Date & slot selection
  const [selectedDate, setSelectedDate] = useState(getNextOpenDateString());
  const [availableSlots, setAvailableSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState("");
  const [selectedTime, setSelectedTime] = useState("");

  // Step 3: Booking submission
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [bookingConfirmation, setBookingConfirmation] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoadingBookings(true);
    setBookingsError(null);
    try {
      const res = await bookingService.getAllBookings();
      setBookings(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      setBookingsError(extractApiError(err, "Unable to fetch bookings"));
    } finally {
      setLoadingBookings(false);
    }
  }, []);

  const loadSlots = useCallback(async (dateStr) => {
    setSlotsError("");
    setSelectedTime("");

    if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      setAvailableSlots([]);
      setSlotsError("Please select a valid date (YYYY-MM-DD).");
      return;
    }

    if (isPastDate(dateStr)) {
      setAvailableSlots([]);
      setSlotsError("Cannot check or book slots for a past date.");
      return;
    }

    setSlotsLoading(true);
    try {
      const res = await bookingService.getAvailableSlots(dateStr);
      const list = Array.isArray(res?.available_slots) ? res.available_slots : [];
      setAvailableSlots(list);
    } catch (err) {
      setAvailableSlots([]);
      setSlotsError(extractApiError(err, "Failed to load available time slots"));
    } finally {
      setSlotsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  useEffect(() => {
    loadSlots(selectedDate);
  }, [selectedDate, loadSlots]);

  const handleCustomerLookup = async (e) => {
    e.preventDefault();
    setLookupError("");
    setBookingConfirmation(null);

    const cleanedPhone = normalizePhone(phoneInput);
    if (!cleanedPhone) {
      setLookupError("Phone number is required.");
      return;
    }
    if (!isValidPhone(cleanedPhone)) {
      setLookupError("Enter a valid phone number (8–15 digits, optional + prefix).");
      return;
    }

    if (!authenticated) {
      setAuthModalOpen(true);
      toast.info("Please sign in to look up or register customers.");
      return;
    }

    setLookupLoading(true);
    try {
      const res = await customerService.getCustomerByPhone(cleanedPhone);
      if (res?.found && res?.customer) {
        setLookupResult({
          found: true,
          phone: res.customer.phone_number || cleanedPhone,
          customer: res.customer
        });
        toast.success(`Customer found: ${res.customer.name || cleanedPhone}`);
      } else {
        setLookupResult({
          found: false,
          phone: cleanedPhone,
          customer: null
        });
        toast.info("Customer not found in Kipps.AI. Complete registration below.");
      }
    } catch (err) {
      const msg = extractApiError(err, "Customer lookup failed");
      setLookupError(msg);
      toast.error(msg);
    } finally {
      setLookupLoading(false);
    }
  };

  const handleRegisterCustomer = async (e) => {
    e.preventDefault();
    if (!lookupResult?.phone) return;

    const chosenModel =
      regForm.vehicle_model === "__custom__"
        ? regForm.custom_vehicle_model.trim()
        : regForm.vehicle_model.trim();

    if (!regForm.first_name.trim()) {
      toast.error("First name is required.");
      return;
    }
    if (!chosenModel) {
      toast.error("Please select or enter a vehicle model.");
      return;
    }
    if (!regForm.vehicle_number.trim()) {
      toast.error("Vehicle registration number is required.");
      return;
    }
    if (regForm.current_km === "" || Number(regForm.current_km) < 0 || Number.isNaN(Number(regForm.current_km))) {
      toast.error("Enter a valid non-negative odometer reading (Current KM).");
      return;
    }
    if (!isValidEmail(regForm.email)) {
      toast.error("Enter a valid email address or leave it blank.");
      return;
    }

    setRegistering(true);
    try {
      const payload = {
        first_name: regForm.first_name.trim(),
        last_name: regForm.last_name.trim(),
        phone_number: lookupResult.phone,
        email: regForm.email.trim(),
        vehicle_model: chosenModel,
        vehicle_number: regForm.vehicle_number.trim().toUpperCase(),
        current_km: Number(regForm.current_km)
      };

      await customerService.createCustomer(payload);
      toast.success("Customer registered in Kipps.AI CMS! You can now select an appointment slot.");

      // Re-fetch verified customer details from backend
      const verified = await customerService.getCustomerByPhone(lookupResult.phone);
      setLookupResult({
        found: true,
        phone: lookupResult.phone,
        customer: verified?.customer || {
          name: `${payload.first_name} ${payload.last_name}`.trim(),
          phone_number: payload.phone_number,
          email: payload.email,
          vehicle_model: payload.vehicle_model,
          vehicle_number: payload.vehicle_number,
          current_km: payload.current_km
        }
      });
    } catch (err) {
      toast.error(extractApiError(err, "Unable to register customer"));
    } finally {
      setRegistering(false);
    }
  };

  const handleConfirmBooking = async () => {
    if (!lookupResult?.found || !lookupResult?.phone) {
      toast.error("Please verify or register a customer first.");
      return;
    }
    if (!selectedDate || isPastDate(selectedDate) || isSundayDate(selectedDate)) {
      toast.error("Please choose a valid working date (Monday–Saturday).");
      return;
    }
    if (!selectedTime || !availableSlots.includes(selectedTime)) {
      toast.error("Please select an available time slot.");
      return;
    }

    setSubmittingBooking(true);
    setBookingConfirmation(null);

    try {
      const res = await bookingService.createBooking({
        phone_number: lookupResult.phone,
        date: selectedDate,
        time: selectedTime
      });

      if (res?.success && res?.data) {
        setBookingConfirmation(res.data);
        toast.success(res.message || "Appointment booked successfully");
        setSelectedTime("");
        await Promise.all([loadBookings(), loadSlots(selectedDate)]);
        if (refreshNotifications) refreshNotifications();
      } else {
        toast.error(res?.message || "Unexpected response from booking API");
      }
    } catch (err) {
      const msg = extractApiError(err, "Booking failed");
      toast.error(msg);
      await loadSlots(selectedDate);
    } finally {
      setSubmittingBooking(false);
    }
  };

  const sundaySelected = isSundayDate(selectedDate);
  const pastSelected = isPastDate(selectedDate);
  const canSubmitBooking =
    Boolean(lookupResult?.found) &&
    Boolean(selectedDate) &&
    !sundaySelected &&
    !pastSelected &&
    Boolean(selectedTime) &&
    availableSlots.includes(selectedTime) &&
    !submittingBooking;

  const sortedBookings = useMemo(() => {
    return [...bookings].sort(
      (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
    );
  }, [bookings]);

  return (
    <div className="space-y-6">
      {!authenticated && (
        <div className="flex flex-col gap-3 rounded-2xl border border-blue-500/25 bg-blue-500/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Lock className="h-4 w-4 shrink-0 text-blue-400" />
            <p className="text-xs text-slate-300">
              Customer lookup and new customer registration require an active admin session.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="shrink-0 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            Sign In
          </button>
        </div>
      )}

      {/* Customer-First Booking Flow */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Left Column: Steps 1 & 2 */}
        <div className="space-y-6 xl:col-span-7">
          {/* Step 1: Phone Lookup */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#0D1017] p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                1
              </span>
              <h2 className="text-sm font-semibold text-slate-100">
                Customer Verification by Phone Number
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Bookings require an existing Kipps.AI contact. Look up the caller&apos;s phone number
              or register them if new.
            </p>

            <form onSubmit={handleCustomerLookup} className="mt-4 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Phone className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="tel"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="e.g. +919876543210"
                  className="w-full rounded-xl border border-slate-700/80 bg-[#07090D] py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <button
                type="submit"
                disabled={lookupLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-500 disabled:opacity-60"
              >
                <Search className="h-3.5 w-3.5" />
                {lookupLoading ? "Checking..." : "Check Customer"}
              </button>
            </form>

            {lookupError && (
              <p className="mt-2.5 text-xs text-rose-400">{lookupError}</p>
            )}

            {/* Existing Customer Card */}
            {lookupResult?.found && lookupResult.customer && (
              <div className="animate-fade-slide mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <span className="text-xs font-semibold text-emerald-300">
                      Verified Kipps.AI Customer
                    </span>
                  </div>
                  <StatusBadge status={lookupResult.customer.phone_number} variant="info" />
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="text-[11px] text-slate-500">Customer Name</p>
                    <p className="text-sm font-semibold text-slate-100">
                      {lookupResult.customer.name || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Email</p>
                    <p className="text-sm text-slate-200">{lookupResult.customer.email || "—"}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Vehicle Model</p>
                    <p className="text-sm font-medium text-cyan-300">
                      {lookupResult.customer.vehicle_model || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Vehicle Number &amp; Odometer</p>
                    <p className="text-sm text-slate-200">
                      {lookupResult.customer.vehicle_number || "—"}
                      {lookupResult.customer.current_km !== null &&
                        lookupResult.customer.current_km !== undefined &&
                        ` · ${lookupResult.customer.current_km} km`}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* New Customer Registration Inline Form */}
            {lookupResult && !lookupResult.found && (
              <form
                onSubmit={handleRegisterCustomer}
                className="animate-fade-slide mt-4 space-y-4 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4"
              >
                <div className="flex items-center gap-2 text-amber-300">
                  <UserPlus className="h-4 w-4" />
                  <span className="text-xs font-semibold">
                    New Customer ({lookupResult.phone}) — Register Before Booking
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs text-slate-300">First Name *</label>
                    <input
                      type="text"
                      required
                      value={regForm.first_name}
                      onChange={(e) => setRegForm((p) => ({ ...p, first_name: e.target.value }))}
                      placeholder="Rahul"
                      className="w-full rounded-xl border border-slate-700 bg-[#07090D] px-3 py-2 text-sm text-slate-100 outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-300">Last Name</label>
                    <input
                      type="text"
                      value={regForm.last_name}
                      onChange={(e) => setRegForm((p) => ({ ...p, last_name: e.target.value }))}
                      placeholder="Sharma"
                      className="w-full rounded-xl border border-slate-700 bg-[#07090D] px-3 py-2 text-sm text-slate-100 outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-300">Email</label>
                    <input
                      type="email"
                      value={regForm.email}
                      onChange={(e) => setRegForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder="rahul@example.com"
                      className="w-full rounded-xl border border-slate-700 bg-[#07090D] px-3 py-2 text-sm text-slate-100 outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-300">Vehicle Model *</label>
                    <select
                      required
                      value={regForm.vehicle_model}
                      onChange={(e) =>
                        setRegForm((p) => ({ ...p, vehicle_model: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-700 bg-[#07090D] px-3 py-2 text-sm text-slate-100 outline-none focus:border-blue-500"
                    >
                      <option value="">Select vehicle model...</option>
                      {COMMON_VEHICLE_MODELS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                      <option value="__custom__">Other (specify manually)</option>
                    </select>
                  </div>

                  {regForm.vehicle_model === "__custom__" && (
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs text-slate-300">
                        Custom Vehicle Model *
                      </label>
                      <input
                        type="text"
                        required
                        value={regForm.custom_vehicle_model}
                        onChange={(e) =>
                          setRegForm((p) => ({ ...p, custom_vehicle_model: e.target.value }))
                        }
                        placeholder="e.g. Volkswagen Virtus"
                        className="w-full rounded-xl border border-slate-700 bg-[#07090D] px-3 py-2 text-sm text-slate-100 outline-none focus:border-blue-500"
                      />
                    </div>
                  )}

                  <div>
                    <label className="mb-1 block text-xs text-slate-300">Vehicle Number *</label>
                    <input
                      type="text"
                      required
                      value={regForm.vehicle_number}
                      onChange={(e) =>
                        setRegForm((p) => ({ ...p, vehicle_number: e.target.value }))
                      }
                      placeholder="DL01AB1234"
                      className="w-full rounded-xl border border-slate-700 bg-[#07090D] px-3 py-2 text-sm uppercase text-slate-100 outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-300">Current KM *</label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={regForm.current_km}
                      onChange={(e) => setRegForm((p) => ({ ...p, current_km: e.target.value }))}
                      placeholder="24500"
                      className="w-full rounded-xl border border-slate-700 bg-[#07090D] px-3 py-2 text-sm text-slate-100 outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={registering}
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-amber-400 disabled:opacity-60"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    {registering ? "Saving to Kipps.AI..." : "Register Customer & Continue"}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Step 2: Date & Slot Selection */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#0D1017] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-cyan-500 text-xs font-bold text-slate-950">
                  2
                </span>
                <h2 className="text-sm font-semibold text-slate-100">
                  Select Appointment Date &amp; Available Slot
                </h2>
              </div>
              <button
                type="button"
                onClick={() => loadSlots(selectedDate)}
                disabled={slotsLoading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:bg-slate-800"
              >
                <RefreshCw className={`h-3 w-3 ${slotsLoading ? "animate-spin" : ""}`} />
                Refresh Slots
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Appointment Date
                </label>
                <input
                  type="date"
                  min={getTodayDateString()}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-700/80 bg-[#07090D] px-3.5 py-2.5 text-sm text-slate-100 outline-none transition focus:border-blue-500"
                />
              </div>
              <div className="flex items-end">
                <div className="w-full rounded-xl border border-slate-800 bg-[#090C11] px-3.5 py-2.5 text-xs text-slate-400">
                  <span className="font-medium text-slate-200">
                    {formatDateReadable(selectedDate)}
                  </span>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {sundaySelected
                      ? "Sunday — Service centre closed"
                      : `${availableSlots.length} of ${PREDEFINED_SLOTS.length} predefined slots available`}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5">
              <p className="mb-2.5 text-xs font-medium text-slate-300">
                Genuinely Available Time Slots
              </p>

              {slotsLoading ? (
                <Loading label="Checking backend slot availability..." rows={1} />
              ) : slotsError ? (
                <ErrorState title="Invalid or unavailable date" message={slotsError} />
              ) : sundaySelected ? (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-xs text-amber-300">
                  The service centre is closed on Sundays. Select any Monday–Saturday date to view
                  available slots.
                </div>
              ) : availableSlots.length === 0 ? (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-4 text-xs text-rose-300">
                  All {PREDEFINED_SLOTS.length} service slots are booked for {selectedDate}. Please
                  choose another date.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {PREDEFINED_SLOTS.map((slot) => {
                    const isOpen = availableSlots.includes(slot);
                    const isSelected = selectedTime === slot;

                    if (!isOpen) {
                      return (
                        <div
                          key={slot}
                          className="flex items-center justify-between rounded-xl border border-slate-800/60 bg-[#080A0F] px-3.5 py-2.5 text-xs text-slate-600 line-through"
                          title="Slot already booked"
                        >
                          <span>{slot}</span>
                          <span className="text-[10px] no-underline">Booked</span>
                        </div>
                      );
                    }

                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedTime(slot)}
                        className={`flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                          isSelected
                            ? "border-cyan-400 bg-gradient-to-r from-blue-600/30 to-cyan-500/20 text-cyan-200 shadow-md shadow-cyan-500/10"
                            : "border-slate-700/80 bg-[#090C11] text-slate-200 hover:border-blue-500/50 hover:bg-slate-800/70"
                        }`}
                      >
                        <Clock className="h-3.5 w-3.5 text-cyan-400" />
                        {slot}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Step 3 Summary & Confirmation */}
        <div className="xl:col-span-5">
          <div className="sticky top-22 rounded-2xl border border-slate-800/90 bg-[#0D1017] p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-slate-950">
                3
              </span>
              <h2 className="text-sm font-semibold text-slate-100">Booking Summary &amp; Submit</h2>
            </div>

            <div className="mt-4 space-y-3 rounded-xl border border-slate-800/80 bg-[#090C11] p-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Customer</span>
                <span className="font-medium text-slate-100">
                  {lookupResult?.found ? lookupResult.customer?.name : "Not verified yet"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Phone Number</span>
                <span className="font-mono text-slate-200">
                  {lookupResult?.found ? lookupResult.phone : "—"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Vehicle</span>
                <span className="text-cyan-300">
                  {lookupResult?.found
                    ? `${lookupResult.customer?.vehicle_model || "—"} (${
                        lookupResult.customer?.vehicle_number || "—"
                      })`
                    : "—"}
                </span>
              </div>
              <div className="border-t border-slate-800 pt-3 flex items-center justify-between">
                <span className="text-slate-400">Appointment Date</span>
                <span className="font-medium text-slate-100">
                  {selectedDate ? formatDateReadable(selectedDate) : "—"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Time Slot</span>
                <span className="font-semibold text-cyan-300">{selectedTime || "Not selected"}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleConfirmBooking}
              disabled={!canSubmitBooking}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <CalendarCheck className="h-4 w-4" />
              {submittingBooking ? "Confirming with Kipps.AI..." : "Confirm Service Booking"}
            </button>

            <p className="mt-2.5 text-center text-[11px] text-slate-500">
              Submits <code className="text-slate-400">POST /api/bookings</code> with{" "}
              <code className="text-slate-400">phone_number, date, time</code> and syncs Kipps
              CMS fields.
            </p>

            {/* Backend Confirmed Result */}
            {bookingConfirmation && (
              <div className="animate-fade-slide mt-5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4">
                <div className="flex items-center gap-2 text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  <span className="text-xs font-bold uppercase tracking-wide">
                    Confirmed by Backend
                  </span>
                </div>
                <dl className="mt-3 space-y-1.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-400">Booking ID</dt>
                    <dd className="truncate font-mono text-slate-100">{bookingConfirmation.id}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-400">Kipps Contact ID</dt>
                    <dd className="font-mono text-slate-100">{bookingConfirmation.contact_id}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-400">Slot</dt>
                    <dd className="font-semibold text-emerald-200">
                      {bookingConfirmation.date} · {bookingConfirmation.time}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-400">Follow-up Date</dt>
                    <dd className="text-slate-200">{bookingConfirmation.follow_up_date}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-400">Follow-up Workflow</dt>
                    <dd className="text-slate-200">
                      {bookingConfirmation.follow_up_triggered ? "Triggered" : "Disabled / Not Run"}
                    </dd>
                  </div>
                </dl>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Existing Bookings Table */}
      <div className="rounded-2xl border border-slate-800/90 bg-[#0D1017] p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">Existing Service Bookings</h2>
            <p className="text-xs text-slate-400">
              Live appointments returned by <code className="text-slate-300">GET /api/bookings</code>
            </p>
          </div>
          <button
            type="button"
            onClick={loadBookings}
            disabled={loadingBookings}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-800 bg-[#090C11] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-slate-700"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingBookings ? "animate-spin" : ""}`} />
            Refresh List
          </button>
        </div>

        <div className="mt-4">
          {loadingBookings ? (
            <Loading label="Fetching bookings..." rows={4} />
          ) : bookingsError ? (
            <ErrorState
              title="Unable to fetch bookings"
              message={bookingsError}
              onRetry={loadBookings}
            />
          ) : sortedBookings.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 p-10 text-center">
              <CarFront className="mx-auto h-8 w-8 text-slate-600" />
              <p className="mt-2 text-sm font-medium text-slate-300">No service bookings yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Verify a customer above and confirm a slot to create the first booking.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="pb-3 pr-4 font-medium">Booking ID</th>
                    <th className="pb-3 pr-4 font-medium">Phone Number</th>
                    <th className="pb-3 pr-4 font-medium">Kipps ID</th>
                    <th className="pb-3 pr-4 font-medium">Date</th>
                    <th className="pb-3 pr-4 font-medium">Time</th>
                    <th className="pb-3 pr-4 font-medium">Follow-up Date</th>
                    <th className="pb-3 pr-4 font-medium">Status</th>
                    <th className="pb-3 font-medium">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {sortedBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-800/30">
                      <td className="py-3 pr-4 font-mono text-[11px] text-slate-400">
                        {b.id.slice(0, 8)}...
                      </td>
                      <td className="py-3 pr-4 font-medium text-slate-100">{b.phone_number}</td>
                      <td className="py-3 pr-4 font-mono text-slate-300">{b.contact_id}</td>
                      <td className="py-3 pr-4 text-slate-200">{b.date}</td>
                      <td className="py-3 pr-4 font-medium text-cyan-300">{b.time}</td>
                      <td className="py-3 pr-4 text-slate-300">{b.follow_up_date}</td>
                      <td className="py-3 pr-4">
                        <StatusBadge status={b.status} dot />
                      </td>
                      <td className="py-3 text-slate-400">{formatDateTime(b.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Bookings;
