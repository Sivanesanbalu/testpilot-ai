"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  TrendingUp,
  TrendingDown,
  Rocket,
  ShieldCheck,
  Activity,
  Bug,
} from "lucide-react";
import { cn } from "@/lib/utils";

const icons = {
  rocket: Rocket,
  shield: ShieldCheck,
  activity: Activity,
  bug: Bug,
};

interface StatCardProps {
  label: string;
  value: number;
  suffix?: string;
  trend: number;
  icon: keyof typeof icons;
  gradient: string;
  delay?: number;
}

function useCounter(target: number, duration = 1200) {
  const [n, setN] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();

    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);

      setN(target * eased);

      if (p < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return n;
}

export function StatCard({
  label,
  value,
  suffix,
  trend,
  icon,
  gradient,
  delay = 0,
}: StatCardProps) {
  const n = useCounter(value);
  const positive = trend >= 0;

  const Icon = icons[icon];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -4 }}
      className="group relative overflow-hidden rounded-2xl glass p-5 transition-shadow hover:shadow-glow"
    >
      <div
        className={cn(
          "absolute -top-12 -right-12 size-40 rounded-full opacity-30 blur-3xl transition-opacity group-hover:opacity-50",
          gradient
        )}
      />

      <div className="relative flex items-start justify-between">
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">
            {label}
          </div>

          <div className="mt-2 text-3xl font-semibold tracking-tight">
            {Math.round(n).toLocaleString()}
            {suffix && (
              <span className="text-lg text-muted-foreground ml-1">
                {suffix}
              </span>
            )}
          </div>

          <div
            className={cn(
              "mt-2 inline-flex items-center gap-1 text-xs font-medium",
              positive ? "text-green-500" : "text-red-500"
            )}
          >
            {positive ? (
              <TrendingUp className="size-3" />
            ) : (
              <TrendingDown className="size-3" />
            )}

            {positive ? "+" : ""}
            {trend}% this week
          </div>
        </div>

        <div
          className={cn(
            "size-11 rounded-xl flex items-center justify-center shadow-glow",
            gradient
          )}
        >
          <Icon className="size-5 text-white" />
        </div>
      </div>
    </motion.div>
  );
}