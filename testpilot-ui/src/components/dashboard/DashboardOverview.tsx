"use client";

import { motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Bug,
  CheckCircle2,
  Gauge,
  GitBranch,
  ShieldCheck,
  Sparkles,
  TimerReset,
  type LucideIcon,
} from "lucide-react";

import { useReports } from "@/hooks/useReports";
import { cn } from "@/lib/utils";

type Report = {
  grade?: string;
  overall_score?: number;
  website?: string;
  created_at?: string;
};

type Kpi = {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  tone: string;
  bg: string;
};

const process = [
  {
    label: "Scope",
    detail: "Validate URL, app type, and crawl surface.",
    icon: GitBranch,
  },
  {
    label: "Exercise",
    detail: "Run functional, API, visual, and browser checks.",
    icon: Activity,
  },
  {
    label: "Evidence",
    detail: "Collect defects, screenshots, video, and scores.",
    icon: Bug,
  },
  {
    label: "Release",
    detail: "Review risk, export reports, and ship with confidence.",
    icon: ShieldCheck,
  },
];

function getHealth(score: number) {
  if (score >= 85) {
    return {
      label: "Release-ready",
      tone: "text-emerald-300",
      bg: "bg-emerald-500/10 border-emerald-500/20",
    };
  }

  if (score >= 70) {
    return {
      label: "Watchlist",
      tone: "text-amber-300",
      bg: "bg-amber-500/10 border-amber-500/20",
    };
  }

  return {
    label: "Needs attention",
    tone: "text-rose-300",
    bg: "bg-rose-500/10 border-rose-500/20",
  };
}

function gradeIsPassing(grade?: string) {
  return grade === "A" || grade === "B";
}

export function DashboardOverview() {
  const { data: reports = [], isLoading } = useReports();
  const typedReports = reports as Report[];

  const averageScore = typedReports.length
    ? Math.round(
        typedReports.reduce(
          (total, report) => total + (report.overall_score || 0),
          0,
        ) / typedReports.length,
      )
    : 0;

  const passingReports = typedReports.filter((report) =>
    gradeIsPassing(report.grade),
  ).length;
  const failingReports = Math.max(typedReports.length - passingReports, 0);
  const passRate = typedReports.length
    ? Math.round((passingReports / typedReports.length) * 100)
    : 0;
  const latestReport = typedReports[0];
  const latestTarget =
    latestReport?.website?.replace(/^https?:\/\//, "").replace(/\/$/, "") ||
    "No target scanned yet";
  const health = getHealth(averageScore);

  const kpis: Kpi[] = [
    {
      label: "Release health",
      value: typedReports.length ? `${averageScore}%` : "--",
      detail: typedReports.length ? health.label : "Run your first QA scan",
      icon: ShieldCheck,
      tone: health.tone,
      bg: health.bg,
    },
    {
      label: "QA pass rate",
      value: typedReports.length ? `${passRate}%` : "--",
      detail: `${passingReports} passing reports`,
      icon: CheckCircle2,
      tone: "text-cyan-300",
      bg: "bg-cyan-500/10 border-cyan-500/20",
    },
    {
      label: "Risk queue",
      value: `${failingReports}`,
      detail: failingReports === 1 ? "report needs review" : "reports need review",
      icon: AlertTriangle,
      tone: "text-orange-300",
      bg: "bg-orange-500/10 border-orange-500/20",
    },
    {
      label: "Total reports",
      value: `${typedReports.length}`,
      detail: isLoading ? "Syncing metrics" : "live history",
      icon: Gauge,
      tone: "text-violet-300",
      bg: "bg-violet-500/10 border-violet-500/20",
    },
  ];

  return (
    <section className="rounded-2xl border border-white/8 bg-card/45 p-5 shadow-card lg:p-6">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_580px] xl:items-start">
        <div>
          <div
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs",
              health.bg,
              health.tone,
            )}
          >
            <Sparkles className="size-3.5" />
            {typedReports.length ? health.label : "Ready to analyze"}
          </div>

          <h1 className="mt-4 max-w-3xl text-3xl font-bold lg:text-4xl">
            Professional QA command center
          </h1>

          <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground lg:text-base">
            Plan scans, run autonomous checks, inspect evidence, and track
            release quality from one focused dashboard.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/8 bg-background/35 p-4">
              <div className="flex items-center gap-2 text-xs uppercase text-muted-foreground">
                <TimerReset className="size-4" />
                Latest target
              </div>
              <div className="mt-2 truncate text-sm font-semibold">
                {latestTarget}
              </div>
            </div>

            <div className="rounded-xl border border-white/8 bg-background/35 p-4">
              <div className="flex items-center gap-2 text-xs uppercase text-muted-foreground">
                <Bug className="size-4" />
                Open review
              </div>
              <div className="mt-2 text-sm font-semibold">
                {failingReports} quality gaps
              </div>
            </div>

            <div className="rounded-xl border border-white/8 bg-background/35 p-4">
              <div className="flex items-center gap-2 text-xs uppercase text-muted-foreground">
                <ArrowUpRight className="size-4" />
                Next action
              </div>
              <div className="mt-2 text-sm font-semibold">
                {typedReports.length ? "Review latest evidence" : "Run QA scan"}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {kpis.map((item, index) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="rounded-xl border border-white/8 bg-background/45 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className={cn(
                    "flex size-9 items-center justify-center rounded-lg border",
                    item.bg,
                  )}
                >
                  <item.icon className={cn("size-4", item.tone)} />
                </div>
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Live
                </span>
              </div>
              <div className="mt-4 text-2xl font-bold">{item.value}</div>
              <div className="mt-1 text-xs text-muted-foreground">
                {item.label}
              </div>
              <div className={cn("mt-2 text-xs", item.tone)}>
                {item.detail}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-4">
        {process.map((step, index) => (
          <div
            key={step.label}
            className="rounded-xl border border-white/8 bg-background/35 p-4"
          >
            <div className="flex items-center gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary-glow">
                <step.icon className="size-4" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground">
                  Step {index + 1}
                </div>
                <div className="text-sm font-semibold">{step.label}</div>
              </div>
            </div>
            <p className="mt-3 text-xs leading-5 text-muted-foreground">
              {step.detail}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
