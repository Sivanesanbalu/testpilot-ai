"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { History } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ExecutionHistoryEntry, JourneyStatus } from "@/types/synthetic-monitoring";

interface Props {
  data: ExecutionHistoryEntry[];
  onSelectEntry?: (entry: ExecutionHistoryEntry) => void;
}

const statusColorMap: Record<JourneyStatus, string> = {
  Passed: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  Failed: "bg-red-500/10 text-red-400 border-red-500/20",
  Warning: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  Skipped: "bg-gray-500/10 text-gray-400 border-gray-500/20",
};

const environmentColorMap: Record<string, string> = {
  Production: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  Staging: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  Development: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
};

const filters: Array<{ label: string; value: JourneyStatus | "All" }> = [
  { label: "All", value: "All" },
  { label: "Passed", value: "Passed" },
  { label: "Failed", value: "Failed" },
  { label: "Warning", value: "Warning" },
];

function StatusBadge({ status }: { status: JourneyStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border",
        statusColorMap[status]
      )}
    >
      {status}
    </span>
  );
}

function EnvironmentBadge({ environment }: { environment: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border",
        environmentColorMap[environment] || "bg-gray-500/10 text-gray-400 border-gray-500/20"
      )}
    >
      {environment}
    </span>
  );
}

export function ExecutionHistory({ data, onSelectEntry }: Props) {
  const [activeFilter, setActiveFilter] = useState<JourneyStatus | "All">("All");

  const filteredData =
    activeFilter === "All" ? data : data.filter((entry) => entry.status === activeFilter);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#111] border border-white/10 rounded-xl p-5"
    >
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <History className="w-5 h-5 text-cyan-500" />
        Execution History
      </h2>

      {/* Filter Buttons */}
      <div className="flex items-center gap-2 mb-4">
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => setActiveFilter(f.value)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-medium transition-all border",
              activeFilter === f.value
                ? "bg-white/10 text-white border-white/20"
                : "text-gray-400 border-transparent hover:text-white hover:bg-white/5"
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-gray-500 text-xs uppercase tracking-wider border-b border-white/5">
              <th className="text-left py-3 px-2 font-medium">Execution ID</th>
              <th className="text-left py-3 px-2 font-medium">Journey Name</th>
              <th className="text-left py-3 px-2 font-medium">Status</th>
              <th className="text-left py-3 px-2 font-medium">Duration</th>
              <th className="text-left py-3 px-2 font-medium">Browser</th>
              <th className="text-left py-3 px-2 font-medium">Device</th>
              <th className="text-left py-3 px-2 font-medium">Environment</th>
              <th className="text-left py-3 px-2 font-medium">Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-8 text-gray-500">
                  No execution records found.
                </td>
              </tr>
            ) : (
              filteredData.map((entry, idx) => (
                <motion.tr
                  key={entry.executionId}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.025 }}
                  onClick={() => onSelectEntry?.(entry)}
                  className={cn(
                    "border-b border-white/5 transition-colors",
                    onSelectEntry && "cursor-pointer hover:bg-white/[0.03]"
                  )}
                >
                  <td className="py-3 px-2 font-mono text-[12px] text-gray-300">
                    {entry.executionId}
                  </td>
                  <td className="py-3 px-2 text-white">{entry.journeyName}</td>
                  <td className="py-3 px-2">
                    <StatusBadge status={entry.status} />
                  </td>
                  <td className="py-3 px-2 text-gray-300">{entry.duration}</td>
                  <td className="py-3 px-2 text-gray-300">{entry.browser}</td>
                  <td className="py-3 px-2 text-gray-300">{entry.device}</td>
                  <td className="py-3 px-2">
                    <EnvironmentBadge environment={entry.environment} />
                  </td>
                  <td className="py-3 px-2 text-gray-400 text-[12px] whitespace-nowrap">
                    {entry.timestamp}
                  </td>
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}