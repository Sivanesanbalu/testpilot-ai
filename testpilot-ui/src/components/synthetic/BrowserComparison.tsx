"use client";

import { motion } from "framer-motion";
import { Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BrowserComparison as BrowserComparisonType } from "@/types/synthetic-monitoring";

interface Props {
  data: BrowserComparisonType[];
}

export function BrowserComparison({ data }: Props) {
  if (!data || data.length === 0) {
    return null;
  }

  return (
    <motion.div
      whileHover={{ y: -2, scale: 1.01 }}
      className="bg-[#111] border border-white/10 rounded-xl p-5"
    >
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <Globe className="w-5 h-5 text-cyan-500" />
        Browser Coverage & Comparison
      </h2>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10">
              <th className="text-left py-3 px-2 font-medium text-muted-foreground">Browser</th>
              <th className="text-left py-3 px-2 font-medium text-muted-foreground">Success Rate</th>
              <th className="text-left py-3 px-2 font-medium text-muted-foreground">Avg Duration</th>
              <th className="text-left py-3 px-2 font-medium text-muted-foreground">Failures</th>
              <th className="text-left py-3 px-2 font-medium text-muted-foreground">Status</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item, index) => {
              const successBarWidth = Math.min(item.successRate, 100);
              const barColor =
                item.successRate >= 98
                  ? "bg-emerald-500"
                  : item.successRate >= 95
                    ? "bg-yellow-500"
                    : "bg-red-500";

              return (
                <tr
                  key={item.browser}
                  className={cn(
                    "border-b border-white/5 transition-colors hover:bg-white/[0.02]",
                    item.isWorst && "bg-red-500/5"
                  )}
                >
                  <td className="py-3 px-2">
                    <span className="font-medium">{item.browser}</span>
                  </td>
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${successBarWidth}%` }}
                          transition={{ duration: 0.6, delay: index * 0.1 }}
                          className={cn("h-full rounded-full", barColor)}
                        />
                      </div>
                      <span className="text-xs font-semibold w-10 text-right">
                        {item.successRate}%
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-muted-foreground">
                    {item.averageDuration}
                  </td>
                  <td className="py-3 px-2">
                    <span
                      className={cn(
                        "font-medium",
                        item.failureCount > 20
                          ? "text-red-400"
                          : item.failureCount > 5
                            ? "text-yellow-400"
                            : "text-muted-foreground"
                      )}
                    >
                      {item.failureCount}
                    </span>
                  </td>
                  <td className="py-3 px-2">
                    {item.isWorst ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-500/20 text-red-400 border border-red-500/30">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                        Highest Failure Rate
                      </span>
                    ) : (
                      <span className="text-[10px] text-muted-foreground">
                        Normal
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}