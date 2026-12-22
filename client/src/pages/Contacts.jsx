import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarClock,
  Contact,
  Edit3,
  Mail,
  Phone,
  RefreshCw,
  Save,
  Search,
  Tag
} from "lucide-react";
import * as contactService from "../services/contactService.js";
import * as bookingService from "../services/bookingService.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import Loading from "../components/common/Loading.jsx";
import ErrorState from "../components/common/ErrorState.jsx";
import StatusBadge from "../components/common/StatusBadge.jsx";
import { formatDateTime } from "../utils/dateUtils.js";
import { extractApiError, extractTagNames, isValidEmail, isValidPhone, normalizePhone } from "../utils/validation.js";

export function Contacts() {
  const { authenticated, checkingSession, setAuthModalOpen } = useAuth();
  const toast = useToast();

  const [contacts, setContacts] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAuthError, setIsAuthError] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [phoneLookupLoading, setPhoneLookupLoading] = useState(false);
  const [selectedContact, setSelectedContact] = useState(null);

  // Edit contact fields (PATCH /api/contacts/:id)
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ first_name: "", last_name: "", email: "" });
  const [savingEdit, setSavingEdit] = useState(false);

  const loadContacts = useCallback(async () => {
    if (!authenticated) {
      setLoading(false);
      setIsAuthError(true);
      setError("Admin authentication is required to list Kipps.AI contacts.");
      return;
    }

    setLoading(true);
    setError(null);
    setIsAuthError(false);

    const [contactsRes, bookingsRes] = await Promise.allSettled([
      contactService.listContacts(),
      bookingService.getAllBookings()
    ]);

    if (contactsRes.status === "fulfilled") {
      const items = Array.isArray(contactsRes.value?.data) ? contactsRes.value.data : [];
      setContacts(items);
      setSelectedContact((prev) =>
        prev ? items.find((c) => c.id === prev.id) || items[0] || null : items[0] || null
      );
    } else {
      const status = contactsRes.reason?.response?.status;
      setIsAuthError(status === 401);
      setError(extractApiError(contactsRes.reason, "Failed to fetch Kipps contacts"));
    }

    if (bookingsRes.status === "fulfilled") {
      setBookings(Array.isArray(bookingsRes.value?.data) ? bookingsRes.value.data : []);
    }

    setLoading(false);
  }, [authenticated]);

  useEffect(() => {
    if (!checkingSession) {
      loadContacts();
    }
  }, [checkingSession, loadContacts]);

  useEffect(() => {
    if (selectedContact) {
      setEditForm({
        first_name: selectedContact.first_name || "",
        last_name: selectedContact.last_name || "",
        email: selectedContact.email || ""
      });
      setEditing(false);
    }
  }, [selectedContact]);

  const filteredContacts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return contacts;
    return contacts.filter((c) => {
      const fullName = `${c.first_name || ""} ${c.last_name || ""}`.toLowerCase();
      const tags = extractTagNames(c.tags).join(" ").toLowerCase();
      return (
        fullName.includes(q) ||
        String(c.phone_number || "").toLowerCase().includes(q) ||
        String(c.email || "").toLowerCase().includes(q) ||
        tags.includes(q)
      );
    });
  }, [contacts, searchQuery]);

  const handleDirectPhoneLookup = async () => {
    const cleaned = normalizePhone(searchQuery);
    if (!isValidPhone(cleaned)) {
      toast.warning("Enter a valid phone number in the search box to query /api/contacts/:phone.");
      return;
    }

    setPhoneLookupLoading(true);
    try {
      const res = await contactService.getContactByPhone(cleaned);
      const raw = res?.data?.data ?? res?.data;
      if (raw && raw.id) {
        setSelectedContact(raw);
        toast.success(`Retrieved Kipps contact #${raw.id}`);
      } else {
        toast.info("Contact not found in Kipps.AI.");
      }
    } catch (err) {
      toast.error(extractApiError(err, "Contact lookup failed"));
    } finally {
      setPhoneLookupLoading(false);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!selectedContact?.id) return;

    if (!isValidEmail(editForm.email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setSavingEdit(true);
    try {
      await contactService.updateContact(selectedContact.id, {
        first_name: editForm.first_name.trim(),
        last_name: editForm.last_name.trim(),
        email: editForm.email.trim()
      });
      toast.success("Kipps.AI contact updated via backend API.");
      setEditing(false);
      await loadContacts();
    } catch (err) {
      toast.error(extractApiError(err, "Unable to update contact"));
    } finally {
      setSavingEdit(false);
    }
  };

  const selectedBookings = useMemo(() => {
    if (!selectedContact) return [];
    return bookings.filter(
      (b) =>
        b.contact_id === selectedContact.id || b.phone_number === selectedContact.phone_number
    );
  }, [bookings, selectedContact]);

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
              placeholder="Search contacts by name, phone, email, or tag..."
              className="w-full rounded-xl border border-slate-800 bg-[#0D1017] py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-blue-500"
            />
          </div>
          <button
            type="button"
            onClick={handleDirectPhoneLookup}
            disabled={phoneLookupLoading || !searchQuery.trim()}
            className="rounded-xl border border-slate-700 bg-[#0D1017] px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:border-blue-500/50 disabled:opacity-40"
          >
            {phoneLookupLoading ? "Querying..." : "Lookup :phone"}
          </button>
        </div>

        <button
          type="button"
          onClick={loadContacts}
          disabled={loading}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-800 bg-[#0D1017] px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:border-slate-700"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh Contacts
        </button>
      </div>

      {/* Contacts View */}
      {loading ? (
        <Loading label="Loading Kipps.AI contacts..." rows={5} />
      ) : error ? (
        <ErrorState
          title={isAuthError ? "Admin sign-in required" : "Unable to load contacts"}
          message={error}
          isAuthError={isAuthError}
          onAuthenticate={() => setAuthModalOpen(true)}
          onRetry={loadContacts}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Contacts Table / List */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#0D1017] p-5 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-100">
                Kipps.AI Contacts ({filteredContacts.length})
              </h2>
              <span className="text-[11px] text-slate-500">Proxied via /api/contacts</span>
            </div>

            {filteredContacts.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-800 p-10 text-center">
                <Contact className="mx-auto h-8 w-8 text-slate-600" />
                <p className="mt-2 text-sm font-medium text-slate-300">No contacts matched</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="pb-2.5 pr-3 font-medium">ID</th>
                      <th className="pb-2.5 pr-3 font-medium">Contact</th>
                      <th className="pb-2.5 pr-3 font-medium">Phone</th>
                      <th className="pb-2.5 pr-3 font-medium">Tags</th>
                      <th className="pb-2.5 font-medium">Service Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredContacts.map((c) => {
                      const tags = extractTagNames(c.tags);
                      const fields = c.custom_fields || {};
                      const isSelected = selectedContact?.id === c.id;
                      const fullName = `${c.first_name || ""} ${c.last_name || ""}`.trim() || "Unnamed";

                      return (
                        <tr
                          key={c.id}
                          onClick={() => setSelectedContact(c)}
                          className={`cursor-pointer transition ${
                            isSelected ? "bg-blue-600/15" : "hover:bg-slate-800/40"
                          }`}
                        >
                          <td className="py-3 pr-3 font-mono text-slate-400">#{c.id}</td>
                          <td className="py-3 pr-3">
                            <p className="font-semibold text-slate-100">{fullName}</p>
                            <p className="text-[11px] text-slate-500">{c.email || "—"}</p>
                          </td>
                          <td className="py-3 pr-3 font-mono text-slate-300">{c.phone_number}</td>
                          <td className="py-3 pr-3">
                            <div className="flex flex-wrap gap-1">
                              {tags.length === 0 ? (
                                <span className="text-slate-500">—</span>
                              ) : (
                                tags.map((tag) => (
                                  <StatusBadge key={tag} status={tag} variant="info" />
                                ))
                              )}
                            </div>
                          </td>
                          <td className="py-3">
                            {fields["Service Status"] ? (
                              <StatusBadge status={fields["Service Status"]} dot />
                            ) : (
                              <span className="text-slate-500">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Contact Details Inspector */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#0D1017] p-5 lg:col-span-5">
            {!selectedContact ? (
              <div className="flex h-full min-h-[260px] flex-col items-center justify-center text-center text-xs text-slate-500">
                <Contact className="mb-2 h-7 w-7 text-slate-600" />
                Select a Kipps.AI contact to inspect tags and custom fields.
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <span className="font-mono text-[11px] text-cyan-400">
                      Kipps Contact #{selectedContact.id}
                    </span>
                    <h3 className="mt-0.5 text-base font-bold text-slate-100">
                      {`${selectedContact.first_name || ""} ${
                        selectedContact.last_name || ""
                      }`.trim() || "Unnamed Contact"}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap gap-3 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5 text-cyan-400" />
                        {selectedContact.phone_number}
                      </span>
                      {selectedContact.email && (
                        <span className="inline-flex items-center gap-1">
                          <Mail className="h-3.5 w-3.5 text-blue-400" />
                          {selectedContact.email}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditing((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    {editing ? "Cancel" : "Edit"}
                  </button>
                </div>

                {editing && (
                  <form
                    onSubmit={handleSaveEdit}
                    className="animate-fade-slide space-y-3 rounded-xl border border-blue-500/30 bg-blue-500/5 p-4"
                  >
                    <p className="text-xs font-semibold text-blue-300">
                      Update Contact via PATCH /api/contacts/{selectedContact.id}
                    </p>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <input
                        type="text"
                        placeholder="First name"
                        value={editForm.first_name}
                        onChange={(e) =>
                          setEditForm((p) => ({ ...p, first_name: e.target.value }))
                        }
                        className="rounded-lg border border-slate-700 bg-[#07090D] px-3 py-2 text-xs text-slate-100 outline-none focus:border-blue-500"
                      />
                      <input
                        type="text"
                        placeholder="Last name"
                        value={editForm.last_name}
                        onChange={(e) =>
                          setEditForm((p) => ({ ...p, last_name: e.target.value }))
                        }
                        className="rounded-lg border border-slate-700 bg-[#07090D] px-3 py-2 text-xs text-slate-100 outline-none focus:border-blue-500"
                      />
                    </div>
                    <input
                      type="email"
                      placeholder="Email"
                      value={editForm.email}
                      onChange={(e) => setEditForm((p) => ({ ...p, email: e.target.value }))}
                      className="w-full rounded-lg border border-slate-700 bg-[#07090D] px-3 py-2 text-xs text-slate-100 outline-none focus:border-blue-500"
                    />
                    <button
                      type="submit"
                      disabled={savingEdit}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                    >
                      <Save className="h-3.5 w-3.5" />
                      {savingEdit ? "Updating..." : "Save Changes"}
                    </button>
                  </form>
                )}

                {/* Tags */}
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <Tag className="h-3.5 w-3.5 text-cyan-400" />
                    Assigned Tags
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {extractTagNames(selectedContact.tags).length === 0 ? (
                      <span className="text-xs text-slate-500">No tags assigned.</span>
                    ) : (
                      extractTagNames(selectedContact.tags).map((tag) => (
                        <StatusBadge key={tag} status={tag} variant="info" />
                      ))
                    )}
                  </div>
                </div>

                {/* Custom Fields */}
                <div className="rounded-xl border border-slate-800/80 bg-[#090C11] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Kipps CMS Custom Fields
                  </p>
                  {selectedContact.custom_fields &&
                  Object.keys(selectedContact.custom_fields).length > 0 ? (
                    <dl className="mt-3 space-y-2 text-xs">
                      {Object.entries(selectedContact.custom_fields).map(([key, val]) => (
                        <div key={key} className="flex items-center justify-between gap-3">
                          <dt className="text-slate-400">{key}</dt>
                          <dd className="font-medium text-slate-100">
                            {val !== null && val !== undefined && val !== "" ? String(val) : "—"}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  ) : (
                    <p className="mt-2 text-xs text-slate-500">No custom fields present.</p>
                  )}
                </div>

                {/* Matched Session Bookings */}
                <div className="rounded-xl border border-slate-800/80 bg-[#090C11] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Active Session Bookings
                  </p>
                  {selectedBookings.length === 0 ? (
                    <p className="mt-2 text-xs text-slate-500">
                      No in-memory bookings matched this contact in the current server session.
                    </p>
                  ) : (
                    <div className="mt-2.5 space-y-2">
                      {selectedBookings.map((b) => (
                        <div
                          key={b.id}
                          className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0D1017] px-3 py-2 text-xs"
                        >
                          <span className="inline-flex items-center gap-1.5 text-slate-200">
                            <CalendarClock className="h-3.5 w-3.5 text-cyan-400" />
                            {b.date} · {b.time}
                          </span>
                          <StatusBadge status={b.status} dot />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>Source: {selectedContact.source || "—"}</span>
                  <span>Updated: {formatDateTime(selectedContact.updated_at)}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Contacts;
