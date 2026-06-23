"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  TrendingUp, TrendingDown, Shield, AlertTriangle, CheckCircle2,
  Search, Zap, Accessibility, DollarSign, FileWarning, Lightbulb,
  Gauge, Target, ArrowRight,
} from "lucide-react";
import type { BusinessRiskAssessment, RiskDimension, RiskFactor, MitigationItem } from "../enterprise-types";
import { EnterpriseSection, SeverityDot, MetricBar, getRiskColor, getRiskBg } from "../enterprise-shared";

// ─────────────────────────────────────────────────────────────────────────
// PROPS
// ─────────────────────────────────────────────────────────────────────────

interface BusinessRiskPanelProps {
  data: BusinessRiskAssessment;
  expanded: boolean;
  onToggle: () => void;
}

// ─────────────────────────────────────────────────────────────────────────
// DIMENSION ICONS
// ─────────────────────────────────────────────────────────────────────────

const dimensionIcons: Record<string, React.ReactNode> = {
  Revenue: <DollarSign className="size-3.5" />,
  Security: <Shield className="size-3.5" />,
  SEO: <Search className="size-3.5" />,
  Accessibility: <Accessibility className="size-3.5" />,
  Performance: <Zap className="size-3.5" />,
};

const dimensionColors: Record<string, string> = {
  Revenue: "border-l-emerald-500/40",
  Security: "border-l-rose-500/40",
  SEO: "border-l-blue-500/40",
  Accessibility: "border-l-violet-500/40",
  Performance: "border-l-amber-500/40",
};

// ─────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────

