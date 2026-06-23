"use client";

import { cn } from "@/lib/utils";
import {
  ClipboardList,
  Globe,
  Heart,
  Shield,
  Gauge,
  Search,
  Accessibility,
  Route,
  ClipboardCheck,
  AlertTriangle,
  BarChart3,
  Clock,
} from "lucide-react";
import type { EnterpriseScorecard } from "../enterprise-types";
import {
  EnterpriseSection,
  StatusBadge,
  getReadinessColor,
  getReadinessBg,
  getScoreColor,
  getScoreBg,
  getRiskColor,
  getRiskBg,
} from "../enterprise-shared";

// ─────────────────────────────────────────────────────────────────────────
// PROPS
// ─────────────────────────────────────────────────────────────────────────

export interface PerformanceMetricValues {
  fcp: string;
  lcp: string;
  tbt: string;
  cls: string;
  ttfb: string;
  speedIndex: string;
}

interface EnterpriseScorecardPanelProps {
  data: EnterpriseScorecard;
  expanded: boolean;
  onToggle: () => void;
  performanceMetrics?: PerformanceMetricValues;
}

// ─────────────────────────────────────────────────────────────────────────
// READINESS GRADIENT HELPER
// ─────────────────────────────────────────────────────────────────────────

function getReadinessGradient(status: string): string {
  switch (status) {
    case "Excellent":
      return "from-emerald-500 to-green-600";
    case "Good":
      return "from-blue-500 to-indigo-600";
    case "Needs Improvement":
      return "from-amber-500 to-orange-600";
    case "Critical":
      return "from-rose-500 to-red-600";
    default:
      return "from-slate-500 to-zinc-600";
  }
}

function getReadinessRingColor(status: string): string {
  switch (status) {
    case "Excellent":
      return "text-emerald-400";
    case "Good":
      return "text-blue-400";
    case "Needs Improvement":
      return "text-amber-400";
    case "Critical":
      return "text-rose-400";
    default:
      return "text-muted-foreground";
  }
}

function getReadinessRingStroke(status: string): string {
  switch (status) {
    case "Excellent":
      return "stroke-emerald-500";
    case "Good":
      return "stroke-blue-500";
    case "Needs Improvement":
      return "stroke-amber-500";
    case "Critical":
      return "stroke-rose-500";
    default:
      return "stroke-slate-500";
  }
}

// ─────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────

