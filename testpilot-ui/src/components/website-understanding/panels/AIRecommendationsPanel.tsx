"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Lightbulb,
  AlertTriangle,
  ArrowUp,
  Clock,
  Tag,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronRight,
  Shield,
  Zap,
  Search,
  Eye,
  Code2,
  Server,
  Accessibility,
  Gauge,
} from "lucide-react";
import type { AIRecommendations, Recommendation, RecommendationCategory } from "../enterprise-types";
import { EnterpriseSection, SeverityDot, StatusBadge } from "../enterprise-shared";

// ─────────────────────────────────────────────────────────────────────────
// PROPS
// ─────────────────────────────────────────────────────────────────────────

interface AIRecommendationsPanelProps {
  data: AIRecommendations;
  expanded: boolean;
  onToggle: () => void;
}

// ─────────────────────────────────────────────────────────────────────────
// CATEGORY ICON MAP
// ─────────────────────────────────────────────────────────────────────────

const categoryConfig: Record<RecommendationCategory, { icon: React.ElementType; color: string; label: string }> = {
  accessibility: { icon: Accessibility, color: "text-violet-400 bg-violet-500/10", label: "Accessibility" },
  security: { icon: Shield, color: "text-rose-400 bg-rose-500/10", label: "Security" },
  performance: { icon: Zap, color: "text-amber-400 bg-amber-500/10", label: "Performance" },
  seo: { icon: Search, color: "text-blue-400 bg-blue-500/10", label: "SEO" },
  ux: { icon: Eye, color: "text-emerald-400 bg-emerald-500/10", label: "UX" },
  "code-quality": { icon: Code2, color: "text-cyan-400 bg-cyan-500/10", label: "Code Quality" },
  infrastructure: { icon: Server, color: "text-orange-400 bg-orange-500/10", label: "Infrastructure" },
  compliance: { icon: CheckCircle2, color: "text-indigo-400 bg-indigo-500/10", label: "Compliance" },
};

// ─────────────────────────────────────────────────────────────────────────
// IMPACT COLORS
// ─────────────────────────────────────────────────────────────────────────

const impactColors: Record<string, string> = {
  critical: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  significant: "bg-orange-500/15 text-orange-300 border-orange-500/30",
  moderate: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  minor: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
};

