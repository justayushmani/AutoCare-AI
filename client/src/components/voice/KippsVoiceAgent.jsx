import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Bot,
  Mic,
  MicOff,
  Phone,
  PhoneCall,
  PhoneOff,
  RotateCcw,
  SlidersHorizontal,
  User
} from "lucide-react";
import StatusBadge from "../common/StatusBadge.jsx";
import { isValidPhone, normalizePhone } from "../../utils/validation.js";

const DEFAULT_BOT_ID = "e6d8af17-43c0-4aba-89fb-55645032075d";
const DEFAULT_BASE_URL = `https://app.kipps.ai/iframe-voice-bot/${DEFAULT_BOT_ID}/call`;

const generateCallerId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `autocare-${crypto.randomUUID()}`;
  }
  return `autocare-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
};

export function KippsVoiceAgent({
  botId = DEFAULT_BOT_ID,
  baseUrl = DEFAULT_BASE_URL,
  defaultAutoCall = false,
  defaultMinimalDesign = false,
  defaultVideoPlayer = false
}) {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [callerName, setCallerName] = useState("");
  const [formError, setFormError] = useState("");

  // Verified Kipps Embed URL options: autocall, minimal_design, video_player
  const [autocall, setAutocall] = useState(defaultAutoCall);
  const [minimalDesign, setMinimalDesign] = useState(defaultMinimalDesign);
  const [videoPlayer, setVideoPlayer] = useState(defaultVideoPlayer);

  // Active voice session state
  const [session, setSession] = useState(null); // { callerId, phoneNumber, callerName, iframeUrl }
  const [iframeLoading, setIframeLoading] = useState(false);
  const [iframeSlowWarning, setIframeSlowWarning] = useState(false);

  // Microphone permission inspection
  const [micPermission, setMicPermission] = useState("unknown"); // granted | prompt | denied | unsupported | unknown
  const [micError, setMicError] = useState("");
  const [checkingMic, setCheckingMic] = useState(false);

  const inspectMicPermission = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setMicPermission("unsupported");
      return;
    }
    if (!navigator.permissions?.query) {
      setMicPermission("prompt");
      return;
    }
    try {
      const status = await navigator.permissions.query({ name: "microphone" });
      setMicPermission(status.state);
      status.onchange = () => {
        setMicPermission(status.state);
      };
    } catch {
      setMicPermission("prompt");
    }
  }, []);

  useEffect(() => {
    inspectMicPermission();
  }, [inspectMicPermission]);

  useEffect(() => {
    if (!iframeLoading) {
      setIframeSlowWarning(false);
      return;
    }
    const timer = setTimeout(() => {
      setIframeSlowWarning(true);
    }, 10000);
    return () => clearTimeout(timer);
  }, [iframeLoading]);

  const handleRequestMicrophone = async () => {
    setMicError("");
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setMicPermission("unsupported");
      setMicError("Browser MediaDevices API is unavailable. Use HTTPS or localhost.");
      return;
    }

    setCheckingMic(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
      setMicPermission("granted");
    } catch (err) {
      const name = err?.name || "";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        setMicPermission("denied");
        setMicError(
          "Microphone access was denied. Allow microphone permissions in your browser site settings to speak with the voice agent."
        );
      } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
        setMicError("No microphone input device was detected on this system.");
      } else {
        setMicError(err?.message || "Unable to access microphone.");
      }
    } finally {
      setCheckingMic(false);
    }
  };

  const handleStartConversation = (e) => {
    e.preventDefault();
    setFormError("");

    const cleanedPhone = normalizePhone(phoneNumber);
    if (!cleanedPhone) {
      setFormError("Phone number is required to initialize a Kipps.AI voice session.");
      return;
    }
    if (!isValidPhone(cleanedPhone)) {
      setFormError("Enter a valid phone number (8–15 digits, e.g. +919876543210).");
      return;
    }

    const callerId = generateCallerId();
    const trimmedName = callerName.trim();

    const params = new URLSearchParams({
      caller_id: callerId,
      phone_number: cleanedPhone
    });

    if (trimmedName) {
      params.set("caller_name", trimmedName);
    }
    if (autocall) {
      params.set("autocall", "true");
    }
    if (minimalDesign) {
      params.set("minimal_design", "true");
    }
    if (videoPlayer) {
      params.set("video_player", "true");
    }

    const cleanBase = baseUrl.replace(/\?.*$/, "");
    const iframeUrl = `${cleanBase}?${params.toString()}`;

    setIframeLoading(true);
    setIframeSlowWarning(false);
    setSession({
      callerId,
      phoneNumber: cleanedPhone,
      callerName: trimmedName,
      iframeUrl
    });
  };

  const handleEndSession = () => {
    setSession(null);
    setIframeLoading(false);
    setIframeSlowWarning(false);
  };

  const micBadgeVariant =
    micPermission === "granted"
      ? "connected"
      : micPermission === "denied" || micPermission === "unsupported"
        ? "error"
        : "pending";

  const micBadgeLabel =
    micPermission === "granted"
      ? "Microphone Allowed"
      : micPermission === "denied"
        ? "Microphone Blocked"
        : micPermission === "unsupported"
          ? "Microphone Unavailable"
          : "Microphone Prompt Ready";

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      {/* Left: Session Setup & Embed Options */}
      <div className="rounded-2xl border border-slate-800/90 bg-[#0D1017] p-5 sm:p-6 xl:col-span-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              Start Voice Conversation
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Official Kipps.AI embed for Bot <code className="text-cyan-300">{botId}</code>
            </p>
          </div>
          <StatusBadge status={micBadgeLabel} variant={micBadgeVariant} dot />
        </div>

        {/* Microphone Permission Helper */}
        <div className="mt-4 rounded-xl border border-slate-800 bg-[#090C11] p-3.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-200">
              {micPermission === "denied" ? (
                <MicOff className="h-3.5 w-3.5 text-rose-400" />
              ) : (
                <Mic className="h-3.5 w-3.5 text-cyan-400" />
              )}
              Browser Microphone Access
            </span>
            <button
              type="button"
              onClick={handleRequestMicrophone}
              disabled={checkingMic}
              className="rounded-lg border border-slate-700 bg-[#0D1017] px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:border-cyan-500/50 hover:text-cyan-300 disabled:opacity-50"
            >
              {checkingMic ? "Checking..." : "Test / Allow Mic"}
            </button>
          </div>
          {micError && (
            <p className="mt-2 leading-relaxed text-rose-400">{micError}</p>
          )}
        </div>

        <form onSubmit={handleStartConversation} className="mt-4 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Customer Phone Number *
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
              <input
                type="tel"
                required
                disabled={Boolean(session)}
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="Enter real phone number (e.g. +919876543210)"
                className="w-full rounded-xl border border-slate-700/80 bg-[#07090D] py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-blue-500 disabled:opacity-60"
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              Passed to Kipps.AI as <code className="text-slate-400">phone_number</code>.
            </p>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Customer Name (Optional)
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
              <input
                type="text"
                disabled={Boolean(session)}
                value={callerName}
                onChange={(e) => setCallerName(e.target.value)}
                placeholder="e.g. Rahul Sharma"
                className="w-full rounded-xl border border-slate-700/80 bg-[#07090D] py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-blue-500 disabled:opacity-60"
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              Passed to Kipps.AI as <code className="text-slate-400">caller_name</code> when
              provided.
            </p>
          </div>

          {/* Supported Kipps Embed URL Options */}
          <div className="rounded-xl border border-slate-800/80 bg-[#090C11] p-3.5">
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-slate-300">
              <SlidersHorizontal className="h-3.5 w-3.5 text-cyan-400" />
              Kipps Embed Options
            </div>
            <div className="space-y-2 text-xs">
              <label className="flex cursor-pointer items-center justify-between gap-2 text-slate-300">
                <span>
                  Start Call Automatically{" "}
                  <code className="text-[10px] text-slate-500">(autocall=true)</code>
                </span>
                <input
                  type="checkbox"
                  disabled={Boolean(session)}
                  checked={autocall}
                  onChange={(e) => setAutocall(e.target.checked)}
                  className="h-4 w-4 accent-cyan-400"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between gap-2 text-slate-300">
                <span>
                  Minimal Design{" "}
                  <code className="text-[10px] text-slate-500">(minimal_design=true)</code>
                </span>
                <input
                  type="checkbox"
                  disabled={Boolean(session)}
                  checked={minimalDesign}
                  onChange={(e) => setMinimalDesign(e.target.checked)}
                  className="h-4 w-4 accent-cyan-400"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between gap-2 text-slate-300">
                <span>
                  Video Player{" "}
                  <code className="text-[10px] text-slate-500">(video_player=true)</code>
                </span>
                <input
                  type="checkbox"
                  disabled={Boolean(session)}
                  checked={videoPlayer}
                  onChange={(e) => setVideoPlayer(e.target.checked)}
                  className="h-4 w-4 accent-cyan-400"
                />
              </label>
            </div>
          </div>

          {formError && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
              {formError}
            </div>
          )}

          {!session ? (
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:brightness-110"
            >
              <PhoneCall className="h-4 w-4" />
              Start Conversation
            </button>
          ) : (
            <button
              type="button"
              onClick={handleEndSession}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 px-5 py-3 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/25"
            >
              <PhoneOff className="h-4 w-4" />
              End / Reset Session
            </button>
          )}
        </form>

        {session && (
          <div className="animate-fade-slide mt-4 space-y-1.5 rounded-xl border border-slate-800 bg-[#090C11] p-3.5 text-[11px]">
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Session caller_id</span>
              <span className="truncate font-mono text-cyan-300">{session.callerId}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">phone_number</span>
              <span className="font-mono text-slate-200">{session.phoneNumber}</span>
            </div>
            {session.callerName && (
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">caller_name</span>
                <span className="text-slate-200">{session.callerName}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right: Responsive Kipps.AI Iframe Stage */}
      <div className="flex flex-col rounded-2xl border border-slate-800/90 bg-[#0D1017] p-5 sm:p-6 xl:col-span-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4 text-cyan-400" />
            <h3 className="text-sm font-semibold text-slate-100">
              Live Kipps.AI Voice Interface
            </h3>
          </div>
          {session && (
            <button
              type="button"
              onClick={handleEndSession}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#090C11] px-2.5 py-1 text-xs text-slate-300 hover:border-slate-600"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          )}
        </div>

        {!session ? (
          <div className="flex min-h-[460px] flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-[#080B10] p-6 text-center sm:min-h-[520px]">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-500/30 bg-blue-500/10 text-cyan-400">
              <Mic className="h-7 w-7" />
            </div>
            <h4 className="mt-4 text-sm font-semibold text-slate-100">
              Ready to Launch Kipps.AI Voice Session
            </h4>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
              Enter the customer&apos;s phone number (and optional name) on the left, then click{" "}
              <span className="font-semibold text-cyan-300">Start Conversation</span> to load the
              live Kipps.AI voice bot with a unique <code className="text-slate-300">caller_id</code>.
            </p>
          </div>
        ) : (
          <div className="relative min-h-[500px] flex-1 overflow-hidden rounded-2xl border border-slate-800 bg-white sm:min-h-[540px]">
            {iframeLoading && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#090C11]/95 p-6 text-center">
                <span className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
                <p className="mt-3 text-sm font-medium text-slate-200">
                  Connecting to Kipps.AI Voice Agent...
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Approve microphone permissions if prompted by your browser.
                </p>
                {iframeSlowWarning && (
                  <div className="mt-4 flex max-w-sm items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-left text-xs text-amber-200">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    <span>
                      Taking longer than expected. Verify internet connectivity to{" "}
                      <code>app.kipps.ai</code> or reset and try again.
                    </span>
                  </div>
                )}
              </div>
            )}

            <iframe
              key={session.callerId}
              src={session.iframeUrl}
              title="AutoCare AI — Kipps.AI Voice Agent"
              allow="microphone"
              onLoad={() => setIframeLoading(false)}
              className="h-[500px] w-full border-0 sm:h-[540px]"
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default KippsVoiceAgent;
