"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Activity,
  Heart,
  AlertTriangle,
  AlertCircle,
  Info,
  TrendingUp,
  TrendingDown,
  Minus,
  Shield,
  Search,
  Accessibility,
  Zap,
  Eye,
  CheckCircle2,
  XCircle,
  BarChart3,
  Clock,
} from "lucide-react";
import type { WebsiteHealthDashboard, HealthScores, HealthAlert, MetricHighlight, ScoreHistory } from "../enterprise-types";
import { EnterpriseSection, ScoreCard, StatusBadge, MetricBar, SeverityDot } from "../enterprise-shared";

// ─────────────────────────────────────────────────────────────────────────
// PROPS
// ─────────────────────────────────────────────────────────────────────────

interface HealthDashboardPanelProps {
  data: WebsiteHealthDashboard;
  expanded: boolean;
  onToggle: () => void;
}

// ─────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────

export function HealthDashboardPanel({ data, expanded, onToggle }: HealthDashboardPanelProps) {
  const { overallHealth, scores, statusSummary, criticalAlerts, warnings, metricHighlights, healthTrend, lastUpdated } = data;

  const statusColor = statusSummary.status === "healthy" ? "text-emerald-400" : statusSummary.status === "warning" ? "text-amber-400" : "text-rose-400";
  const statusBg = statusSummary.status === "healthy" ? "bg-emerald-500/10 border-emerald-500/20" : statusSummary.status === "warning" ? "bg-amber-500/10 border-amber-500/20" : "bg-rose-500/10 border-rose-500/20";

  return (
    <EnterpriseSection
      icon={<Heart className="size-4" />}
      title="Website Health Dashboard"
      subtitle={`Status: ${statusSummary.status} · ${statusSummary.passRate}% pass rate`}
      color="emerald"
      expanded={expanded}
      onToggle={onToggle}
      badge={statusSummary.status === "healthy" ? "Healthy" : statusSummary.status === "warning" ? "Warning" : "Critical"}
    >
      <div className="space-y-6">
        {/* ── Enterprise Health Score Cards ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
          <HealthScoreCard label="Overall Health Score" value={overallHealth} icon={<Heart className="size-4" />} />
          <HealthScoreCard label="Security Score" value={scores.security} icon={<Shield className="size-4" />} />
          <HealthScoreCard label="Performance Score" value={scores.performance} icon={<Zap className="size-4" />} />
          <HealthScoreCard label="SEO Score" value={scores.seo} icon={<Search className="size-4" />} />
          <HealthScoreCard label="Accessibility Score" value={scores.accessibility} icon={<Accessibility className="size-4" />} />
        </div>

        {/* ── Overall Health Score + Trend ── */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-1">
            <ScoreCard
              label="Overall Health"
              value={overallHealth}
              icon={<Heart className="size-4" />}
              size="lg"
              subtitle={`${statusSummary.passedChecks}/${statusSummary.totalChecks} checks passing`}
            />
          </div>

          <div className="md:col-span-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {/* Status */}
            <div className={cn("rounded-xl border p-3 flex flex-col items-center justify-center gap-1", statusBg)}>
              <span className={cn("text-sm font-bold font-mono capitalize", statusColor)}>{statusSummary.status}</span>
              <span className="text-[10px] text-muted-foreground">Status</span>
            </div>
            {/* Pass Rate */}
            <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3 flex flex-col items-center justify-center gap-1">
              <span className="text-lg font-bold font-mono text-emerald-400">{statusSummary.passRate}%</span>
              <span className="text-[10px] text-muted-foreground">Pass Rate</span>
            </div>
            {/* Failures */}
            <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3 flex flex-col items-center justify-center gap-1">
              <span className="text-lg font-bold font-mono text-rose-400">{statusSummary.failedChecks}</span>
              <span className="text-[10px] text-muted-foreground">Failed Checks</span>
            </div>
            {/* Trend */}
            <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3 flex flex-col items-center justify-center gap-1">
              <span className="text-lg font-bold font-mono flex items-center gap-1">
                {healthTrend === "improving" ? (
                  <TrendingUp className="size-4 text-emerald-400" />
                ) : healthTrend === "declining" ? (
                  <TrendingDown className="size-4 text-rose-400" />
                ) : (
                  <Minus className="size-4 text-muted-foreground" />
                )}
                <span className={cn(
                  healthTrend === "improving" ? "text-emerald-400" :
                  healthTrend === "declining" ? "text-rose-400" : "text-muted-foreground"
                )}>
                  {healthTrend}
                </span>
              </span>
              <span className="text-[10px] text-muted-foreground">Trend</span>
            </div>
          </div>
        </div>

        {/* ── Score Breakdown ── */}
        <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 space-y-3">
          <div className="flex items-center gap-2 mb-2">
            <BarChart3 className="size-4 text-muted-foreground" />
            <span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Score Breakdown</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <HealthScoreBar label="SEO" value={scores.seo} icon={<Search className="size-3.5" />} color="text-blue-400 bg-blue-500/10" />
            <HealthScoreBar label="Security" value={scores.security} icon={<Shield className="size-3.5" />} color="text-rose-400 bg-rose-500/10" />
            <HealthScoreBar label="Accessibility" value={scores.accessibility} icon={<Accessibility className="size-3.5" />} color="text-violet-400 bg-violet-500/10" />
            <HealthScoreBar label="Performance" value={scores.performance} icon={<Zap className="size-3.5" />} color="text-amber-400 bg-amber-500/10" />
            <HealthScoreBar label="Usability" value={scores.usability} icon={<Eye className="size-3.5" />} color="text-emerald-400 bg-emerald-500/10" />
            <HealthScoreBar label="Best Practices" value={scores.bestPractices} icon={<CheckCircle2 className="size-3.5" />} color="text-cyan-400 bg-cyan-500/10" />
          </div>
        </div>

        {/* ── Overall Health Bar ── */}
        <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-white/80">Overall Health Score</span>
            <span className={cn(
              "text-sm font-bold font-mono",
              overallHealth >= 80 ? "text-emerald-400" : overallHealth >= 50 ? "text-amber-400" : "text-rose-400"
            )}>
              {overallHealth}/100
            </span>
          </div>
          <div className="h-3 rounded-full bg-white/5 overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-1000",
                overallHealth >= 80 ? "bg-gradient-to-r from-emerald-500 to-green-500" :
                overallHealth >= 50 ? "bg-gradient-to-r from-amber-500 to-yellow-500" :
                "bg-gradient-to-r from-rose-500 to-pink-600"
              )}
              style={{ width: `${Math.min(overallHealth, 100)}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] text-muted-foreground">
            <span>0</span>
            <span>50</span>
            <span>100</span>
          </div>
        </div>

        {/* ── Metric Highlights ── */}
        {metricHighlights.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Activity className="size-4 text-cyan-400" />
              <span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Metric Highlights</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {metricHighlights.map((mh, idx) => (
                <MetricHighlightCard key={idx} highlight={mh} />
              ))}
            </div>
          </div>
        )}

        {/* ── Critical Alerts ── */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 text-rose-400" />
            <span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Alerts & Warnings</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30">{criticalAlerts.length + warnings.length}</span>
          </div>

          {criticalAlerts.length === 0 && warnings.length === 0 ? (
            <div className="flex items-center gap-3 rounded-xl bg-emerald-500/5 border border-emerald-500/15 p-4">
              <CheckCircle2 className="size-5 text-emerald-400 shrink-0" />
              <div>
                <span className="text-xs font-semibold text-emerald-300 block">No alerts or warnings</span>
                <span className="text-[11px] text-muted-foreground">All health checks are passing</span>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {/* Critical */}
              {criticalAlerts.map((alert) => (
                <AlertCard key={alert.id} alert={alert} severity="critical" />
              ))}
              {/* Warnings */}
              {warnings.map((alert) => (
                <AlertCard key={alert.id} alert={alert} severity="warning" />
              ))}
            </div>
          )}
        </div>

        {/* ── Last Updated ── */}
        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground justify-end">
          <Clock className="size-3" />
          Last updated: {new Date(lastUpdated).toLocaleString()}
        </div>
      </div>
    </EnterpriseSection>
  );
}

export default HealthDashboardPanel;

// ─────────────────────────────────────────────────────────────────────────
// INTERNAL SUB-COMPONENTS
// ─────────────────────────────────────────────────────────────────────────

function HealthScoreBar({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}) {
  const barColor = value >= 80 ? "bg-emerald-500" : value >= 50 ? "bg-amber-500" : "bg-rose-500";
  const textColor = value >= 80 ? "text-emerald-400" : value >= 50 ? "text-amber-400" : "text-rose-400";

  return (
    <div className="rounded-lg bg-white/[0.02] border border-white/5 p-2.5 space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className={cn("size-5 rounded flex items-center justify-center", color)}>{icon}</span>
          <span className="text-[10px] text-white/70 font-medium">{label}</span>
        </div>
        <span className={cn("text-xs font-bold font-mono", textColor)}>{value}</span>
      </div>
      <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
        <div className={cn("h-full rounded-full transition-all duration-500", barColor)} style={{ width: `${Math.min(value, 100)}%` }} />
      </div>
    </div>
  );
}

function HealthScoreCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  const status = getHealthStatus(value);
  const tone = getHealthTone(value);

  return (
    <div className={cn("rounded-xl border p-4 space-y-3 bg-white/[0.03]", tone.border)}>
      <div className="flex items-start justify-between gap-3">
        <span className={cn("size-9 rounded-lg flex items-center justify-center shrink-0", tone.icon)}>
          {icon}
        </span>
        <span className={cn("text-[10px] px-2 py-0.5 rounded-full border font-semibold", tone.badge)}>
          {status}
        </span>
      </div>
      <div>
        <div className="flex items-end gap-1">
          <span className={cn("text-2xl font-bold font-mono", tone.text)}>{value}</span>
          <span className="text-xs text-muted-foreground mb-1">/100</span>
        </div>
        <span className="text-[11px] text-white/70 font-medium">{label}</span>
      </div>
      <div className="h-2 rounded-full bg-white/5 overflow-hidden">
        <div className={cn("h-full rounded-full transition-all duration-1000", tone.bar)} style={{ width: `${Math.min(Math.max(value, 0), 100)}%` }} />
      </div>
    </div>
  );
}

function getHealthStatus(value: number) {
  if (value >= 90) return "Excellent";
  if (value >= 75) return "Good";
  if (value >= 55) return "Warning";
  return "Critical";
}

function getHealthTone(value: number) {
  if (value >= 90) {
    return {
      text: "text-emerald-300",
      border: "border-emerald-500/20",
      icon: "bg-emerald-500/10 text-emerald-300",
      badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
      bar: "bg-gradient-to-r from-emerald-500 to-green-400",
    };
  }
  if (value >= 75) {
    return {
      text: "text-blue-300",
      border: "border-blue-500/20",
      icon: "bg-blue-500/10 text-blue-300",
      badge: "bg-blue-500/15 text-blue-300 border-blue-500/30",
      bar: "bg-gradient-to-r from-blue-500 to-cyan-400",
    };
  }
  if (value >= 55) {
    return {
      text: "text-amber-300",
      border: "border-amber-500/20",
      icon: "bg-amber-500/10 text-amber-300",
      badge: "bg-amber-500/15 text-amber-300 border-amber-500/30",
      bar: "bg-gradient-to-r from-amber-500 to-yellow-400",
    };
  }
  return {
    text: "text-rose-300",
    border: "border-rose-500/20",
    icon: "bg-rose-500/10 text-rose-300",
    badge: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    bar: "bg-gradient-to-r from-rose-500 to-pink-500",
  };
}

function MetricHighlightCard({ highlight }: { highlight: MetricHighlight }) {
  const changeIcon = highlight.change === "improved" ? <TrendingUp className="size-3 text-emerald-400" /> :
    highlight.change === "declined" ? <TrendingDown className="size-3 text-rose-400" /> :
    <Minus className="size-3 text-muted-foreground" />;

  return (
    <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-muted-foreground">{highlight.label}</span>
        <span className="text-[10px] font-mono font-semibold flex items-center gap-1">
          {changeIcon}
          <span className={
            highlight.change === "improved" ? "text-emerald-400" :
            highlight.change === "declined" ? "text-rose-400" : "text-muted-foreground"
          }>
            {highlight.changeValue}
          </span>
        </span>
      </div>
      <span className="text-base font-bold font-mono text-white">{highlight.value}</span>
    </div>
  );
}

function AlertCard({ alert, severity }: { alert: HealthAlert; severity: "critical" | "warning" }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const colors = severity === "critical"
    ? { border: "border-rose-500/20", bg: "bg-rose-500/5", text: "text-rose-300", icon: <AlertCircle className="size-4 text-rose-400" /> }
    : { border: "border-amber-500/20", bg: "bg-amber-500/5", text: "text-amber-300", icon: <AlertTriangle className="size-4 text-amber-400" /> };

  return (
    <div className={cn("rounded-xl border p-3 space-y-2 cursor-pointer transition-all", colors.border, colors.bg)} onClick={() => setIsExpanded(!isExpanded)}>
      <div className="flex items-start gap-2">
        <span className="shrink-0 mt-0.5">{colors.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className={cn("text-xs font-semibold", colors.text)}>{alert.title}</span>
            <span className={cn(
              "text-[10px] px-1.5 py-0.5 rounded-full border uppercase font-semibold",
              severity === "critical" ? "bg-rose-500/15 text-rose-300 border-rose-500/30" : "bg-amber-500/15 text-amber-300 border-amber-500/30"
            )}>{alert.severity}</span>
          </div>
          {isExpanded && (
            <p className="text-[11px] text-white/70 mt-1">{alert.description}</p>
          )}
          <div className="flex items-center gap-2 mt-1.5 text-[10px] text-muted-foreground">
            <span className="capitalize">{alert.category}</span>
            <span>·</span>
            <span className="font-mono">{alert.affectedMetric}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