export function EnterpriseScorecardPanel({
  data,
  expanded,
  onToggle,
  performanceMetrics,
}: EnterpriseScorecardPanelProps) {
  return (
    <EnterpriseSection
      icon={<ClipboardList className="size-4" />}
      title="Enterprise Scorecard"
      subtitle="Final comprehensive readiness assessment"
      color="violet"
      expanded={expanded}
      onToggle={onToggle}
      badge={data.readinessStatus}
    >
      <div className="space-y-6">

        {/* ── 1. READINESS STATUS BANNER ── */}
        <div
          className={cn(
            "rounded-2xl border p-6 flex flex-col md:flex-row items-center gap-6",
            getReadinessBg(data.readinessStatus)
          )}
        >
          {/* Ring gauge */}
          <div className="relative size-32 shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
              <circle
                cx="60" cy="60" r="50"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-white/10"
              />
              <circle
                cx="60" cy="60" r="50"
                fill="none"
                strokeWidth="8"
                strokeLinecap="round"
                className={cn(
                  "transition-all duration-1000 ease-out",
                  getReadinessRingStroke(data.readinessStatus)
                )}
                strokeDasharray={`${(data.readinessScore / 100) * 314.16} 314.16`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span
                className={cn(
                  "text-3xl font-bold font-mono",
                  getReadinessRingColor(data.readinessStatus)
                )}
              >
                {data.readinessScore}
              </span>
              <span className="text-[10px] text-muted-foreground">/ 100</span>
            </div>
          </div>

          {/* Status info */}
          <div className="flex-1 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
              <span
                className={cn(
                  "text-lg font-bold",
                  getReadinessColor(data.readinessStatus)
                )}
              >
                {data.readinessStatus}
              </span>
              <span
                className={cn(
                  "text-[10px] font-semibold px-3 py-1 rounded-full text-white border-0 bg-linear-to-r",
                  getReadinessGradient(data.readinessStatus)
                )}
              >
                {data.readinessStatus}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              This website is rated{" "}
              <span className={cn("font-semibold", getReadinessColor(data.readinessStatus))}>
                {data.readinessStatus}
              </span>{" "}
              with a readiness score of{" "}
              <span className={cn("font-semibold font-mono", getReadinessColor(data.readinessStatus))}>
                {data.readinessScore}/100
              </span>
              . Below is the detailed breakdown across all enterprise dimensions.
            </p>
          </div>
        </div>

        {/* ── 2. SCORE BREAKDOWN CARDS ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <BreakdownCard
            icon={<Globe className="size-4" />}
            label="Website Type"
            value={data.websiteType}
            color="bg-blue-500/15 text-blue-300"
          />
          <BreakdownCard
            icon={<Heart className="size-4" />}
            label="Overall Health"
            value={`${data.overallHealth}/100`}
            score={data.overallHealth}
            color={getScoreBg(data.overallHealth)}
            scoreColor={getScoreColor(data.overallHealth)}
          />
          <BreakdownCard
            icon={<Shield className="size-4" />}
            label="Security"
            value={`${data.security}/100`}
            score={data.security}
            color={getScoreBg(data.security)}
            scoreColor={getScoreColor(data.security)}
          />
          <BreakdownCard
            icon={<Gauge className="size-4" />}
            label="Performance"
            value={`${data.performance}/100`}
            score={data.performance}
            color={getScoreBg(data.performance)}
            scoreColor={getScoreColor(data.performance)}
          />
          <BreakdownCard
            icon={<Search className="size-4" />}
            label="SEO"
            value={`${data.seo}/100`}
            score={data.seo}
            color={getScoreBg(data.seo)}
            scoreColor={getScoreColor(data.seo)}
          />
          <BreakdownCard
            icon={<Accessibility className="size-4" />}
            label="Accessibility"
            value={`${data.accessibility}/100`}
            score={data.accessibility}
            color={getScoreBg(data.accessibility)}
            scoreColor={getScoreColor(data.accessibility)}
          />
        </div>

        {/* ── 3. CRAWLED STATS ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard
            icon={<Globe className="size-4" />}
            value={data.pagesCrawled}
            label="Pages Crawled"
          />
          <StatCard
            icon={<Route className="size-4" />}
            value={data.criticalFlows}
            label="Critical Flows"
          />
          <StatCard
            icon={<ClipboardCheck className="size-4" />}
            value={data.generatedTestCases}
            label="Test Cases"
          />
          <StatCard
            icon={<AlertTriangle className="size-4" />}
            value={data.riskScore}
            label="Risk Score"
            riskColor={getRiskColor(data.riskLevel)}
          />
        </div>

        {/* ── 4. SCORE BREAKDOWN TABLE ── */}
        <div className="rounded-xl bg-white/[0.03] border border-white/5 overflow-hidden">
          <div className="px-4 py-3 border-b border-white/5 flex items-center gap-2">
            <BarChart3 className="size-3.5 text-violet-300" />
            <span className="text-xs font-semibold text-white/80">Score Breakdown</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/5 text-muted-foreground border border-white/10 ml-auto">
              {data.scoreBreakdown.length} categories
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="py-2.5 px-4 text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Category</th>
                  <th className="py-2.5 px-3 text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Score</th>
                  <th className="py-2.5 px-3 text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Weight</th>
                  <th className="py-2.5 px-3 text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Status</th>
                  <th className="py-2.5 pl-3 pr-4 text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.scoreBreakdown.map((item, idx) => (
                  <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-4">
                      <span className="text-xs font-semibold text-white/90">{item.category}</span>
                    </td>
                    <td className="py-3 px-3">
                      <span className={cn("text-xs font-mono font-bold", getScoreColor(item.score))}>
                        {item.score}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className="text-xs font-mono text-muted-foreground">
                        {item.weight}%
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge
                        status={
                          (item.status === "pass" || item.status === "good")
                            ? "pass"
                            : item.status === "fail" || item.status === "poor"
                            ? "fail"
                            : "warning"
                        }
                        label={item.status}
                      />
                    </td>
                    <td className="py-3 px-3 pr-4">
                      <span className="text-[11px] text-muted-foreground line-clamp-2">
                        {item.details}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── 5. PERFORMANCE METRICS ── */}
        {performanceMetrics && (
          <div className="rounded-xl bg-white/[0.03] border border-white/5 overflow-hidden">
            <div className="px-4 py-3 border-b border-white/5 flex items-center gap-2">
              <Gauge className="size-3.5 text-amber-300" />
              <span className="text-xs font-semibold text-white/80">Performance Metrics</span>
            </div>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-px bg-white/5">
              <PerfMetricCell label="FCP" value={performanceMetrics.fcp} />
              <PerfMetricCell label="LCP" value={performanceMetrics.lcp} />
              <PerfMetricCell label="TBT" value={performanceMetrics.tbt} />
              <PerfMetricCell label="CLS" value={performanceMetrics.cls} />
              <PerfMetricCell label="TTFB" value={performanceMetrics.ttfb} />
              <PerfMetricCell label="Speed Index" value={performanceMetrics.speedIndex} />
            </div>
          </div>
        )}

        {/* ── 6. RISK INDICATOR ROW ── */}
        <div className={cn("rounded-xl border p-4 flex items-center gap-4", getRiskBg(data.riskLevel))}>
          <div className={cn(
            "size-10 rounded-lg flex items-center justify-center shrink-0",
            data.riskLevel === "low" ? "bg-emerald-500/15" :
            data.riskLevel === "medium" ? "bg-amber-500/15" :
            data.riskLevel === "high" ? "bg-orange-500/15" :
            "bg-rose-500/15"
          )}>
            <AlertTriangle className={cn(
              "size-5",
              getRiskColor(data.riskLevel)
            )} />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-white">Risk Assessment</span>
              <span className={cn(
                "text-[10px] font-semibold px-2 py-0.5 rounded-full border capitalize",
                getRiskColor(data.riskLevel)
              )}>
                {data.riskLevel}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Overall risk score:{" "}
              <span className={cn("font-semibold font-mono", getRiskColor(data.riskLevel))}>{data.riskScore}</span>
              {" · "}Level indicates{" "}
              <span className={cn("font-semibold capitalize", getRiskColor(data.riskLevel))}>{data.riskLevel}</span> severity
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <Clock className="size-3 text-muted-foreground" />
            <span className="text-[10px] text-muted-foreground">
              {data.lastUpdated ? new Date(data.lastUpdated).toLocaleDateString() : "N/A"}
            </span>
          </div>
        </div>
      </div>
    </EnterpriseSection>
  );
}

