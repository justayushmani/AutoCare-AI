import { useCallback, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar.jsx";
import Navbar from "./Navbar.jsx";
import AuthGateModal from "../common/AuthGateModal.jsx";
import * as bookingService from "../../services/bookingService.js";
import * as supportService from "../../services/supportService.js";
import { useAuth } from "../../context/AuthContext.jsx";

const PAGE_METADATA = {
  "/": {
    title: "Operations Dashboard",
    subtitle: "AI-Powered Automotive Customer Support & Service Automation"
  },
  "/bookings": {
    title: "Service Booking",
    subtitle: "Customer-first lookup, slot verification & Kipps.AI appointment sync"
  },
  "/customers": {
    title: "Customer Management",
    subtitle: "Vehicle profiles, odometer records & lifecycle tags via Kipps.AI"
  },
  "/support": {
    title: "Support Center",
    subtitle: "Human escalation tickets, priority triage & conversation summaries"
  },
  "/contacts": {
    title: "Contact Management",
    subtitle: "Kipps.AI CRM contact records, tags & service metadata"
  },
  "/voice-agent": {
    title: "AI Voice Agent",
    subtitle: "Kipps.AI bilingual voice automation & connected tool architecture"
  },
  "/system-status": {
    title: "System Status",
    subtitle: "Live connectivity monitoring for Express API, Kipps.AI & Workflow webhook"
  }
};

export function MainLayout() {
  const { pathname } = useLocation();
  const { authenticated } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const refreshNotifications = useCallback(async () => {
    const items = [];
    try {
      const bookingsRes = await bookingService.getAllBookings();
      const bookings = Array.isArray(bookingsRes?.data) ? bookingsRes.data : [];
      bookings.slice(-4).reverse().forEach((b) => {
        items.push({
          id: `b-${b.id}`,
          kind: "booking",
          title: `Booking ${b.date} · ${b.time}`,
          detail: `Phone: ${b.phone_number} (${b.status})`,
          to: "/bookings"
        });
      });
    } catch {
      // Ignored for topbar passive feed; individual pages show full errors
    }

    if (authenticated) {
      try {
        const supportRes = await supportService.getSupportRequests();
        const requests = Array.isArray(supportRes?.requests) ? supportRes.requests : [];
        requests.slice(-4).reverse().forEach((r) => {
          items.push({
            id: `s-${r.ticket_id}`,
            kind: "support",
            title: `${r.priority.toUpperCase()} · ${r.reason}`,
            detail: `${r.customer_name || r.phone_number} (${r.status})`,
            to: "/support"
          });
        });
      } catch {
        // Ignored for passive feed
      }
    }

    setNotifications(items.slice(0, 6));
  }, [authenticated]);

  useEffect(() => {
    refreshNotifications();
  }, [refreshNotifications, pathname]);

  const pageMeta = PAGE_METADATA[pathname] || PAGE_METADATA["/"];

  return (
    <div className="flex min-h-screen bg-[#07090D] text-slate-100">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          pageMeta={pageMeta}
          onOpenMobileMenu={() => setMobileOpen(true)}
          notifications={notifications}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          <Outlet context={{ refreshNotifications }} />
        </main>
      </div>

      <AuthGateModal />
    </div>
  );
}

export default MainLayout;
