"use client";

import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { TrendDataPoint, TrendMetric } from "@/types/synthetic-monitoring";
import { MOCK_TREND_DATA, MOCK_TREND_TIME_FILTERS } from "@/data/mock-synthetic-data";
import { cn } from "@/lib/utils";

const CHART_CONFIG: {
  metric: TrendMetric;
  label: string;
  color: string;
  unit: string;
  decimals?: number;
}[] = [
  { metric: "success_rate", label: "Success Rate", color: "#22c55e", unit: "%", decimals: 1 },
  { metric: "failure_count", label: "Failure Count", color: "#ef4444", unit: "" },
  { metric: "duration", label: "Duration", color: "#f59e0b", unit: "s", decimals: 1 },
  { metric: "availability", label: "Availability", color: "#3b82f6", unit: "%", decimals: 2 },
];

interface TooltipPayloadEntry {
  value: number;
  color: string;
  name: string;
}

function CustomTooltip({
  active,
  payload,
  label,
  unit,
  decimals,
}: {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  label?: string;
  unit: string;
  decimals?: number;
}) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-lg border border-white/10 bg-[#1a1a1a] px-3 py-2 shadow-xl">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="text-sm font-semibold text-white">
        {payload[0].value.toFixed(decimals ?? 0)}
        {unit}
      </p>
    </div>
  );
}

export function HistoricalTrends() {
  const [activeFilter, setActiveFilter] = useState<string>("24 Hours");

  // In a real app, this would fetch data based on the filter.
  // For now we use the mock data which simulates a 24-hour window.
  const trendData = MOCK_TREND_DATA;

  return (
    <div className="space-y-6">
      {/* Time Filter Bar */}
      <div className="flex items-center gap-2">
        {MOCK_TREND_TIME_FILTERS.map((filter) => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={cn(
              "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
              activeFilter === filter
                ? "bg-white/10 text-white"
                : "text-gray-400 hover:text-white hover:bg-white/5"
            )}
          >
            {filter}
          </button>
        ))}
      </div>

      {/* 2x2 Grid of Charts */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {CHART_CONFIG.map(({ metric, label, color, unit, decimals }) => {
          const data: TrendDataPoint[] = trendData[metric] ?? [];
          return (
            <div
              key={metric}
              className="rounded-xl border border-white/10 bg-[#111] p-4"
            >
              <h3 className="mb-4 text-sm font-medium text-gray-300">{label}</h3>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis
                      dataKey="timestamp"
                      tick={{ fill: "#6b7280", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "#6b7280", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      domain={["auto", "auto"]}
                    />
                    <Tooltip
                      content={<CustomTooltip unit={unit} decimals={decimals} />}
                      cursor={{ stroke: "rgba(255,255,255,0.1)", strokeWidth: 1 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke={color}
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4, fill: color }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}