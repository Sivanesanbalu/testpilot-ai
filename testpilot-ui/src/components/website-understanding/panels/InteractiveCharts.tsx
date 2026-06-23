"use client";

import { useMemo, useState } from "react";
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, LineChart, Line, Legend, AreaChart, Area,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from "recharts";
import { cn } from "@/lib/utils";
import {
  BarChart3, PieChartIcon, TrendingUp, Activity,
  ChevronDown, ChevronUp, Maximize2, Minimize2,
} from "lucide-react";
import type {
  EnterpriseAnalysis,
  ResourceBreakdownItem,
  Recommendation,
  HealthScores,
} from "../enterprise-types";

// ─────────────────────────────────────────────────────────────────────────
// PROPS
// ─────────────────────────────────────────────────────────────────────────

interface InteractiveChartsProps {
  data: EnterpriseAnalysis;
  expanded: boolean;
  onToggle: () => void;
}

// ─────────────────────────────────────────────────────────────────────────
// COLOR PALETTE
// ─────────────────────────────────────────────────────────────────────────

const COLORS = {
  emerald: "#10b981",
  amber: "#f59e0b",
  rose: "#f43f5e",
  violet: "#8b5cf6",
  blue: "#3b82f6",
  cyan: "#06b6d4",
  orange: "#f97316",
  pink: "#ec4899",
  indigo: "#6366f1",
  teal: "#14b8a6",
  slate: "#64748b",
};

const CHART_COLORS = [
  COLORS.violet, COLORS.emerald, COLORS.amber, COLORS.rose,
  COLORS.blue, COLORS.cyan, COLORS.orange, COLORS.pink,
  COLORS.indigo, COLORS.teal,
];

const CUSTOM_TOOLTIP_STYLE = {
  backgroundColor: "rgba(15, 15, 25, 0.95)",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: "12px",
  padding: "12px",
  fontSize: "12px",
  color: "#e2e8f0",
};

// ─────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────

