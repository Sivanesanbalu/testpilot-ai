"use client";

import { motion } from "framer-motion";
import { BrainCircuit } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AIFailureInsight } from "@/types/synthetic-monitoring";

interface Props {
  data: AIFailureInsight[];
}

export function AIFailureAnalysis({ data }: Props) {
  const severityBadge = (severity: AIFailureInsight["severity"]) => {
    switch (severity) {
      case "high":
        return "bg-red-500/20 text-red-400 border-red-500/30";
      case "medium":
        return "bg-amber-500/20 text-amber-400 border-amber-500/30";
      case "low":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="bg-[#111] border border-white/10 rounded-xl p-4 space-y-4"
    >
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-3">
        <BrainCircuit className="w-5 h-5 text-cyan-500" />
        <h3 className="text-sm font-semibold text-white/90">
          AI Failure Analysis
        </h3>
      </div>

      {/* Insights List */}
      {data.length === 0 && (
        <p className="text-sm text-white/40 text-center py-6">
          No failure insights available.
        </p>
      )}

      {data.map((insight, index) => (
        <motion.div
          key={insight.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
          className="border border-white/10 rounded-lg p-3 space-y-3"
        >
          {/* Title row */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-sm font-medium text-white/90 truncate">
                {insight.journeyName}
              </span>
              <span className="text-xs text-white/50 whitespace-nowrap">
                ({insight.failureCount} failures)
              </span>
            </div>
            <span
              className={cn(
                "text-[10px] font-semibold px-2 py-0.5 rounded-full border uppercase tracking-wider shrink-0",
                severityBadge(insight.severity)
              )}
            >
              {insight.severity}
            </span>
          </div>

          {/* Time window */}
          <p className="text-[11px] text-white/40">
            Time window: {insight.timeWindow}
          </p>

          {/* Root cause - amber box */}
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-2.5">
            <p className="text-[11px] font-semibold text-amber-400 mb-0.5">
              Root Cause
            </p>
            <p className="text-xs text-white/70 leading-relaxed">
              {insight.rootCause}
            </p>
          </div>

          {/* Recommendation - cyan box */}
          <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-lg p-2.5">
            <p className="text-[11px] font-semibold text-cyan-400 mb-0.5">
              Recommendation
            </p>
            <p className="text-xs text-white/70 leading-relaxed">
              {insight.recommendation}
            </p>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}