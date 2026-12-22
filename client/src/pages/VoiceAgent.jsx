import { useCallback, useEffect, useState } from "react";
import {
  Bot,
  CalendarCheck,
  CarFront,
  ExternalLink,
  Globe,
  Headphones,
  Languages,
  LifeBuoy,
  RefreshCw,
  Tag,
  UserPlus
} from "lucide-react";
import * as systemService from "../services/systemService.js";
import StatusBadge from "../components/common/StatusBadge.jsx";
import { extractApiError } from "../utils/validation.js";

const CONFIGURED_AGENT_URL = (import.meta.env.VITE_KIPPS_AGENT_URL || "").trim();
const HAS_VALID_AGENT_URL = /^https?:\/\/.+/i.test(CONFIGURED_AGENT_URL);

const AGENT_CAPABILITIES = [
  {
    title: "Customer Vehicle Retrieval",
    tool: "get_customer_vehicle",
    endpoint: "GET /api/customers/vehicle",
    icon: CarFront,
    description:
      "Looks up callers by phone number in Kipps.AI Contacts and retrieves Vehicle Model, Vehicle Number, and Current KM."
  },
  {
    title: "Customer Detail Collection",
    tool: "save_customer_details",
    endpoint: "POST /api/customers",
    icon: UserPlus,
    description:
      "Onboards first-time callers by collecting name, phone, email, and vehicle data, then tags them as New Customer."
  },
  {
    title: "Service Appointment Booking",
    tool: "Slot & Booking APIs",
    endpoint: "GET /api/bookings/slots & POST /api/bookings",
    icon: CalendarCheck,
    description:
      "Checks Monday–Saturday availability across 6 daily service slots, books confirmed times, and syncs Kipps CMS fields."
  },
  {
    title: "Service Customer Tagging",
    tool: "tag_service_customer",
    endpoint: "POST /api/customers/tag",
    icon: Tag,
    description:
      "Applies lifecycle tags such as Service Booked in Kipps.AI CMS while preserving existing contact tags."
  },
  {
    title: "Human Support Escalation",
    tool: "escalate_to_human",
    endpoint: "POST /api/support/escalate",
    icon: LifeBuoy,
    description:
      "Transfers unresolved complaints or advisor requests with full conversation summary and priority (low/medium/high)."
  }
];

