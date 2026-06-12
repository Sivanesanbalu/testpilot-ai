"use client";

import { motion } from "framer-motion";
import {
  CheckCircle2,
  AlertTriangle,
  PlayCircle,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useReports } from "@/hooks/useReports";

type ActivityType =
  | "passed"
  | "running"
  | "failed";

const kindStyles: Record<
  ActivityType,
  {
    icon: LucideIcon;
    gradient: string;
  }
> = {
  running: {
    icon: PlayCircle,
    gradient:
      "bg-gradient-to-r from-blue-500 to-cyan-500",
  },

  passed: {
    icon: CheckCircle2,
    gradient:
      "bg-gradient-to-r from-green-500 to-emerald-500",
  },

  failed: {
    icon: AlertTriangle,
    gradient:
      "bg-gradient-to-r from-red-500 to-orange-500",
  },
};

export function RecentActivity() {
  const {
    data = [],
    isLoading,
  } = useReports();

  if (isLoading) {
    return (
      <div className="glass rounded-2xl p-5 h-full">
        Loading activity...
      </div>
    );
  }

  return (
    <div className="glass rounded-2xl p-5 h-full">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-sm font-semibold">
            Recent Test Runs
          </h3>

          <p className="text-xs text-muted-foreground">
            Latest QA activity across your workspace
          </p>
        </div>

        <span className="px-2 py-1 text-xs rounded-lg bg-purple-500/10 text-purple-400">
          Live
        </span>
      </div>

      <ol className="relative">
        <div className="absolute left-[18px] top-0 bottom-0 w-px bg-border" />

        {data.slice(0, 10).map(
          (report: any, index: number) => {
            const status: ActivityType =
              report.grade === "A"
                ? "passed"
                : report.grade === "B"
                ? "running"
                : "failed";

            const {
              icon: Icon,
              gradient,
            } = kindStyles[status];

            return (
              <motion.li
                key={report.id}
                initial={{
                  opacity: 0,
                  x: -12,
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                }}
                transition={{
                  delay: index * 0.08,
                }}
                className="relative flex gap-3 items-start pb-5 last:pb-0 group"
              >
                <div
                  className={cn(
                    "relative z-10 size-9 rounded-xl flex items-center justify-center shadow-lg",
                    gradient
                  )}
                >
                  <Icon className="size-4 text-white" />
                </div>

                <div className="flex-1 rounded-xl p-2 transition group-hover:bg-white/5">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium">
                      {report.website}
                    </div>

                    <div className="text-[11px] text-muted-foreground">
                      Recent
                    </div>
                  </div>

                  <div className="text-xs text-muted-foreground mt-1">
                    Score: {report.overall_score} • Grade {report.grade}
                  </div>
                </div>
              </motion.li>
            );
          }
        )}
      </ol>
    </div>
  );
}
