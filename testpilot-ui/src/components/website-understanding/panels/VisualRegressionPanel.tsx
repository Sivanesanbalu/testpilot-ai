"use client";

import { cn } from "@/lib/utils";
import {
  Camera,
  Monitor,
  Tablet,
  Smartphone,
  CheckCircle2,
  AlertTriangle,
  Eye,
  Layout,
  Target,
  ArrowRight,
  List,
} from "lucide-react";
import type { VisualRegressionData, CriticalUIRegion, ResponsiveBreakpoints, BaselineScreenshot } from "../enterprise-types";
import { EnterpriseSection, StatusBadge, SeverityDot } from "../enterprise-shared";

// ─────────────────────────────────────────────────────────────────────────
// PROPS
// ─────────────────────────────────────────────────────────────────────────

interface VisualRegressionPanelProps {
  data: VisualRegressionData;
  expanded: boolean;
  onToggle: () => void;
}

// ─────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────

export function VisualRegressionPanel({ data, expanded, onToggle }: VisualRegressionPanelProps) {
  const { baselineScreenshots, criticalRegions, responsiveBreakpoints, totalBaseline, totalCriticalRegions, recommendations } = data;

  return (
    <EnterpriseSection
      icon={<Camera className="size-4" />}
      title="Visual Regression Preparation"
      subtitle={`${totalBaseline} baselines · ${totalCriticalRegions} critical regions`}
      color="pink"
      expanded={expanded}
      onToggle={onToggle}
      badge="v1.0"
    >
      <div className="space-y-6">

        {/* ── Summary Cards ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3 text-center">
            <Camera className="size-5 text-pink-400 mx-auto mb-1" />
            <span className="text-xl font-bold text-white font-mono">{totalBaseline}</span>
            <span className="text-[10px] text-muted-foreground block">Baselines</span>
          </div>
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3 text-center">
            <Target className="size-5 text-violet-400 mx-auto mb-1" />
            <span className="text-xl font-bold text-white font-mono">{totalCriticalRegions}</span>
            <span className="text-[10px] text-muted-foreground block">Critical Regions</span>
          </div>
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3 text-center">
            <Monitor className="size-5 text-emerald-400 mx-auto mb-1" />
            <span className="text-xl font-bold text-white font-mono">4</span>
            <span className="text-[10px] text-muted-foreground block">Breakpoints</span>
          </div>
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3 text-center">
            <Layout className="size-5 text-amber-400 mx-auto mb-1" />
            <span className="text-xl font-bold text-white font-mono">Ready</span>
            <span className="text-[10px] text-muted-foreground block">Status</span>
          </div>
        </div>

        {/* ── Baseline Screenshots ── */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Camera className="size-4 text-pink-400" />
            <span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Baseline Screenshots</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-pink-500/15 text-pink-300 border border-pink-500/30">{totalBaseline}</span>
          </div>

          {baselineScreenshots.length === 0 ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground py-3">
              <Eye className="size-4" />
              <span>No baseline screenshots available. Run a crawl with screenshot capture enabled.</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {baselineScreenshots.map((bs, idx) => (
                <div key={idx} className="rounded-lg bg-white/[0.02] border border-white/5 p-2.5 flex items-center gap-2">
                  <span className={cn(
                    "size-6 rounded flex items-center justify-center shrink-0",
                    bs.device === "desktop" ? "bg-violet-500/10 text-violet-300" :
                    bs.device === "tablet" ? "bg-blue-500/10 text-blue-300" :
                    "bg-emerald-500/10 text-emerald-300"
                  )}>
                    {bs.device === "desktop" ? <Monitor className="size-3" /> :
                     bs.device === "tablet" ? <Tablet className="size-3" /> :
                     <Smartphone className="size-3" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="text-xs text-white/80 block truncate">{bs.page}</span>
                    <span className="text-[10px] text-muted-foreground capitalize">
                      {bs.device} · {new Date(bs.capturedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <StatusBadge status="pass" label="Baseline" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Critical UI Regions ── */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Target className="size-4 text-violet-400" />
            <span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Critical UI Regions</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/30">{totalCriticalRegions}</span>
          </div>

          {criticalRegions.length === 0 ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground py-3">
              <Eye className="size-4" />
              <span>No critical UI regions detected.</span>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-white/5">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-white/[0.03]">
                    <th className="text-left px-3 py-2 text-muted-foreground font-semibold">Label</th>
                    <th className="text-left px-3 py-2 text-muted-foreground font-semibold">Selector</th>
                    <th className="text-center px-3 py-2 text-muted-foreground font-semibold">Type</th>
                    <th className="text-center px-3 py-2 text-muted-foreground font-semibold">Priority</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {criticalRegions.map((region, idx) => (
                    <tr key={idx} className="hover:bg-white/[0.02]">
                      <td className="px-3 py-2 text-white/80 font-medium">{region.label}</td>
                      <td className="px-3 py-2 font-mono text-muted-foreground max-w-[200px] truncate">{region.selector}</td>
                      <td className="px-3 py-2 text-center">
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-muted-foreground border border-white/10 uppercase">
                          {region.type}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-center">
                        <span className={cn(
                          "text-[10px] font-semibold px-2 py-0.5 rounded-full border",
                          region.priority === "critical" ? "bg-rose-500/15 text-rose-300 border-rose-500/30" :
                          region.priority === "high" ? "bg-orange-500/15 text-orange-300 border-orange-500/30" :
                          region.priority === "medium" ? "bg-amber-500/15 text-amber-300 border-amber-500/30" :
                          "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                        )}>
                          {region.priority}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ── Responsive Breakpoints ── */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Layout className="size-4 text-emerald-400" />
            <span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Responsive Breakpoints</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {Object.entries(responsiveBreakpoints).map(([key, bp]) => (
              <div key={key} className="rounded-lg bg-white/[0.02] border border-white/5 p-2.5 text-center">
                <span className="text-xs font-semibold text-white/80 block">{bp.label}</span>
                <span className="text-[10px] font-mono text-muted-foreground">{bp.width}×{bp.height}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Recommendations ── */}
        {recommendations.length > 0 && (
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 space-y-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="size-4 text-amber-400" />
              <span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Recommendations</span>
            </div>
            <ul className="space-y-1.5">
              {recommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                  <CheckCircle2 className="size-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </EnterpriseSection>
  );
}

export default VisualRegressionPanel;
