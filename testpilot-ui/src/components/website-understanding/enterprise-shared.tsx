"use client";

import { cn } from "@/lib/utils";
import { ChevronDown, ChevronUp } from "lucide-react";
import { ReactNode } from "react";

// ─────────────────────────────────────────────────────────────────────────
// ENTERPRISE SCORE CARD — animated gauge with label
// ─────────────────────────────────────────────────────────────────────────

export function ScoreCard({
  label,
  value,
  maxValue = 100,
  subtitle,
  icon,
  size = "md",
  showBar = true,
  color,
}: {
  label: string;
  value: number;
  maxValue?: number;
  subtitle?: string;
  icon?: ReactNode;
  size?: "sm" | "md" | "lg";
  showBar?: boolean;
  color?: string;
}) {
  const pct = Math.min(Math.max(value, 0), maxValue);
  const normalized = Math.round((pct / maxValue) * 100);

  const gaugeColor = normalized >= 80 ? "from-emerald-500 to-green-500" :
    normalized >= 60 ? "from-yellow-500 to-amber-500" :
    normalized >= 40 ? "from-orange-500 to-red-500" :
    "from-rose-500 to-pink-600";

  const textColor = normalized >= 80 ? "text-emerald-400" :
    normalized >= 60 ? "text-yellow-400" :
    normalized >= 40 ? "text-orange-400" :
    "text-rose-400";

  const dims = size === "sm" ? "size-16 text-lg" : size === "lg" ? "size-28 text-3xl" : "size-22 text-2xl";

  return (
    <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 flex flex-col items-center gap-3">
      {icon && (
        <div className={cn(
          "size-8 rounded-lg flex items-center justify-center",
          normalized >= 80 ? "bg-emerald-500/15 text-emerald-400" :
          normalized >= 60 ? "bg-amber-500/15 text-amber-400" :
          normalized >= 40 ? "bg-orange-500/15 text-orange-400" :
          "bg-rose-500/15 text-rose-400"
        )}>
          {icon}
        </div>
      )}
      {/* Gauge */}
      <div className={cn("relative rounded-full border-4 border-white/10 flex items-center justify-center", dims)}>
        <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="8"
            className="text-white/5" />
          <circle cx="50" cy="50" r="40" fill="none" strokeWidth="8" strokeLinecap="round"
            className={cn("transition-all duration-1000 ease-out", gaugeColor)}
            strokeDasharray={`${(normalized / 100) * 251.2} 251.2`}
            style={{ stroke: `url(#gauge-grad-${label.replace(/\s/g, '')})` }}
          />
          <defs>
            <linearGradient id={`gauge-grad-${label.replace(/\s/g, '')}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={normalized >= 80 ? "#10b981" : normalized >= 60 ? "#eab308" : normalized >= 40 ? "#f97316" : "#f43f5e"} />
              <stop offset="100%" stopColor={normalized >= 80 ? "#22c55e" : normalized >= 60 ? "#f59e0b" : normalized >= 40 ? "#ef4444" : "#e11d48"} />
            </linearGradient>
          </defs>
        </svg>
        <span className={cn("font-bold font-mono", textColor, size === "sm" ? "text-sm" : "text-xl")}>
          {value}{maxValue !== 100 ? `/${maxValue}` : ''}
        </span>
      </div>
      <div className="text-center">
        <span className="text-xs font-semibold text-white/90 block">{label}</span>
        {subtitle && <span className="text-[10px] text-muted-foreground mt-0.5 block">{subtitle}</span>}
      </div>
      {showBar && (
        <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
          <div
            className={cn("h-full rounded-full transition-all duration-700", gaugeColor)}
            style={{ width: `${normalized}%` }}
          />
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// ANIMATED COUNTER
// ─────────────────────────────────────────────────────────────────────────

export function AnimatedCounter({ value, label, suffix = "", icon }: { value: number; label: string; suffix?: string; icon?: ReactNode }) {
  return (
    <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3 flex items-center gap-3">
      {icon && <span className="size-8 rounded-lg bg-violet-500/15 text-violet-300 flex items-center justify-center shrink-0">{icon}</span>}
      <div>
        <span className="text-xl font-bold font-mono text-white">{value}{suffix}</span>
        <span className="text-[10px] text-muted-foreground block">{label}</span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// TREND CARD
// ─────────────────────────────────────────────────────────────────────────

export function TrendCard({ label, value, trend, icon, color = "violet" }: { label: string; value: string | number; trend: "up" | "down" | "stable"; icon?: ReactNode; color?: string }) {
  const trendColors: Record<string, string> = {
    up: "text-emerald-400",
    down: "text-rose-400",
    stable: "text-muted-foreground",
  };
  const trendIcons: Record<string, string> = {
    up: "↑",
    down: "↓",
    stable: "→",
  };
  return (
    <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3">
      <div className="flex items-center justify-between mb-1">
        {icon && <span className="size-5 rounded bg-violet-500/10 text-violet-300 flex items-center justify-center">{icon}</span>}
        <span className={cn("text-xs font-mono font-bold", trendColors[trend])}>{trendIcons[trend]}</span>
      </div>
      <span className="text-lg font-bold font-mono text-white block">{value}</span>
      <span className="text-[10px] text-muted-foreground">{label}</span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// ENTERPRISE SECTION WRAPPER
// ─────────────────────────────────────────────────────────────────────────

export function EnterpriseSection({
  icon,
  title,
  subtitle,
  color = "violet",
  expanded,
  onToggle,
  badge,
  action,
  children,
}: {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  color?: string;
  expanded: boolean;
  onToggle: () => void;
  badge?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const borderColors: Record<string, string> = {
    violet: "border-l-violet-500/40",
    emerald: "border-l-emerald-500/40",
    blue: "border-l-blue-500/40",
    rose: "border-l-rose-500/40",
    amber: "border-l-amber-500/40",
    cyan: "border-l-cyan-500/40",
    orange: "border-l-orange-500/40",
    pink: "border-l-pink-500/40",
    indigo: "border-l-indigo-500/40",
    teal: "border-l-teal-500/40",
    red: "border-l-red-500/40",
    green: "border-l-green-500/40",
    yellow: "border-l-yellow-500/40",
    slate: "border-l-slate-500/40",
    zinc: "border-l-zinc-500/40",
  };
  const iconBgs: Record<string, string> = {
    violet: "bg-violet-500/15 text-violet-300",
    emerald: "bg-emerald-500/15 text-emerald-300",
    blue: "bg-blue-500/15 text-blue-300",
    rose: "bg-rose-500/15 text-rose-300",
    amber: "bg-amber-500/15 text-amber-300",
    cyan: "bg-cyan-500/15 text-cyan-300",
    orange: "bg-orange-500/15 text-orange-300",
    pink: "bg-pink-500/15 text-pink-300",
    indigo: "bg-indigo-500/15 text-indigo-300",
    teal: "bg-teal-500/15 text-teal-300",
    red: "bg-red-500/15 text-red-300",
    green: "bg-green-500/15 text-green-300",
    yellow: "bg-yellow-500/15 text-yellow-300",
    slate: "bg-slate-500/15 text-slate-300",
    zinc: "bg-zinc-500/15 text-zinc-300",
  };

  return (
    <div className={cn("glass rounded-2xl overflow-hidden border-l-4", borderColors[color] || "border-l-white/10")}>
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-white/[0.02] transition-colors"
        onClick={onToggle}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className={cn("size-8 rounded-lg flex items-center justify-center shrink-0", iconBgs[color] || "bg-white/5 text-muted-foreground")}>
            {icon}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-white">{title}</span>
              {badge && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-muted-foreground border border-white/10">
                  {badge}
                </span>
              )}
            </div>
            {subtitle && <span className="text-xs text-muted-foreground block mt-0.5 truncate">{subtitle}</span>}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {action}
          {expanded ? <ChevronUp className="size-4 text-muted-foreground" /> : <ChevronDown className="size-4 text-muted-foreground" />}
        </div>
      </div>
      {expanded && <div className="px-4 pb-4">{children}</div>}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// STATUS BADGE
// ─────────────────────────────────────────────────────────────────────────

export function StatusBadge({ status, label }: { status: "pass" | "fail" | "warning" | "partial" | "good" | "poor" | "needs-improvement"; label?: string }) {
  const colors: Record<string, string> = {
    pass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    good: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    fail: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    poor: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    warning: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    partial: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    "needs-improvement": "bg-amber-500/15 text-amber-300 border-amber-500/30",
  };
  return (
    <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border", colors[status] || "bg-white/5 text-muted-foreground border-white/10")}>
      {label || status}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// SEVERITY DOT
// ─────────────────────────────────────────────────────────────────────────

export function SeverityDot({ severity }: { severity: string }) {
  const colors: Record<string, string> = {
    critical: "bg-rose-500",
    serious: "bg-orange-500",
    high: "bg-orange-500",
    moderate: "bg-amber-500",
    medium: "bg-amber-500",
    minor: "bg-emerald-500",
    low: "bg-emerald-500",
    info: "bg-blue-500",
    pass: "bg-emerald-500",
    fail: "bg-rose-500",
    warning: "bg-amber-500",
  };
  return <span className={cn("size-2 rounded-full shrink-0", colors[severity.toLowerCase()] || "bg-slate-400")} />;
}

// ─────────────────────────────────────────────────────────────────────────
// METRIC BAR
// ─────────────────────────────────────────────────────────────────────────

export function MetricBar({ label, value, maxValue = 100, color }: { label: string; value: number; maxValue?: number; color?: string }) {
  const pct = Math.min(Math.max(value, 0), maxValue);
  const normalized = Math.round((pct / maxValue) * 100);

  const barColor = color || (normalized >= 80 ? "bg-emerald-500" : normalized >= 60 ? "bg-amber-500" : normalized >= 40 ? "bg-orange-500" : "bg-rose-500");
  const textColor = normalized >= 80 ? "text-emerald-400" : normalized >= 60 ? "text-amber-400" : normalized >= 40 ? "text-orange-400" : "text-rose-400";

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-muted-foreground">{label}</span>
        <span className={cn("text-[10px] font-mono font-semibold", textColor)}>{value}{maxValue !== 100 ? `/${maxValue}` : ''}</span>
      </div>
      <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
        <div className={cn("h-full rounded-full transition-all duration-500", barColor)} style={{ width: `${normalized}%` }} />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// ENTERPRISE TAB NAVIGATION (extended with new tabs)
// ─────────────────────────────────────────────────────────────────────────

export type EnterpriseTabId =
  | "overview" | "accessibility" | "security" | "performance" | "tech-stack"
  | "broken-links" | "forms" | "screenshots" | "recommendations" | "health"
  | "visual-regression" | "charts" | "export" | "business-risk"
  | "executive-insights" | "scorecard" | "advanced-test-cases";

export interface EnterpriseTabItem {
  id: EnterpriseTabId;
  label: string;
  icon: ReactNode;
  color: string;
}

export function EnterpriseTabNav({ tabs, activeTab, onTabChange }: {
  tabs: EnterpriseTabItem[];
  activeTab: EnterpriseTabId;
  onTabChange: (id: EnterpriseTabId) => void;
}) {
  return (
    <div className="flex overflow-x-auto gap-1.5 pb-2 custom-scrollbar">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={cn(
            "flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 border",
            activeTab === tab.id
              ? `${tab.color}`
              : "bg-white/5 text-muted-foreground border-transparent hover:bg-white/10 hover:text-white/70"
          )}
        >
          {tab.icon}
          {tab.label}
        </button>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// EXPORT HELPERS
// ─────────────────────────────────────────────────────────────────────────

export function getReadinessColor(status: string): string {
  switch (status) {
    case "Excellent": return "text-emerald-400";
    case "Good": return "text-blue-400";
    case "Needs Improvement": return "text-amber-400";
    case "Critical": return "text-rose-400";
    default: return "text-muted-foreground";
  }
}

export function getReadinessBg(status: string): string {
  switch (status) {
    case "Excellent": return "bg-emerald-500/10 border-emerald-500/20";
    case "Good": return "bg-blue-500/10 border-blue-500/20";
    case "Needs Improvement": return "bg-amber-500/10 border-amber-500/20";
    case "Critical": return "bg-rose-500/10 border-rose-500/20";
    default: return "bg-white/5 border-white/10";
  }
}

export function getScoreColor(score: number): string {
  if (score >= 80) return "text-emerald-400";
  if (score >= 60) return "text-amber-400";
  if (score >= 40) return "text-orange-400";
  return "text-rose-400";
}

export function getScoreBg(score: number): string {
  if (score >= 80) return "bg-emerald-500/10";
  if (score >= 60) return "bg-amber-500/10";
  if (score >= 40) return "bg-orange-500/10";
  return "bg-rose-500/10";
}

export function getRiskColor(level: string): string {
  switch (level) {
    case "low": return "text-emerald-400";
    case "medium": return "text-amber-400";
    case "high": return "text-orange-400";
    case "critical": return "text-rose-400";
    default: return "text-muted-foreground";
  }
}

export function getRiskBg(level: string): string {
  switch (level) {
    case "low": return "bg-emerald-500/10 border-emerald-500/20";
    case "medium": return "bg-amber-500/10 border-amber-500/20";
    case "high": return "bg-orange-500/10 border-orange-500/20";
    case "critical": return "bg-rose-500/10 border-rose-500/20";
    default: return "bg-white/5 border-white/10";
  }
}
