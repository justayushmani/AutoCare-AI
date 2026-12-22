import { useCallback, useEffect, useState } from "react";
import { Activity, CheckCircle2, Clock, RefreshCw, Server, Workflow, XCircle } from "lucide-react";
import * as systemService from "../services/systemService.js";
import StatusBadge from "../components/common/StatusBadge.jsx";
import { extractApiError } from "../utils/validation.js";

export function SystemStatus() {
  const [checking, setChecking] = useState(true);
  const [lastChecked, setLastChecked] = useState(null);
  const [checks, setChecks] = useState({
    backend: { ok: false, message: "Pending...", detail: "" },
    kipps: { ok: false, message: "Pending...", detail: "" },
    workflow: { ok: false, message: "Pending...", detail: "" }
  });

  const runHealthChecks = useCallback(async () => {
    setChecking(true);

    const [rootRes, kippsRes, workflowRes] = await Promise.allSettled([
      systemService.checkBackendRoot(),
      systemService.checkKippsHealth(),
      systemService.checkWorkflowHealth()
    ]);

    setChecks({
      backend:
        rootRes.status === "fulfilled"
          ? {
              ok: Boolean(rootRes.value?.success),
              message: rootRes.value?.message || "AutoCare AI API is running",
              detail: "Express REST API reachable"
            }
          : {
              ok: false,
              message: "Backend server unreachable",
              detail: extractApiError(rootRes.reason)
            },
      kipps:
        kippsRes.status === "fulfilled"
          ? {
              ok: Boolean(kippsRes.value?.success),
              message: kippsRes.value?.message || "Kipps authentication successful",
              detail: "GET /api/health/kipps returned 200 OK"
            }
          : {
              ok: false,
              message: "Kipps.AI authentication failed",
              detail: extractApiError(kippsRes.reason)
            },
      workflow:
        workflowRes.status === "fulfilled"
          ? {
              ok: Boolean(workflowRes.value?.success),
              message: workflowRes.value?.message || "Kipps Workflow API authentication successful",
              detail: "GET /api/health/workflow returned 200 OK"
            }
          : {
              ok: false,
              message: "Kipps Workflow API unavailable or unconfigured",
              detail: extractApiError(workflowRes.reason)
            }
    });

    setLastChecked(new Date().toLocaleString());
    setChecking(false);
  }, []);

  useEffect(() => {
    runHealthChecks();
  }, [runHealthChecks]);

  const cards = [
    {
      key: "backend",
      title: "AutoCare AI Backend Server",
      endpoint: "GET /",
      icon: Server,
      state: checks.backend
    },
    {
      key: "kipps",
      title: "Kipps.AI Core Integration",
      endpoint: "GET /api/health/kipps",
      icon: Activity,
      state: checks.kipps
    },
    {
      key: "workflow",
      title: "Kipps.AI Workflow Integration",
      endpoint: "GET /api/health/workflow",
      icon: Workflow,
      state: checks.workflow
    }
  ];

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800/90 bg-[#0D1017] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">
            Connectivity &amp; Integration Health
          </h2>
          <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-400">
            <Clock className="h-3.5 w-3.5 text-cyan-400" />
            Last checked: <span className="text-slate-200">{lastChecked || "Checking..."}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={runHealthChecks}
          disabled={checking}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/20 hover:brightness-110 disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${checking ? "animate-spin" : ""}`} />
          {checking ? "Running Checks..." : "Run Health Check"}
        </button>
      </div>

      {/* Status Cards */}
      <div className="grid gap-5 md:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          const ok = card.state.ok;

          return (
            <div
              key={card.key}
              className={`rounded-2xl border p-5 transition ${
                checking
                  ? "border-slate-800 bg-[#0D1017]"
                  : ok
                    ? "border-emerald-500/30 bg-[#0D1017]"
                    : "border-rose-500/30 bg-[#120D12]"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="rounded-xl bg-slate-800/80 p-2.5 text-cyan-400">
                  <Icon className="h-5 w-5" />
                </div>
                <StatusBadge
                  status={checking ? "Checking" : ok ? "Connected" : "Unavailable"}
                  variant={checking ? "info" : ok ? "connected" : "offline"}
                  dot
                />
              </div>

              <h3 className="mt-4 text-sm font-semibold text-slate-100">{card.title}</h3>
              <p className="mt-0.5 font-mono text-[11px] text-slate-500">{card.endpoint}</p>

              <div className="mt-4 rounded-xl border border-slate-800/80 bg-[#07090D] p-3 text-xs">
                <div className="flex items-start gap-2">
                  {!checking &&
                    (ok ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    ))}
                  <div>
                    <p className="font-medium text-slate-200">{card.state.message}</p>
                    {card.state.detail && (
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                        {card.state.detail}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default SystemStatus;
