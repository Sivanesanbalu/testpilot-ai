"use client";

import { motion } from "framer-motion";
import { Activity, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SyntheticHealthScore } from "@/types/synthetic-monitoring";

interface Props {
  data: SyntheticHealthScore;
}

export function SyntheticHealthScoreCard({ data }: Props) {
  const colorClass =
    data.score >= 95 ? "text-emerald-400" :
    data.score >= 85 ? "text-yellow-400" :
    "text-red-400";

  const bgClass =
    data.score >= 95 ? "bg-emerald-500/10 border-emerald-500/20" :
    data.score >= 85 ? "bg-yellow-500/10 border-yellow-500/20" :
    "bg-red-500/10 border-red-500/20";

  const barColor =
    data.score >= 95 ? "bg-emerald-500" :
    data.score >= 85 ? "bg-yellow-500" :
    "bg-red-500";

  return (
    <motion.div
      whileHover={{ y: -2, scale: 1.01 }}
      className="bg-[#111] border border-white/10 rounded-xl p-4 flex flex-col justify-between"
    >
      <p className="text-sm text-muted-foreground flex items-center gap-1.5">
        <Activity className="w-4 h-4 text-cyan-500" />
        Synthetic Health Score
      </p>
      <div className="mt-2">
        <div className="flex items-baseline justify-between">
          <span className={cn("text-2xl font-bold", colorClass)}>
            {data.score}/100
          </span>
          <span className="text-xs font-medium flex items-center gap-1 text-lime-400">
            <TrendingUp className="w-3.5 h-3.5" />
            ↑ +{data.trend} points
          </span>
        </div>
        <span className={cn("inline-block mt-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border", bgClass, colorClass)}>
          {data.status}
        </span>
        <p className="text-[10px] text-muted-foreground mt-1.5">Compared to previous period</p>
      </div>
      {/* Health bar */}
      <div className="mt-3 w-full bg-white/5 rounded-full h-1.5">
        <div
          className={cn("h-1.5 rounded-full transition-all duration-500", barColor)}
          style={{ width: `${data.score}%` }}
        />
      </div>
    </motion.div>
  );
}
