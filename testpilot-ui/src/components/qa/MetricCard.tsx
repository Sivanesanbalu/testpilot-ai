"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface MetricCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  trend?: { value: number; isUp: boolean };
  color?: "emerald" | "violet" | "amber" | "rose" | "blue" | "cyan";
  className?: string;
}

const colorMap = {
  emerald: { bg: "from-emerald-500/10 to-emerald-400/5", border: "border-emerald-500/15", text: "text-emerald-400", icon: "bg-emerald-500/15" },
  violet: { bg: "from-violet-500/10 to-violet-400/5", border: "border-violet-500/15", text: "text-violet-400", icon: "bg-violet-500/15" },
  amber: { bg: "from-amber-500/10 to-amber-400/5", border: "border-amber-500/15", text: "text-amber-400", icon: "bg-amber-500/15" },
  rose: { bg: "from-rose-500/10 to-rose-400/5", border: "border-rose-500/15", text: "text-rose-400", icon: "bg-rose-500/15" },
  blue: { bg: "from-blue-500/10 to-blue-400/5", border: "border-blue-500/15", text: "text-blue-400", icon: "bg-blue-500/15" },
  cyan: { bg: "from-cyan-500/10 to-cyan-400/5", border: "border-cyan-500/15", text: "text-cyan-400", icon: "bg-cyan-500/15" },
};

export function MetricCard({ label, value, icon, trend, color = "emerald", className }: MetricCardProps) {
  const c = colorMap[color];
  return (
    <motion.div
      whileHover={{ y: -2, scale: 1.01 }}
      className={cn(
        "relative overflow-hidden rounded-2xl p-4 border bg-gradient-to-br backdrop-blur-sm",
        c.bg, c.border, className,
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1.5">
          <p className="text-[11px] font-medium text-white/40 uppercase tracking-wider">{label}</p>
          <p className={cn("text-2xl font-bold tracking-tight", c.text)}>{value}</p>
          {trend && (
            <div className="flex items-center gap-1">
              <span className={cn("text-xs font-medium", trend.isUp ? "text-emerald-400" : "text-rose-400")}>
                {trend.isUp ? "+" : ""}{trend.value}%
              </span>
              <span className="text-[10px] text-white/30">vs last week</span>
            </div>
          )}
        </div>
        <div className={cn("size-10 rounded-xl flex items-center justify-center shrink-0", c.icon)}>
          {icon}
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.04] to-transparent" />
    </motion.div>
  );
}