export function InteractiveCharts({ data, expanded, onToggle }: InteractiveChartsProps) {
  const [expandedChart, setExpandedChart] = useState<string | null>(null);

  const toggleChart = (id: string) => {
    setExpandedChart(expandedChart === id ? null : id);
  };

  return (
    <div className="glass rounded-2xl overflow-hidden border-l-4 border-l-violet-500/40">
      {/* Header */}
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-white/[0.02] transition-colors"
        onClick={onToggle}
      >
        <div className="flex items-center gap-3">
          <span className="size-8 rounded-lg bg-violet-500/15 text-violet-300 flex items-center justify-center shrink-0">
            <BarChart3 className="size-4" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-white">Interactive Charts</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/30">
                Recharts
              </span>
            </div>
            <span className="text-xs text-muted-foreground block mt-0.5">
              Pie, bar, trend, and distribution charts
            </span>
          </div>
        </div>
        {expanded ? <ChevronUp className="size-4 text-muted-foreground" /> : <ChevronDown className="size-4 text-muted-foreground" />}
      </div>

      {expanded && (
        <div className="px-4 pb-4 space-y-6">

          {/* ── Row 1: Score Comparison (Bar) + Resource Breakdown (Pie) ── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ChartCard
              title="Score Comparison"
              subtitle="All enterprise scores"
              icon={<BarChart3 className="size-3.5" />}
              color="violet"
              isExpanded={expandedChart === "score-comparison"}
              onToggle={() => toggleChart("score-comparison")}
            >
              <ScoreComparisonChart data={data} />
            </ChartCard>

            <ChartCard
              title="Resource Breakdown"
              subtitle="JS, CSS, Images, Fonts"
              icon={<PieChartIcon className="size-3.5" />}
              color="emerald"
              isExpanded={expandedChart === "resource-breakdown"}
              onToggle={() => toggleChart("resource-breakdown")}
            >
              <ResourcePieChart data={data} />
            </ChartCard>
          </div>

          {/* ── Row 2: Core Web Vitals Bar + Accessibility Issue Distribution ── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ChartCard
              title="Core Web Vitals"
              subtitle="FCP, LCP, TBT, CLS ratings"
              icon={<Activity className="size-3.5" />}
              color="amber"
              isExpanded={expandedChart === "web-vitals"}
              onToggle={() => toggleChart("web-vitals")}
            >
              <CoreWebVitalsChart data={data} />
            </ChartCard>

            <ChartCard
              title="Accessibility Violations"
              subtitle="Severity distribution"
              icon={<PieChartIcon className="size-3.5" />}
              color="rose"
              isExpanded={expandedChart === "a11y-violations"}
              onToggle={() => toggleChart("a11y-violations")}
            >
              <AccessibilityViolationsPie data={data} />
            </ChartCard>
          </div>

          {/* ── Row 3: Recommendations by Category + Health Trend ── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ChartCard
              title="Recommendations by Category"
              subtitle="Count by category"
              icon={<BarChart3 className="size-3.5" />}
              color="blue"
              isExpanded={expandedChart === "recs-category"}
              onToggle={() => toggleChart("recs-category")}
            >
              <RecommendationsCategoryChart data={data} />
            </ChartCard>

            <ChartCard
              title="Health Score Radar"
              subtitle="6-dimension health view"
              icon={<Activity className="size-3.5" />}
              color="cyan"
              isExpanded={expandedChart === "health-radar"}
              onToggle={() => toggleChart("health-radar")}
            >
              <HealthScoreRadarChart data={data} />
            </ChartCard>
          </div>

          {/* ── Row 4: Resource Sizes Bar ── */}
          <div className="grid grid-cols-1 gap-4">
            <ChartCard
              title="Resource Size Comparison"
              subtitle="Total bytes by resource type"
              icon={<BarChart3 className="size-3.5" />}
              color="orange"
              isExpanded={expandedChart === "resource-sizes"}
              onToggle={() => toggleChart("resource-sizes")}
            >
              <ResourceSizeBarChart data={data} />
            </ChartCard>
          </div>

          {/* ── Chart Legend ── */}
          <div className="flex flex-wrap gap-3 text-[10px] text-muted-foreground justify-center pt-2 border-t border-white/5">
            {CHART_COLORS.map((color, i) => (
              <span key={i} className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm" style={{ backgroundColor: color }} />
                {["Accessibility", "Security", "Performance", "SEO", "Usability", "Best Practices", "JS", "CSS", "Images", "Fonts"][i] || `Item ${i + 1}`}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default InteractiveCharts;

// ─────────────────────────────────────────────────────────────────────────
// CHART CARD WRAPPER
// ─────────────────────────────────────────────────────────────────────────

function ChartCard({
  title,
  subtitle,
  icon,
  color,
  isExpanded,
  onToggle,
  children,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  color: string;
  isExpanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  const colorClasses: Record<string, string> = {
    violet: "bg-violet-500/10 text-violet-300 border-violet-500/20",
    emerald: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
    amber: "bg-amber-500/10 text-amber-300 border-amber-500/20",
    rose: "bg-rose-500/10 text-rose-300 border-rose-500/20",
    blue: "bg-blue-500/10 text-blue-300 border-blue-500/20",
    cyan: "bg-cyan-500/10 text-cyan-300 border-cyan-500/20",
    orange: "bg-orange-500/10 text-orange-300 border-orange-500/20",
  };

  return (
    <div className={cn(
      "rounded-xl border border-white/5 overflow-hidden transition-all",
      isExpanded ? "bg-white/[0.03]" : "bg-white/[0.02]"
    )}>
      <div
        className="flex items-center justify-between px-3 py-2.5 cursor-pointer hover:bg-white/[0.02] transition-colors"
        onClick={onToggle}
      >
        <div className="flex items-center gap-2">
          <span className={cn("size-6 rounded flex items-center justify-center", colorClasses[color] || "bg-white/5 text-muted-foreground")}>
            {icon}
          </span>
          <div>
            <span className="text-xs font-semibold text-white/80">{title}</span>
            <span className="text-[10px] text-muted-foreground block">{subtitle}</span>
          </div>
        </div>
        <button className="text-muted-foreground hover:text-white transition-colors">
          {isExpanded ? <Minimize2 className="size-3.5" /> : <Maximize2 className="size-3.5" />}
        </button>
      </div>
      <div className={cn("transition-all", isExpanded ? "h-auto" : "h-[200px] overflow-hidden")}>
        <div className="p-3">
          <ResponsiveContainer width="100%" height={isExpanded ? 350 : 180}>
            {children}
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// 1. SCORE COMPARISON BAR CHART
// ─────────────────────────────────────────────────────────────────────────

function ScoreComparisonChart({ data }: { data: EnterpriseAnalysis }) {
  const chartData = useMemo(() => [
    { name: "Accessibility", score: data.accessibility.score, fill: COLORS.violet },
    { name: "Security", score: data.security.score, fill: COLORS.rose },
    { name: "Performance", score: data.performance.score, fill: COLORS.amber },
    { name: "SEO", score: data.health.scores.seo, fill: COLORS.blue },
    { name: "Usability", score: data.health.scores.usability, fill: COLORS.emerald },
    { name: "Best Practices", score: data.health.scores.bestPractices, fill: COLORS.cyan },
    { name: "Link Health", score: data.brokenLinks.healthScore, fill: COLORS.orange },
    { name: "Forms UX", score: data.forms.usabilityScore, fill: COLORS.pink },
  ], [data]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload?.length) {
      return (
        <div style={CUSTOM_TOOLTIP_STYLE}>
          <p className="text-xs font-semibold text-white">{payload[0].name}</p>
          <p className="text-lg font-bold font-mono" style={{ color: payload[0].fill }}>{payload[0].value}/100</p>
        </div>
      );
    }
    return null;
  };

  return (
    <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
      <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
      <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
      <Tooltip content={<CustomTooltip />} />
      <Bar dataKey="score" radius={[4, 4, 0, 0]} maxBarSize={40}>
        {chartData.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={entry.fill} />
        ))}
      </Bar>
    </BarChart>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// 2. RESOURCE BREAKDOWN PIE CHART
// ─────────────────────────────────────────────────────────────────────────

function ResourcePieChart({ data }: { data: EnterpriseAnalysis }) {
  const chartData = useMemo(() => {
    const resources = data.performance.resourceBreakdown;
    return resources.map((r, i) => ({
      name: r.type,
      value: r.size.raw,
      formatted: r.size.formatted,
      count: r.count,
      fill: CHART_COLORS[i % CHART_COLORS.length],
    }));
  }, [data]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload?.length) {
      const d = payload[0].payload;
      return (
        <div style={CUSTOM_TOOLTIP_STYLE}>
          <p className="text-xs font-semibold text-white">{d.name}</p>
          <p className="text-sm font-mono text-white/80">{d.formatted}</p>
          <p className="text-[10px] text-muted-foreground">{d.count} files · {d.percent}%</p>
        </div>
      );
    }
    return null;
  };

  return (
    <PieChart>
      <Pie
        data={chartData}
        cx="50%"
        cy="50%"
        innerRadius={40}
        outerRadius={70}
        paddingAngle={3}
        dataKey="value"
      >
        {chartData.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={entry.fill} />
        ))}
      </Pie>
      <Tooltip content={<CustomTooltip />} />
      <Legend
        verticalAlign="bottom"
        height={30}
        formatter={(value: string) => <span className="text-[10px] text-muted-foreground">{value}</span>}
      />
    </PieChart>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// 3. CORE WEB VITALS BAR CHART
// ─────────────────────────────────────────────────────────────────────────

function CoreWebVitalsChart({ data }: { data: EnterpriseAnalysis }) {
  const vitals = data.performance;
  const chartData = useMemo(() => [
    { name: "FCP", value: vitals.scoreBreakdown.fcp, rating: vitals.fcpRating, fill: vitals.fcpRating === "good" ? COLORS.emerald : vitals.fcpRating === "needs-improvement" ? COLORS.amber : COLORS.rose },
    { name: "LCP", value: Math.max(vitals.scoreBreakdown.lcp, 0), rating: vitals.lcpRating, fill: vitals.lcpRating === "good" ? COLORS.emerald : vitals.lcpRating === "needs-improvement" ? COLORS.amber : COLORS.rose },
    { name: "TBT", value: Math.max(vitals.scoreBreakdown.tbt, 0), rating: vitals.tbtRating, fill: vitals.tbtRating === "good" ? COLORS.emerald : vitals.tbtRating === "needs-improvement" ? COLORS.amber : COLORS.rose },
    { name: "CLS", value: Math.max(vitals.scoreBreakdown.cls, 0), rating: vitals.clsRating, fill: vitals.clsRating === "good" ? COLORS.emerald : vitals.clsRating === "needs-improvement" ? COLORS.amber : COLORS.rose },
  ], [vitals]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload?.length) {
      const d = payload[0].payload;
      return (
        <div style={CUSTOM_TOOLTIP_STYLE}>
          <p className="text-xs font-semibold text-white">{d.name}</p>
          <p className="text-sm font-mono" style={{ color: d.fill }}>Score: {d.value}/100</p>
          <p className="text-[10px] capitalize text-muted-foreground">Rating: {d.rating}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
      <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
      <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
      <Tooltip content={<CustomTooltip />} />
      <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={50}>
        {chartData.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={entry.fill} />
        ))}
      </Bar>
    </BarChart>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// 4. ACCESSIBILITY VIOLATIONS PIE CHART
// ─────────────────────────────────────────────────────────────────────────

function AccessibilityViolationsPie({ data }: { data: EnterpriseAnalysis }) {
  const a11y = data.accessibility;
  const chartData = useMemo(() => [
    { name: "Critical", value: a11y.criticalViolations, fill: COLORS.rose },
    { name: "Serious", value: a11y.seriousViolations, fill: COLORS.orange },
    { name: "Moderate", value: a11y.moderateViolations, fill: COLORS.amber },
    { name: "Minor", value: a11y.minorViolations, fill: COLORS.emerald },
  ].filter(d => d.value > 0), [a11y]);

  if (chartData.length === 0) {
    return <div className="flex items-center justify-center h-full text-xs text-muted-foreground">No violations</div>;
  }

  return (
    <PieChart>
      <Pie
        data={chartData}
        cx="50%"
        cy="50%"
        outerRadius={70}
        paddingAngle={3}
        dataKey="value"
        label={({ name, percent }: any) => `${name} ${Math.round((percent ?? 0) * 100)}%`}
      >
        {chartData.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={entry.fill} />
        ))}
      </Pie>
      <Tooltip contentStyle={CUSTOM_TOOLTIP_STYLE} />
    </PieChart>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// 5. RECOMMENDATIONS BY CATEGORY BAR CHART
// ─────────────────────────────────────────────────────────────────────────

function RecommendationsCategoryChart({ data }: { data: EnterpriseAnalysis }) {
  const chartData = useMemo(() => {
    const categoryCount: Record<string, number> = {};
    for (const rec of data.recommendations.all) {
      categoryCount[rec.category] = (categoryCount[rec.category] || 0) + 1;
    }
    const colorMap: Record<string, string> = {
      accessibility: COLORS.violet,
      security: COLORS.rose,
      performance: COLORS.amber,
      seo: COLORS.blue,
      ux: COLORS.emerald,
      "code-quality": COLORS.cyan,
      infrastructure: COLORS.orange,
      compliance: COLORS.indigo,
    };
    return Object.entries(categoryCount)
      .map(([key, value]) => ({
        name: key.replace(/-/g, " "),
        value,
        fill: colorMap[key] || COLORS.slate,
      }))
      .sort((a, b) => b.value - a.value);
  }, [data]);

  return (
    <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
      <XAxis type="number" tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
      <YAxis dataKey="name" type="category" tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} width={90} />
      <Tooltip contentStyle={CUSTOM_TOOLTIP_STYLE} />
      <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={20}>
        {chartData.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={entry.fill} />
        ))}
      </Bar>
    </BarChart>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// 6. HEALTH SCORE RADAR CHART
// ─────────────────────────────────────────────────────────────────────────

function HealthScoreRadarChart({ data }: { data: EnterpriseAnalysis }) {
  const chartData = useMemo(() => {
    const items = [
      { metric: "SEO", value: data.health.scores.seo, fill: COLORS.blue },
      { metric: "Security", value: data.health.scores.security, fill: COLORS.rose },
      { metric: "A11y", value: data.health.scores.accessibility, fill: COLORS.violet },
      { metric: "Perf", value: data.health.scores.performance, fill: COLORS.amber },
      { metric: "Usability", value: data.health.scores.usability, fill: COLORS.emerald },
      { metric: "Best Prac.", value: data.health.scores.bestPractices, fill: COLORS.cyan },
    ];
    return items;
  }, [data]);

  return (
    <RadarChart data={chartData} cx="50%" cy="50%" outerRadius="75%">
      <PolarGrid stroke="rgba(255,255,255,0.1)" />
      <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10, fill: "#94a3b8" }} />
      <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 9, fill: "#64748b" }} tickCount={6} />
      <Radar name="Score" dataKey="value" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.3} />
      <Tooltip contentStyle={CUSTOM_TOOLTIP_STYLE} />
    </RadarChart>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// 7. RESOURCE SIZE BAR CHART
// ─────────────────────────────────────────────────────────────────────────

function ResourceSizeBarChart({ data }: { data: EnterpriseAnalysis }) {
  const chartData = useMemo(() => {
    const p = data.performance;
    return [
      { name: "JavaScript", size: p.totalJsSize.raw, formatted: p.totalJsSize.formatted, fill: COLORS.violet },
      { name: "CSS", size: p.totalCssSize.raw, formatted: p.totalCssSize.formatted, fill: COLORS.blue },
      { name: "Images", size: p.totalImageSize.raw, formatted: p.totalImageSize.formatted, fill: COLORS.emerald },
      { name: "Fonts", size: p.totalFontSize.raw, formatted: p.totalFontSize.formatted, fill: COLORS.cyan },
    ];
  }, [data]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload?.length) {
      const d = payload[0].payload;
      return (
        <div style={CUSTOM_TOOLTIP_STYLE}>
          <p className="text-xs font-semibold text-white">{d.name}</p>
          <p className="text-sm font-mono text-white/80">{d.formatted}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
      <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
      <YAxis tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
      <Tooltip content={<CustomTooltip />} />
      <Bar dataKey="size" radius={[4, 4, 0, 0]} maxBarSize={50}>
        {chartData.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={entry.fill} />
        ))}
      </Bar>
    </BarChart>
  );
}
