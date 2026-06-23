"use client";

import { type FC, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import type {
  RunDetails,
  ConsoleLog,
  NetworkRequest,
} from "@/types/synthetic-monitoring";

// ─── Log Level Badge ─────────────────────────────────
const LogBadge: FC<{ level: ConsoleLog["level"] }> = ({ level }) => {
  const colors: Record<ConsoleLog["level"], string> = {
    log: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    warn: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    error: "bg-red-500/20 text-red-400 border-red-500/30",
    info: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
  };
  return (
    <span
      className={cn(
        "inline-block px-2 py-0.5 rounded text-[11px] font-semibold uppercase tracking-wider border",
        colors[level]
      )}
    >
      {level}
    </span>
  );
};

// ─── Status Badge ────────────────────────────────────
const StatusBadge: FC<{ status: RunDetails["status"] }> = ({ status }) => {
  const colors: Record<RunDetails["status"], string> = {
    Passed: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    Failed: "bg-red-500/20 text-red-400 border-red-500/30",
    Warning: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    Skipped: "bg-zinc-500/20 text-zinc-400 border-zinc-500/30",
  };
  return (
    <span
      className={cn(
        "inline-block px-2.5 py-0.5 rounded text-xs font-semibold border",
        colors[status]
      )}
    >
      {status}
    </span>
  );
};

// ─── Stat Row ────────────────────────────────────────
const StatRow: FC<{ label: string; value: string | number }> = ({
  label,
  value,
}) => (
  <div className="flex items-center justify-between py-2 border-b border-white/5 last:border-b-0">
    <span className="text-sm text-zinc-400">{label}</span>
    <span className="text-sm font-medium text-zinc-200">{value ?? "—"}</span>
  </div>
);

// ─── Network Request Row ─────────────────────────────
const NetworkRow: FC<{ req: NetworkRequest }> = ({ req }) => {
  const statusColor =
    req.statusCode >= 200 && req.statusCode < 300
      ? "text-emerald-400"
      : req.statusCode >= 300 && req.statusCode < 400
        ? "text-amber-400"
        : "text-red-400";

  return (
    <div className="flex items-center gap-3 py-2 px-3 rounded-lg bg-white/5 border border-white/5 text-sm">
      <span className="text-[11px] font-mono font-semibold text-zinc-500 w-8 shrink-0">
        {req.method}
      </span>
      <span className="flex-1 truncate text-zinc-300 font-mono text-xs">
        {req.url}
      </span>
      <span className={cn("font-mono text-xs font-semibold w-10 text-right", statusColor)}>
        {req.statusCode}
      </span>
      <span className="text-zinc-400 font-mono text-xs w-16 text-right">
        {req.responseTime}
      </span>
    </div>
  );
};

// ─── Section Title ───────────────────────────────────
const SectionTitle: FC<{ title: string }> = ({ title }) => (
  <h3 className="text-sm font-semibold text-zinc-100 tracking-tight mb-3">
    {title}
  </h3>
);

// ═══════════════════════════════════════════════════════
//  Main Component
// ═══════════════════════════════════════════════════════
interface Props {
  run: RunDetails | null;
  onClose: () => void;
}

const RunDetailsDrawer: FC<Props> = ({ run, onClose }) => {
  const [screenshotModal, setScreenshotModal] = useState<{
    src: string;
    label: string;
  } | null>(null);

  return (
    <>
      {/* Overlay */}
      <AnimatePresence>
        {run && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      {/* Drawer */}
      <AnimatePresence>
        {run && (
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 z-50 h-full w-[520px] max-w-full bg-[#0a0a0a] border-l border-white/10 shadow-2xl overflow-y-auto"
          >
            {/* ── Header ─────────────────────────── */}
            <div className="sticky top-0 z-10 bg-[#0a0a0a]/80 backdrop-blur-md border-b border-white/10 px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-2 h-2 rounded-full bg-cyan-400 shrink-0" />
                <h2 className="text-sm font-semibold text-zinc-100 truncate">
                  {run.executionId}
                </h2>
              </div>
              <button
                onClick={onClose}
                className="shrink-0 p-1.5 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="p-5 space-y-6">
              {/* ── General Info ──────────────────── */}
              <section>
                <SectionTitle title="General Info" />
                <div className="bg-[#111] border border-white/10 rounded-xl p-4 space-y-1">
                  <StatRow label="Journey Name" value={run.journeyName} />
                  <StatRow label="Browser" value={run.browser} />
                  <StatRow label="Device" value={run.device} />
                  <StatRow label="Environment" value={run.environment} />
                  <div className="flex items-center justify-between py-2 border-b border-white/5">
                    <span className="text-sm text-zinc-400">Status</span>
                    <StatusBadge status={run.status} />
                  </div>
                  <StatRow label="Duration" value={run.duration} />
                  <StatRow label="Execution Time" value={run.executionTime} />
                </div>
              </section>

              {/* ── Failure Information ───────────── */}
              {run.failureInfo && (
                <section>
                  <SectionTitle title="Failure Information" />
                  <div className="bg-red-950/20 border border-red-500/20 rounded-xl p-4 space-y-1">
                    <StatRow
                      label="Failed Step"
                      value={run.failureInfo.failedStep}
                    />
                    <StatRow
                      label="Failure Reason"
                      value={run.failureInfo.failureReason}
                    />
                    <StatRow
                      label="Selector"
                      value={run.failureInfo.selector}
                    />
                    <StatRow
                      label="Error Message"
                      value={run.failureInfo.errorMessage}
                    />
                    <StatRow
                      label="Expected Result"
                      value={run.failureInfo.expectedResult}
                    />
                    <StatRow
                      label="Actual Result"
                      value={run.failureInfo.actualResult}
                    />
                  </div>
                </section>
              )}

              {/* ── Console Logs ──────────────────── */}
              <section>
                <SectionTitle title="Console Logs" />
                <div className="bg-[#111] border border-white/10 rounded-xl p-3 max-h-48 overflow-y-auto space-y-1.5">
                  {run.consoleLogs.length === 0 && (
                    <p className="text-sm text-zinc-500 text-center py-4">
                      No console logs recorded
                    </p>
                  )}
                  {run.consoleLogs.map((log, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2.5 py-1.5 px-2 rounded-lg bg-white/[0.02] text-xs font-mono"
                    >
                      <span className="text-zinc-600 shrink-0 w-20 text-right">
                        {log.timestamp}
                      </span>
                      <LogBadge level={log.level} />
                      <span className="text-zinc-300 whitespace-pre-wrap break-all">
                        {log.message}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* ── Network Requests ──────────────── */}
              <section>
                <SectionTitle title="Network Requests" />
                <div className="bg-[#111] border border-white/10 rounded-xl p-3 space-y-1 max-h-60 overflow-y-auto">
                  {run.networkRequests.length === 0 && (
                    <p className="text-sm text-zinc-500 text-center py-4">
                      No network requests recorded
                    </p>
                  )}
                  {run.networkRequests.map((req, i) => (
                    <NetworkRow key={i} req={req} />
                  ))}
                </div>
              </section>

              {/* ── Screenshot Evidence ───────────── */}
              {run.screenshots && (
                <section>
                  <SectionTitle title="Screenshot Evidence" />
                  <div className="grid grid-cols-2 gap-3">
                    <div
                      className="bg-[#111] border border-white/10 rounded-xl overflow-hidden cursor-pointer group relative"
                      onClick={() =>
                        setScreenshotModal({
                          src: run.screenshots!.before,
                          label: "Before Failure",
                        })
                      }
                    >
                      <div className="aspect-[4/3] bg-zinc-800/50 flex items-center justify-center overflow-hidden">
                        <img
                          src={run.screenshots.before}
                          alt="Before failure"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="text-xs font-semibold text-white bg-black/60 px-3 py-1.5 rounded-lg">
                          View Full
                        </span>
                      </div>
                      <div className="p-2 text-center text-[11px] font-medium text-zinc-400">
                        Before Failure
                      </div>
                    </div>
                    <div
                      className="bg-[#111] border border-white/10 rounded-xl overflow-hidden cursor-pointer group relative"
                      onClick={() =>
                        setScreenshotModal({
                          src: run.screenshots!.after,
                          label: "After Failure",
                        })
                      }
                    >
                      <div className="aspect-[4/3] bg-zinc-800/50 flex items-center justify-center overflow-hidden">
                        <img
                          src={run.screenshots.after}
                          alt="After failure"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="text-xs font-semibold text-white bg-black/60 px-3 py-1.5 rounded-lg">
                          View Full
                        </span>
                      </div>
                      <div className="p-2 text-center text-[11px] font-medium text-zinc-400">
                        After Failure
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* ── AI Investigation ──────────────── */}
              {run.aiInvestigation && (
                <section>
                  <SectionTitle title="AI Investigation" />
                  <div className="space-y-3">
                    <div className="bg-amber-950/20 border border-amber-500/20 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <svg
                          className="w-4 h-4 text-amber-400"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        <span className="text-xs font-semibold text-amber-300 uppercase tracking-wider">
                          Root Cause
                        </span>
                      </div>
                      <p className="text-sm text-zinc-300 leading-relaxed">
                        {run.aiInvestigation.rootCause}
                      </p>
                    </div>
                    <div className="bg-cyan-950/20 border border-cyan-500/20 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <svg
                          className="w-4 h-4 text-cyan-400"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                          />
                        </svg>
                        <span className="text-xs font-semibold text-cyan-300 uppercase tracking-wider">
                          Recommendation
                        </span>
                      </div>
                      <p className="text-sm text-zinc-300 leading-relaxed">
                        {run.aiInvestigation.recommendation}
                      </p>
                    </div>
                  </div>
                </section>
              )}

              {/* Bottom padding */}
              <div className="h-8" />
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ── Screenshot Modal ─────────────────────── */}
      <AnimatePresence>
        {screenshotModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm flex items-center justify-center p-6"
            onClick={() => setScreenshotModal(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative max-w-3xl w-full bg-[#111] border border-white/10 rounded-2xl overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-5 py-3 border-b border-white/10">
                <span className="text-sm font-semibold text-zinc-200">
                  {screenshotModal.label}
                </span>
                <div className="flex items-center gap-2">
                  <a
                    href={screenshotModal.src}
                    download
                    className="text-xs px-3 py-1.5 rounded-lg bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 transition-colors font-medium"
                  >
                    Download
                  </a>
                  <button
                    onClick={() => setScreenshotModal(null)}
                    className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-zinc-200 transition-colors"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
              </div>
              <div className="bg-zinc-900/50 flex items-center justify-center p-4">
                <img
                  src={screenshotModal.src}
                  alt={screenshotModal.label}
                  className="max-w-full max-h-[70vh] object-contain rounded-lg"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default RunDetailsDrawer;