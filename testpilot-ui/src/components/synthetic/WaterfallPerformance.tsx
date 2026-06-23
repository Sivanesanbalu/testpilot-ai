"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { WaterfallData } from "@/types/synthetic-monitoring";

// ─── Constants ───────────────────────────────────────
const CATEGORY_COLORS = {
  network: "#3b82f6",    // Blue
  backend: "#8b5cf6",    // Purple
  frontend: "#22c55e",   // Green
} as const;

const CATEGORY_LABELS = {
  network: "Network",
  backend: "Backend",
  frontend: "Frontend",
} as const;

interface MetricItem {
  label: string;
  key: keyof WaterfallData;
  category: keyof typeof CATEGORY_COLORS;
  durationMs: number;
}

const buildMetrics = (data: WaterfallData): MetricItem[] => [
  { label: "DNS", key: "dns", category: "network", durationMs: data.dns },
  { label: "TCP", key: "tcp", category: "network", durationMs: data.tcp },
  { label: "SSL", key: "ssl", category: "network", durationMs: data.ssl },
  { label: "TTFB", key: "ttfb", category: "network", durationMs: data.ttfb },
  { label: "DOM Load", key: "domLoad", category: "frontend", durationMs: data.domLoad },
  { label: "Resource Download", key: "resourceDownload", category: "frontend", durationMs: data.resourceDownload },
  { label: "Page Load Complete", key: "pageLoadComplete", category: "frontend", durationMs: data.pageLoadComplete },
];

// ─── Props ────────────────────────────────────────────
interface Props {
  data: WaterfallData | null;
  executionName: string;
}

// ═══════════════════════════════════════════════════════
//  Category Label Row
// ═══════════════════════════════════════════════════════
function CategoryLabel({ category }: { category: keyof typeof CATEGORY_COLORS }) {
  const color = CATEGORY_COLORS[category];
  return (
    <div className="flex items-center gap-2 py-1.5">
      <div
        className="w-2.5 h-2.5 rounded-full shrink-0"
        style={{ backgroundColor: color }}
      />
      <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
        {CATEGORY_LABELS[category]}
      </span>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
//  Single Waterfall Bar
// ═══════════════════════════════════════════════════════
function WaterfallBar({
  label,
  durationMs,
  maxDuration,
  color,
  isBottleneck,
}: {
  label: string;
  durationMs: number;
  maxDuration: number;
  color: string;
  isBottleneck: boolean;
}) {
  const widthPct = maxDuration > 0 ? (durationMs / maxDuration) * 100 : 0;

  return (
    <div className="flex items-center gap-3 py-2 group">
      {/* Label */}
      <span className="w-[130px] shrink-0 text-sm text-zinc-300 font-medium">
        {label}
      </span>

      {/* Bar track */}
      <div className="flex-1 h-7 bg-white/[0.04] rounded-md overflow-hidden relative">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${widthPct}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className={cn(
            "h-full rounded-md relative",
            isBottleneck && "ring-1 ring-amber-400/50"
          )}
          style={{ backgroundColor: color }}
        >
          {isBottleneck && (
            <div className="absolute right-1 top-1/2 -translate-y-1/2">
              <span className="text-[10px] font-bold text-white drop-shadow-md">
                ⚠
              </span>
            </div>
          )}
        </motion.div>
      </div>

      {/* Value */}
      <span
        className={cn(
          "w-[60px] shrink-0 text-right text-sm font-mono",
          isBottleneck ? "text-amber-400 font-semibold" : "text-zinc-400"
        )}
      >
        {durationMs}ms
      </span>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
//  Main Component
// ═══════════════════════════════════════════════════════
export function WaterfallPerformance({ data, executionName }: Props) {
  if (!data) {
    return (
      <motion.div
        whileHover={{ y: -2, scale: 1.01 }}
        className="bg-[#111] border border-white/10 rounded-xl p-5"
      >
        <div className="flex items-center justify-center h-40 text-sm text-zinc-500">
          No waterfall data available for &ldquo;{executionName}&rdquo;
        </div>
      </motion.div>
    );
  }

  const metrics = buildMetrics(data);
  const maxDuration = Math.max(...metrics.map((m) => m.durationMs), 1);

  return (
    <motion.div
      whileHover={{ y: -2, scale: 1.01 }}
      className="bg-[#111] border border-white/10 rounded-xl p-5 space-y-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-zinc-100 tracking-tight">
          Waterfall Performance
        </h3>
        <span className="text-[11px] text-zinc-500 font-mono">
          {executionName}
        </span>
      </div>

      {/* Category Legend */}
      <div className="flex items-center gap-4">
        {(Object.entries(CATEGORY_LABELS) as [keyof typeof CATEGORY_COLORS, string][]).map(
          ([key, label]) => (
            <div key={key} className="flex items-center gap-1.5">
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: CATEGORY_COLORS[key] }}
              />
              <span className="text-[10px] text-zinc-500">{label}</span>
            </div>
          )
        )}
      </div>

      {/* Network Category */}
      <div className="space-y-0.5">
        <CategoryLabel category="network" />
        <div className="pl-4 border-l-2 border-blue-500/20">
          {metrics
            .filter((m) => m.category === "network")
            .map((m) => (
              <WaterfallBar
                key={m.label}
                label={m.label}
                durationMs={m.durationMs}
                maxDuration={maxDuration}
                color={CATEGORY_COLORS.network}
                isBottleneck={m.label === data.bottleneckLabel}
              />
            ))}
        </div>
      </div>

      {/* Frontend Category */}
      <div className="space-y-0.5">
        <CategoryLabel category="frontend" />
        <div className="pl-4 border-l-2 border-green-500/20">
          {metrics
            .filter((m) => m.category === "frontend")
            .map((m) => (
              <WaterfallBar
                key={m.label}
                label={m.label}
                durationMs={m.durationMs}
                maxDuration={maxDuration}
                color={CATEGORY_COLORS.frontend}
                isBottleneck={m.label === data.bottleneckLabel}
              />
            ))}
        </div>
      </div>

      {/* Total */}
      <div className="flex items-center justify-between border-t border-white/10 pt-3">
        <span className="text-sm font-semibold text-zinc-200">Total</span>
        <span className="text-sm font-mono font-semibold text-zinc-100">
          {data.dns + data.tcp + data.ssl + data.ttfb + data.domLoad + data.resourceDownload + data.pageLoadComplete}ms
        </span>
      </div>

      {/* Bottleneck + AI Recommendation */}
      <div className="bg-amber-950/20 border border-amber-500/20 rounded-xl p-4 space-y-2">
        <div className="flex items-center gap-2">
          <svg
            className="w-4 h-4 text-amber-400 shrink-0"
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
            Bottleneck Detected
          </span>
        </div>
        <p className="text-sm text-zinc-300">
          <span className="font-medium text-amber-400">{data.bottleneckLabel}</span>{" "}
          took <span className="font-mono text-amber-400">{data.bottleneckMs}ms</span>
        </p>
        <div className="flex items-start gap-2 pt-1">
          <svg
            className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0"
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
          <span className="text-sm text-zinc-300 leading-relaxed">
            {data.aiRecommendation}
          </span>
        </div>
      </div>
    </motion.div>
  );
}