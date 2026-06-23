"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Sparkles, FileText, AlertTriangle, TrendingUp, Target,
  CheckCircle2, Lightbulb, Clock, ArrowRight, Bot, Brain,
} from "lucide-react";
import type { ExecutiveInsights, InsightItem, KeyFinding, StrategicRecommendation } from "../enterprise-types";
import { EnterpriseSection, SeverityDot } from "../enterprise-shared";

// ─────────────────────────────────────────────────────────────────────────
// PROPS
// ─────────────────────────────────────────────────────────────────────────

interface ExecutiveInsightsPanelProps {
  data: ExecutiveInsights;
  expanded: boolean;
  onToggle: () => void;
}

// ─────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────

export function ExecutiveInsightsPanel({ data, expanded, onToggle }: ExecutiveInsightsPanelProps) {
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  return (
    <EnterpriseSection
      icon={<Brain className="size-4" />}
      title="AI Executive Insights"
      subtitle="GPT-powered strategic analysis"
      color="violet"
      expanded={expanded}
      onToggle={onToggle}
      badge="AI"
    >
      <div className="space-y-6">

        {/* ── Executive Summary ── */}
        <div className="rounded-xl bg-gradient-to-br from-violet-500/10 to-purple-500/5 border border-violet-500/20 p-5">
          <div className="flex items-start gap-3">
            <Sparkles className="size-5 text-violet-400 shrink-0 mt-0.5" />
            <div>
              <span className="text-xs font-semibold text-violet-300 uppercase tracking-wider block mb-2">Executive Summary</span>
              <p className="text-sm text-white/80 leading-relaxed">{data.executiveSummary}</p>
            </div>
          </div>
        </div>

        {/* ── Top Risks ── */}
        {data.topRisks.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="size-4 text-rose-400" />
              <span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Top Risks</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30">
                {data.topRisks.length}
              </span>
            </div>
            <div className="space-y-2">
              {data.topRisks.map((risk, idx) => (
                <InsightCard key={idx} item={risk} type="risk" />
              ))}
            </div>
          </div>
        )}

        {/* ── Top Opportunities ── */}
        {data.topOpportunities.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="size-4 text-emerald-400" />
              <span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Top Opportunities</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                {data.topOpportunities.length}
              </span>
            </div>
            <div className="space-y-2">
              {data.topOpportunities.map((opp, idx) => (
                <InsightCard key={idx} item={opp} type="opportunity" />
              ))}
            </div>
          </div>
        )}

        {/* ── Key Findings ── */}
        <div className="rounded-xl bg-white/[0.03] border border-white/5 overflow-hidden">
          <div className="px-4 py-3 border-b border-white/5 flex items-center gap-2 cursor-pointer"
            onClick={() => setExpandedSection(expandedSection === "findings" ? null : "findings")}>
            <FileText className="size-3.5 text-cyan-400" />
            <span className="text-xs font-semibold text-white/80">Key Findings</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 ml-auto">
              {data.keyFindings.length}
            </span>
          </div>
          {expandedSection === "findings" && (
            <div className="p-4 space-y-2">
              {data.keyFindings.map((finding, idx) => (
                <FindingRow key={idx} finding={finding} />
              ))}
            </div>
          )}
        </div>

        {/* ── Recommended Test Strategy ── */}
        <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Target className="size-4 text-blue-400" />
            <span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Recommended Test Strategy</span>
          </div>
          <p className="text-xs text-white/70 leading-relaxed">{data.recommendedTestStrategy}</p>
        </div>

        {/* ── Recommended Automation Coverage ── */}
        <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Bot className="size-4 text-amber-400" />
            <span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Recommended Automation Coverage</span>
          </div>
          <p className="text-xs text-white/70 leading-relaxed">{data.recommendedAutomationCoverage}</p>
        </div>

        {/* ── Strategic Recommendations ── */}
        {data.strategicRecommendations.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Lightbulb className="size-4 text-amber-400" />
              <span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Strategic Recommendations</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {data.strategicRecommendations.map((rec, idx) => (
                <StrategicRecCard key={idx} rec={rec} />
              ))}
            </div>
          </div>
        )}
      </div>
    </EnterpriseSection>
  );
}

export default ExecutiveInsightsPanel;

// ─────────────────────────────────────────────────────────────────────────
// SUB-COMPONENTS
// ─────────────────────────────────────────────────────────────────────────

function InsightCard({ item, type }: { item: InsightItem; type: "risk" | "opportunity" }) {
  const [expanded, setExpanded] = useState(false);
  const colors = type === "risk"
    ? { bg: "bg-rose-500/5 border-rose-500/15", icon: <AlertTriangle className="size-3.5 text-rose-400" />, accent: "text-rose-300" }
    : { bg: "bg-emerald-500/5 border-emerald-500/15", icon: <TrendingUp className="size-3.5 text-emerald-400" />, accent: "text-emerald-300" };

  return (
    <div
      className={cn("rounded-xl border p-3 cursor-pointer transition-all", colors.bg)}
      onClick={() => setExpanded(!expanded)}
    >
      <div className="flex items-start gap-3">
        <span className="shrink-0 mt-0.5">{colors.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className={cn("text-xs font-semibold", colors.accent)}>{item.title}</span>
            <PriorityBadge priority={item.priority} />
          </div>
          <span className="text-[11px] text-white/60 block mt-0.5">{item.category} · {item.impact}</span>
          {expanded && <p className="text-xs text-white/70 mt-2">{item.description}</p>}
        </div>
      </div>
    </div>
  );
}

function PriorityBadge({ priority }: { priority: string }) {
  const colors: Record<string, string> = {
    critical: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    high: "bg-orange-500/15 text-orange-300 border-orange-500/30",
    medium: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    low: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  };
  return (
    <span className={cn("text-[9px] px-1.5 py-0.5 rounded-full border capitalize", colors[priority] || "")}>
      {priority}
    </span>
  );
}

function FindingRow({ finding }: { finding: KeyFinding }) {
  const severityColors: Record<string, string> = {
    positive: "text-emerald-400",
    info: "text-blue-400",
    warning: "text-amber-400",
    critical: "text-rose-400",
  };
  const dots: Record<string, string> = {
    positive: "bg-emerald-500",
    info: "bg-blue-500",
    warning: "bg-amber-500",
    critical: "bg-rose-500",
  };

  return (
    <div className="flex items-start gap-3 py-2 border-b border-white/5 last:border-b-0">
      <span className={cn("size-2 rounded-full mt-1 shrink-0", dots[finding.severity])} />
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-white/80">{finding.area}</span>
          <span className={cn("text-[9px] font-semibold capitalize", severityColors[finding.severity])}>{finding.severity}</span>
        </div>
        <span className="text-[11px] text-muted-foreground block">{finding.finding}</span>
      </div>
    </div>
  );
}

function StrategicRecCard({ rec }: { rec: StrategicRecommendation }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="rounded-xl bg-white/[0.02] border border-white/5 p-3 cursor-pointer hover:bg-white/[0.04] transition-colors"
      onClick={() => setExpanded(!expanded)}
    >
      <div className="flex items-start gap-3">
        <CheckCircle2 className="size-4 text-violet-400 shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <span className="text-xs font-semibold text-white/90 block">{rec.title}</span>
          <span className="text-[11px] text-muted-foreground mt-0.5 block">{rec.description}</span>
          {expanded && (
            <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1"><Clock className="size-3" /> {rec.timeline}</span>
              <span className="flex items-center gap-1"><ArrowRight className="size-3" /> {rec.effort}</span>
              <span className="flex items-center gap-1"><TrendingUp className="size-3" /> {rec.expectedImpact}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