const effortColors: Record<string, string> = {
  minutes: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  hours: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  days: "bg-orange-500/15 text-orange-300 border-orange-500/30",
  weeks: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

// ─────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────

export function AIRecommendationsPanel({ data, expanded, onToggle }: AIRecommendationsPanelProps) {
  const [expandedRecId, setExpandedRecId] = useState<string | null>(null);
  const [filterPriority, setFilterPriority] = useState<string>("All");
  const [filterCategory, setFilterCategory] = useState<RecommendationCategory | "All">("All");

  const { highPriority, mediumPriority, lowPriority, all, summary, totalIssues, estimatedEffort } = data;

  // Combine with category filter
  const filterByCategory = (recs: Recommendation[]) =>
    filterCategory === "All" ? recs : recs.filter((r) => r.category === filterCategory);

  const filteredHigh = filterByCategory(highPriority);
  const filteredMedium = filterByCategory(mediumPriority);
  const filteredLow = filterByCategory(lowPriority);

  const renderRecs = filterPriority === "All" || filterPriority === "high"
    ? filteredHigh
    : filterPriority === "medium"
      ? filteredMedium
      : filteredLow;

  const visibleRecs =
    filterPriority === "All"
      ? [...filteredHigh, ...filteredMedium, ...filteredLow]
      : filterPriority === "high"
        ? filteredHigh
        : filterPriority === "medium"
          ? filteredMedium
          : filteredLow;

  return (
    <EnterpriseSection
      icon={<Lightbulb className="size-4" />}
      title="AI Recommendations"
      subtitle={`${totalIssues} issues · Estimated effort: ${estimatedEffort}`}
      color="amber"
      expanded={expanded}
      onToggle={onToggle}
      badge={`${all.length} recs`}
    >
      <div className="space-y-6">

        {/* ── Summary ── */}
        <div className="rounded-xl bg-amber-500/5 border border-amber-500/15 p-4">
          <div className="flex items-start gap-3">
            <Lightbulb className="size-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-white/90 font-semibold">{summary}</p>
              <p className="text-xs text-muted-foreground mt-1">
                Estimated total effort: <span className="text-amber-300 font-semibold">{estimatedEffort}</span>
              </p>
            </div>
          </div>
        </div>

        {/* ── Priority Summary Cards ── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <PrioritySummary
            label="High Priority"
            count={highPriority.length}
            icon={<AlertTriangle className="size-4" />}
            color="rose"
          />
          <PrioritySummary
            label="Medium Priority"
            count={mediumPriority.length}
            icon={<ArrowUp className="size-4" />}
            color="amber"
          />
          <PrioritySummary
            label="Low Priority"
            count={lowPriority.length}
            icon={<CheckCircle2 className="size-4" />}
            color="emerald"
          />
        </div>

        {/* ── Filters ── */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] text-muted-foreground font-semibold">Filter:</span>
          <button
            onClick={() => setFilterPriority("All")}
            className={cn(
              "text-[10px] px-2 py-1 rounded-lg border transition-all font-medium",
              filterPriority === "All"
                ? "bg-violet-500/15 text-violet-300 border-violet-500/30"
                : "bg-white/5 text-muted-foreground border-white/10 hover:bg-white/10"
            )}
          >
            All
          </button>
          <button
            onClick={() => setFilterPriority("high")}
            className={cn(
              "text-[10px] px-2 py-1 rounded-lg border transition-all font-medium",
              filterPriority === "high"
                ? "bg-rose-500/15 text-rose-300 border-rose-500/30"
                : "bg-white/5 text-muted-foreground border-white/10 hover:bg-white/10"
            )}
          >
            High ({highPriority.length})
          </button>
          <button
            onClick={() => setFilterPriority("medium")}
            className={cn(
              "text-[10px] px-2 py-1 rounded-lg border transition-all font-medium",
              filterPriority === "medium"
                ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                : "bg-white/5 text-muted-foreground border-white/10 hover:bg-white/10"
            )}
          >
            Medium ({mediumPriority.length})
          </button>
          <button
            onClick={() => setFilterPriority("low")}
            className={cn(
              "text-[10px] px-2 py-1 rounded-lg border transition-all font-medium",
              filterPriority === "low"
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                : "bg-white/5 text-muted-foreground border-white/10 hover:bg-white/10"
            )}
          >
            Low ({lowPriority.length})
          </button>

          <span className="text-[10px] text-muted-foreground font-semibold ml-2">Category:</span>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value as RecommendationCategory | "All")}
            className="text-[10px] px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-white/80 font-medium"
          >
            <option value="All">All Categories</option>
            {Object.entries(categoryConfig).map(([key, config]) => (
              <option key={key} value={key}>{config.label}</option>
            ))}
          </select>
        </div>

        {/* ── Recommendation List ── */}
        <div className="space-y-2">
          {visibleRecs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Lightbulb className="size-10 text-white/10 mb-2" />
              <span className="text-sm text-muted-foreground">No recommendations match the current filters</span>
            </div>
          ) : (
            visibleRecs.map((rec) => {
              const isExpanded = expandedRecId === rec.id;
              const catConf = categoryConfig[rec.category];

              return (
                <div
                  key={rec.id}
                  className={cn(
                    "rounded-xl border transition-all",
                    isExpanded ? "bg-white/[0.03] border-white/10" : "bg-white/[0.02] border-white/5 hover:bg-white/[0.03]"
                  )}
                >
                  {/* Header */}
                  <div
                    className="flex items-center gap-3 p-3 cursor-pointer"
                    onClick={() => setExpandedRecId(isExpanded ? null : rec.id)}
                  >
                    {/* Priority dot */}
                    <SeverityDot severity={rec.priority} />

                    {/* ID */}
                    <span className="text-[10px] font-mono text-muted-foreground w-14 shrink-0">{rec.id}</span>

                    {/* Title */}
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-semibold text-white/90 block truncate">{rec.title}</span>
                    </div>

                    {/* Impact badge */}
                    <span className={cn(
                      "text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0",
                      impactColors[rec.impact]
                    )}>
                      {rec.impact}
                    </span>

                    {/* Effort badge */}
                    <span className={cn(
                      "text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 hidden sm:inline",
                      effortColors[rec.effort]
                    )}>
                      {rec.estimatedTime}
                    </span>

                    {/* Expand icon */}
                    {isExpanded ? (
                      <ChevronDown className="size-3.5 text-muted-foreground shrink-0" />
                    ) : (
                      <ChevronRight className="size-3.5 text-muted-foreground shrink-0" />
                    )}
                  </div>

                  {/* Expanded details */}
                  {isExpanded && (
                    <div className="px-3 pb-4 border-t border-white/5 pt-3 space-y-3">
                      {/* Description */}
                      <p className="text-xs text-white/70 leading-relaxed">{rec.description}</p>

                      {/* State transition */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="rounded-lg bg-rose-500/5 border border-rose-500/15 p-2.5">
                          <div className="flex items-center gap-1.5 text-[10px] text-rose-300 font-semibold mb-1">
                            <XCircle className="size-3" />
                            Current State
                          </div>
                          <span className="text-[11px] text-white/70">{rec.currentState}</span>
                        </div>
                        <div className="rounded-lg bg-emerald-500/5 border border-emerald-500/15 p-2.5">
                          <div className="flex items-center gap-1.5 text-[10px] text-emerald-300 font-semibold mb-1">
                            <CheckCircle2 className="size-3" />
                            Target State
                          </div>
                          <span className="text-[11px] text-white/70">{rec.targetState}</span>
                        </div>
                      </div>

                      {/* Category & Tags */}
                      <div className="flex flex-wrap items-center gap-2">
                        {catConf && (
                          <span className={cn(
                            "text-[10px] px-2 py-0.5 rounded-full border font-medium inline-flex items-center gap-1",
                            catConf.color
                          )}>
                            <catConf.icon className="size-3" />
                            {catConf.label}
                          </span>
                        )}
                        <span className={cn(
                          "text-[10px] font-semibold px-2 py-0.5 rounded-full border",
                          rec.priority === "high" ? "bg-rose-500/15 text-rose-300 border-rose-500/30" :
                          rec.priority === "medium" ? "bg-amber-500/15 text-amber-300 border-amber-500/30" :
                          "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                        )}>
                          {rec.priority}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full border bg-white/5 text-muted-foreground border-white/10 inline-flex items-center gap-1">
                          <Clock className="size-3" />
                          {rec.estimatedTime}
                        </span>
                      </div>

                      {/* Tags */}
                      {rec.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          <Tag className="size-3 text-muted-foreground mr-0.5" />
                          {rec.tags.map((tag) => (
                            <span key={tag} className="text-[9px] px-1.5 py-0.5 rounded bg-white/5 text-muted-foreground border border-white/10">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Metrics */}
                      {rec.metrics.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          <span className="text-[10px] text-muted-foreground font-semibold">Affected metrics:</span>
                          {rec.metrics.map((m) => (
                            <span key={m} className="text-[9px] px-1.5 py-0.5 rounded bg-violet-500/10 text-violet-300 border border-violet-500/20 font-mono">
                              {m}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Automated flag */}
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                        {rec.automated ? (
                          <span className="flex items-center gap-1 text-emerald-400">
                            <Zap className="size-3" />
                            Can be automated
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-amber-400">
                            <Code2 className="size-3" />
                            Requires manual implementation
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </EnterpriseSection>
  );
}

export default AIRecommendationsPanel;

// ─────────────────────────────────────────────────────────────────────────
// PRIORITY SUMMARY CARD
// ─────────────────────────────────────────────────────────────────────────

function PrioritySummary({
  label,
  count,
  icon,
  color,
}: {
  label: string;
  count: number;
  icon: React.ReactNode;
  color: string;
}) {
  const colors: Record<string, string> = {
    rose: "bg-rose-500/10 text-rose-300 border-rose-500/20",
    amber: "bg-amber-500/10 text-amber-300 border-amber-500/20",
    emerald: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
  };

  return (
    <div className={cn("rounded-xl border p-4 flex items-center gap-3", colors[color])}>
      <span className="size-8 rounded-lg flex items-center justify-center bg-white/10 shrink-0">
        {icon}
      </span>
      <div>
        <span className="text-2xl font-bold font-mono text-white">{count}</span>
        <span className="text-xs text-white/70 block">{label}</span>
      </div>
    </div>
  );
}