export function VoiceAgent() {
  const [kippsStatus, setKippsStatus] = useState({ loading: true, ok: false, message: "" });

  const verifyKippsStatus = useCallback(async () => {
    setKippsStatus({ loading: true, ok: false, message: "Checking Kipps.AI API..." });
    try {
      const res = await systemService.checkKippsHealth();
      setKippsStatus({
        loading: false,
        ok: Boolean(res?.success),
        message: res?.message || "Kipps.AI authentication verified"
      });
    } catch (err) {
      setKippsStatus({
        loading: false,
        ok: false,
        message: extractApiError(err, "Unable to verify Kipps.AI connection")
      });
    }
  }, []);

  useEffect(() => {
    verifyKippsStatus();
  }, [verifyKippsStatus]);

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="rounded-2xl border border-slate-800/90 bg-gradient-to-br from-[#0E1522] via-[#0D1017] to-[#0B141B] p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-400 text-white shadow-lg shadow-blue-600/25">
              <Bot className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-lg font-bold text-slate-100">
                  AutoCare AI Voice Agent
                </h2>
                <StatusBadge
                  status={
                    kippsStatus.loading
                      ? "Checking Kipps.AI..."
                      : kippsStatus.ok
                        ? "Kipps.AI Connected"
                        : "Kipps.AI Unreachable"
                  }
                  variant={kippsStatus.loading ? "info" : kippsStatus.ok ? "connected" : "error"}
                  dot
                />
              </div>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-300">
                Real-time customer voice conversations are hosted and executed by{" "}
                <span className="font-semibold text-cyan-300">Kipps.AI</span>. The Kipps.AI Voice
                Agent handles speech recognition, bilingual dialogue, and invokes our Express.js
                backend functions over authenticated HTTPS endpoints.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={verifyKippsStatus}
              disabled={kippsStatus.loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#090C11] px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:border-slate-600"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${kippsStatus.loading ? "animate-spin" : ""}`} />
              Verify Integration
            </button>

            {HAS_VALID_AGENT_URL && (
              <a
                href={CONFIGURED_AGENT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/20 hover:brightness-110"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open Kipps.AI Voice Agent
              </a>
            )}
          </div>
        </div>

        {/* Agent Interface Availability Notice */}
        {!HAS_VALID_AGENT_URL && (
          <div className="mt-5 rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4 text-xs text-slate-300">
            <div className="flex items-start gap-2.5">
              <Headphones className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
              <div>
                <p className="font-semibold text-cyan-200">
                  Voice Interaction Hosted on Kipps.AI Platform
                </p>
                <p className="mt-1 leading-relaxed text-slate-400">
                  No embeddable Kipps.AI voice widget script or public agent URL is configured in
                  this repository. To launch an external Kipps.AI agent directly from this page, set{" "}
                  <code className="text-slate-200">VITE_KIPPS_AGENT_URL</code> in{" "}
                  <code className="text-slate-200">client/.env</code> to your verified Kipps.AI
                  agent link.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Supported Languages & Integration Status */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-800/90 bg-[#0D1017] p-5">
          <div className="flex items-center gap-2.5">
            <Languages className="h-4 w-4 text-cyan-400" />
            <h3 className="text-sm font-semibold text-slate-100">Supported Voice Languages</h3>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Configured at the Kipps.AI Voice Agent speech &amp; conversational prompt layer
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-[#090C11] p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-100">English</span>
                <Globe className="h-4 w-4 text-blue-400" />
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Standard &amp; Indian English service terminology
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#090C11] p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-100">Hindi (हिन्दी)</span>
                <Globe className="h-4 w-4 text-cyan-400" />
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Conversational Hindi customer support &amp; slot booking
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800/90 bg-[#0D1017] p-5">
          <div className="flex items-center gap-2.5">
            <Bot className="h-4 w-4 text-blue-400" />
            <h3 className="text-sm font-semibold text-slate-100">
              Verifiable Kipps.AI Integration Status
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Live verification via <code className="text-slate-300">GET /api/health/kipps</code>
          </p>

          <div className="mt-4 rounded-xl border border-slate-800 bg-[#090C11] p-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">API Connection</span>
              <StatusBadge
                status={kippsStatus.loading ? "Checking..." : kippsStatus.ok ? "Verified" : "Failed"}
                variant={kippsStatus.loading ? "info" : kippsStatus.ok ? "connected" : "error"}
                dot
              />
            </div>
            <p className="mt-2.5 text-slate-300">{kippsStatus.message}</p>
          </div>
        </div>
      </div>

      {/* Connected Agent Capabilities */}
      <div className="rounded-2xl border border-slate-800/90 bg-[#0D1017] p-5 sm:p-6">
        <h3 className="text-sm font-semibold text-slate-100">
          Connected Agent Functions &amp; Backend Automation
        </h3>
        <p className="mt-1 text-xs text-slate-400">
          Each voice capability maps directly to a live Express.js endpoint integrated with Kipps.AI
          CMS &amp; Contacts.
        </p>

        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {AGENT_CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.title}
                className="rounded-xl border border-slate-800/80 bg-[#090C11] p-4 transition hover:border-slate-700"
              >
                <div className="flex items-center justify-between">
                  <div className="rounded-lg bg-blue-500/10 p-2 text-cyan-400">
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="rounded-md border border-slate-800 bg-[#0D1017] px-2 py-0.5 font-mono text-[10px] text-slate-400">
                    {cap.tool}
                  </span>
                </div>
                <h4 className="mt-3 text-sm font-semibold text-slate-100">{cap.title}</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{cap.description}</p>
                <p className="mt-3 font-mono text-[11px] text-blue-400">{cap.endpoint}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default VoiceAgent;