export default EnterpriseScorecardPanel;

// ─────────────────────────────────────────────────────────────────────────
// SUB-COMPONENTS
// ─────────────────────────────────────────────────────────────────────────

function BreakdownCard({
  icon,
  label,
  value,
  score,
  color,
  scoreColor,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  score?: number;
  color?: string;
  scoreColor?: string;
}) {
  return (
    <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 flex flex-col items-center gap-3 hover:bg-white/[0.05] transition-colors">
      <div className={cn("size-9 rounded-lg flex items-center justify-center", color || "bg-violet-500/15 text-violet-300")}>
        {icon}
      </div>
      <span className={cn("text-xl font-bold font-mono", scoreColor || "text-white")}>
        {value}
      </span>
      <span className="text-[10px] text-muted-foreground text-center">{label}</span>
      {score !== undefined && (
        <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-700",
              score >= 80 ? "bg-emerald-500" :
              score >= 60 ? "bg-amber-500" :
              score >= 40 ? "bg-orange-500" :
              "bg-rose-500"
            )}
            style={{ width: `${Math.min(score, 100)}%` }}
          />
        </div>
      )}
    </div>
  );
}

function StatCard({
  icon,
  value,
  label,
  riskColor,
}: {
  icon: React.ReactNode;
  value: number;
  label: string;
  riskColor?: string;
}) {
  return (
    <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 flex items-center gap-3 hover:bg-white/[0.05] transition-colors">
      <div className={cn(
        "size-9 rounded-lg flex items-center justify-center shrink-0",
        riskColor
          ? "bg-white/5"
          : "bg-violet-500/15 text-violet-300"
      )}>
        <span className={riskColor ? cn("size-4", riskColor) : undefined}>
          {icon}
        </span>
      </div>
      <div>
        <span className={cn("text-lg font-bold font-mono block", riskColor || "text-white")}>
          {value}
        </span>
        <span className="text-[10px] text-muted-foreground">{label}</span>
      </div>
    </div>
  );
}

function PerfMetricCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white/[0.02] p-3 text-center">
      <span className="text-xs font-semibold font-mono text-white block">{value}</span>
      <span className="text-[9px] text-muted-foreground block mt-0.5">{label}</span>
    </div>
  );
}