export function BusinessRiskPanel({ data, expanded, onToggle }: BusinessRiskPanelProps) {
  const [selectedRisk, setSelectedRisk] = useState<string | null>(null);

  return (
    <EnterpriseSection
      icon={<Target className="size-4" />}
      title="Business Risk Assessment"
      subtitle={`Overall risk: ${data.overallRiskLevel} · Score: ${data.overallRiskScore}/100`}
      color="orange"
      expanded={expanded}
      onToggle={onToggle}
      badge={`${data.highRiskCount} high`}
    >
      <div className="space-y-6">

        {/* ── Overall Risk Score ── */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-1">
            <OverallRiskGauge score={data.overallRiskScore} level={data.overallRiskLevel} />
          </div>
          <div className="md:col-span-3 grid grid-cols-3 gap-3">
            <RiskCountCard label="High Risk" count={data.highRiskCount} color="text-rose-400" bg="bg-rose-500/10" />
            <RiskCountCard label="Medium Risk" count={data.mediumRiskCount} color="text-amber-400" bg="bg-amber-500/10" />
            <RiskCountCard label="Low Risk" count={data.lowRiskCount} color="text-emerald-400" bg="bg-emerald-500/10" />
          </div>
        </div>

        {/* ── Top Risks Alert ── */}
        {data.topRisks.length > 0 && (
          <div className="rounded-xl bg-rose-500/5 border border-rose-500/20 p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="size-4 text-rose-400" />
              <span className="text-xs font-semibold text-rose-300 uppercase tracking-wider">Top Risks</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {data.topRisks.map((risk, i) => (
                <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-200 border border-rose-500/30">
                  {risk}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* ── Risk Dimensions ── */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Gauge className="size-4 text-orange-400" />
            <span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Risk Dimensions</span>
          </div>
          <div className="grid grid-cols-1 gap-2">
            <RiskDimensionCard dimension={data.revenueRisk} label="Revenue Risk" />
            <RiskDimensionCard dimension={data.securityRisk} label="Security Risk" />
            <RiskDimensionCard dimension={data.seoRisk} label="SEO Risk" />
            <RiskDimensionCard dimension={data.accessibilityRisk} label="Accessibility Risk" />
            <RiskDimensionCard dimension={data.performanceRisk} label="Performance Risk" />
          </div>
        </div>

        {/* ── Risk Breakdown Table ── */}
        <div className="rounded-xl bg-white/[0.03] border border-white/5 overflow-hidden">
          <div className="px-4 py-3 border-b border-white/5 flex items-center gap-2">
            <FileWarning className="size-3.5 text-orange-300" />
            <span className="text-xs font-semibold text-white/80">Risk Factor Breakdown</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="py-2.5 px-4 text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Factor</th>
                  <th className="py-2.5 px-3 text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Score</th>
                  <th className="py-2.5 px-3 text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Impact</th>
                  <th className="py-2.5 px-3 text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Likelihood</th>
                  <th className="py-2.5 pl-3 pr-4 text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.riskBreakdown.map((rf, idx) => (
                  <tr key={idx} className="hover:bg-white/[0.02] cursor-pointer" onClick={() => setSelectedRisk(selectedRisk === rf.name ? null : rf.name)}>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className={cn("text-xs font-semibold text-white/90", selectedRisk === rf.name && "text-orange-300")}>{rf.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span className={cn(
                        "text-xs font-mono font-bold",
                        rf.score >= 80 ? "text-emerald-400" : rf.score >= 60 ? "text-amber-400" : rf.score >= 40 ? "text-orange-400" : "text-rose-400"
                      )}>
                        {rf.score}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <RiskBadge level={rf.impact} />
                    </td>
                    <td className="py-3 px-3">
                      <RiskBadge level={rf.likelihood} />
                    </td>
                    <td className="py-3 px-3 pr-4">
                      <span className="text-[11px] text-muted-foreground line-clamp-2">{rf.description}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Mitigation Recommendations ── */}
        {data.mitigationRecommendations.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Lightbulb className="size-4 text-amber-400" />
              <span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Mitigation Recommendations</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                {data.mitigationRecommendations.length}
              </span>
            </div>
            <div className="space-y-2">
              {data.mitigationRecommendations.map((item, idx) => (
                <MitigationCard key={idx} item={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </EnterpriseSection>
  );
}

export default BusinessRiskPanel;

// ─────────────────────────────────────────────────────────────────────────
// SUB-COMPONENTS
// ─────────────────────────────────────────────────────────────────────────

function OverallRiskGauge({ score, level }: { score: number; level: string }) {
  const color = level === 'critical' ? 'text-rose-400' : level === 'high' ? 'text-orange-400' : level === 'medium' ? 'text-amber-400' : 'text-emerald-400';
  const barColor = level === 'critical' ? 'bg-rose-500' : level === 'high' ? 'bg-orange-500' : level === 'medium' ? 'bg-amber-500' : 'bg-emerald-500';

  return (
    <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 flex flex-col items-center gap-3">
      <div className="size-20 rounded-full border-4 border-white/10 flex items-center justify-center relative">
        <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="8" className="text-white/5" />
          <circle cx="50" cy="50" r="40" fill="none" strokeWidth="8" strokeLinecap="round"
            className={barColor}
            strokeDasharray={`${Math.min(score, 100) * 2.512} 251.2`}
          />
        </svg>
        <span className={cn("text-xl font-bold font-mono", color)}>{score}</span>
      </div>
      <div className="text-center">
        <span className={cn("text-sm font-bold capitalize", color)}>{level}</span>
        <span className="text-[10px] text-muted-foreground block">Risk Score</span>
      </div>
      <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
        <div className={cn("h-full rounded-full transition-all", barColor)} style={{ width: `${Math.min(score, 100)}%` }} />
      </div>
    </div>
  );
}

function RiskCountCard({ label, count, color, bg }: { label: string; count: number; color: string; bg: string }) {
  return (
    <div className={cn("rounded-xl border p-4 flex flex-col items-center justify-center", bg)}>
      <span className={cn("text-2xl font-bold font-mono", color)}>{count}</span>
      <span className="text-[10px] text-muted-foreground">{label}</span>
    </div>
  );
}

function RiskDimensionCard({ dimension, label }: { dimension: RiskDimension; label: string }) {
  const IconComponent = dimensionIcons[label.split(' ')[0]] || <Gauge className="size-3.5" />;

  return (
    <div className="rounded-xl bg-white/[0.02] border border-white/5 p-3 flex items-center gap-3 hover:bg-white/[0.04] transition-colors">
      <div className={cn(
        "size-8 rounded-lg flex items-center justify-center shrink-0",
        dimension.score >= 80 ? "bg-emerald-500/15 text-emerald-300" :
        dimension.score >= 60 ? "bg-amber-500/15 text-amber-300" :
        dimension.score >= 40 ? "bg-orange-500/15 text-orange-300" :
        "bg-rose-500/15 text-rose-300"
      )}>
        {IconComponent}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-white/80">{label}</span>
          <span className={cn(
            "text-xs font-mono font-bold",
            dimension.score >= 80 ? "text-emerald-400" : dimension.score >= 60 ? "text-amber-400" : dimension.score >= 40 ? "text-orange-400" : "text-rose-400"
          )}>
            {dimension.score}/100
          </span>
        </div>
        <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-1">{dimension.description}</p>
        {dimension.factors.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1.5">
            {dimension.factors.slice(0, 3).map((f, i) => (
              <span key={i} className="text-[9px] px-1.5 py-0.5 rounded-full bg-white/5 text-muted-foreground border border-white/10">
                {f}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function RiskBadge({ level }: { level: string }) {
  const colors: Record<string, string> = {
    low: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    medium: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    high: "bg-orange-500/15 text-orange-300 border-orange-500/30",
    critical: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  };
  return (
    <span className={cn("text-[10px] font-semibold px-1.5 py-0.5 rounded-full border capitalize", colors[level] || "bg-white/5 text-muted-foreground")}>
      {level}
    </span>
  );
}

function MitigationCard({ item }: { item: MitigationItem }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div
      className="rounded-xl bg-white/[0.02] border border-white/5 p-3 cursor-pointer hover:bg-white/[0.04] transition-colors"
      onClick={() => setIsExpanded(!isExpanded)}
    >
      <div className="flex items-center gap-3">
        <CheckCircle2 className={cn(
          "size-4 shrink-0",
          item.priority === "high" ? "text-rose-400" : item.priority === "medium" ? "text-amber-400" : "text-emerald-400"
        )} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-white/90">{item.risk}</span>
            <span className={cn(
              "text-[10px] px-1.5 py-0.5 rounded-full border capitalize",
              item.priority === "high" ? "bg-rose-500/15 text-rose-300 border-rose-500/30" :
              item.priority === "medium" ? "bg-amber-500/15 text-amber-300 border-amber-500/30" :
              "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
            )}>
              {item.priority}
            </span>
          </div>
          <span className="text-[11px] text-white/70 block">{item.action}</span>
          {isExpanded && (
            <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground">
              <span>Effort: <span className="text-white/60">{item.effort}</span></span>
              <span>Impact: <span className="text-white/60">{item.impact}</span></span>
            </div>
          )}
        </div>
        <ArrowRight className="size-3.5 text-muted-foreground shrink-0" />
      </div>
    </div>
  );
}
