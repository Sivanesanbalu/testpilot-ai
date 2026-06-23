"use client";

import { useMemo } from "react";
import {
  Gauge,
  Zap,
  Clock,
  FileText,
  Image,
  BarChart3,
  Lightbulb,
  AlertTriangle,
  Download,
  Monitor,
  Globe,
} from "lucide-react";
import { PerformanceMetrics, OptimizationOpportunity, HeavyAsset, LargeImage, SlowResource } from "../enterprise-types";
import { ScoreCard, EnterpriseSection, StatusBadge, MetricBar } from "../enterprise-shared";
import { cn } from "@/lib/utils";

function impactColor(impact: "high" | "medium" | "low"): string {
  switch (impact) {
    case "high": return "bg-rose-500/15 text-rose-300 border-rose-500/30";
    case "medium": return "bg-amber-500/15 text-amber-300 border-amber-500/30";
    case "low": return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
  }
}

interface PerformanceMetricsPanelProps {
  data: PerformanceMetrics;
  expanded: boolean;
  onToggle: () => void;
}

export function PerformanceMetricsPanel({ data, expanded, onToggle }: PerformanceMetricsPanelProps) {
  const { score, fcp, fcpRating, lcp, lcpRating, tbt, tbtRating, cls, clsRating, ttfb, speedIndex, pageLoadTime, totalRequests } = data;

  return (
    <EnterpriseSection
      icon={<Gauge className="size-4" />}
      title="Performance Analyzer"
      subtitle={`Score: ${score}/100 · ${data.opportunities.length} opportunities`}
      color="orange"
      expanded={expanded}
      onToggle={onToggle}
      badge={`${score}/100`}
    >
      <div className="space-y-6">
        {/* ── Overall Score + Quick Stats ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-1">
            <ScoreCard label="Performance Score" value={score} icon={<Gauge className="size-4" />} size="lg" subtitle="Based on Lighthouse metrics" />
          </div>
          <div className="md:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <QuickStat label="Page Load" value={pageLoadTime} icon={<Clock className="size-3.5" />} />
            <QuickStat label="Total Requests" value={totalRequests} icon={<Download className="size-3.5" />} />
            <QuickStat label="Speed Index" value={speedIndex} icon={<Zap className="size-3.5" />} />
            <QuickStat label="TTFB" value={ttfb} icon={<Globe className="size-3.5" />} />
          </div>
        </div>

        {/* ── Core Web Vitals ── */}
        <div>
          <h4 className="text-xs font-semibold text-white/80 mb-3 flex items-center gap-2"><Zap className="size-3.5 text-amber-400" />Core Web Vitals</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <VitalCard label="FCP" value={fcp} rating={fcpRating} threshold="≤ 1.8s" />
            <VitalCard label="LCP" value={lcp} rating={lcpRating} threshold="≤ 2.5s" />
            <VitalCard label="TBT" value={tbt} rating={tbtRating} threshold="≤ 200ms" />
            <VitalCard label="CLS" value={cls} rating={clsRating} threshold="≤ 0.1" />
            <VitalCard label="TTFB" value={ttfb} rating={ttfb ? (data.ttfbValue <= 600 ? "good" : data.ttfbValue <= 1000 ? "needs-improvement" : "poor") : "needs-improvement"} threshold="≤ 600ms" />
          </div>
        </div>

        {/* ── Resource Sizes ── */}
        <div>
          <h4 className="text-xs font-semibold text-white/80 mb-3 flex items-center gap-2"><FileText className="size-3.5 text-blue-400" />Resource Sizes</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <MetricBar label={`JavaScript (${data.totalJsSize.formatted})`} value={data.totalJsSize.raw} maxValue={5000000} />
            <MetricBar label={`CSS (${data.totalCssSize.formatted})`} value={data.totalCssSize.raw} maxValue={1000000} />
            <MetricBar label={`Images (${data.totalImageSize.formatted})`} value={data.totalImageSize.raw} maxValue={10000000} />
            <MetricBar label={`Fonts (${data.totalFontSize.formatted})`} value={data.totalFontSize.raw} maxValue={1000000} />
          </div>
        </div>

        {/* ── Resource Breakdown ── */}
        <div>
          <h4 className="text-xs font-semibold text-white/80 mb-3 flex items-center gap-2"><BarChart3 className="size-3.5 text-cyan-400" />Resource Breakdown</h4>
          <div className="space-y-2">{data.resourceBreakdown.map((item, idx) => (<ResourceBreakdownRow key={idx} item={item} />))}</div>
        </div>

        {/* ── Heavy Assets ── */}
        {data.heavyAssets.length > 0 && (
          <div className="rounded-xl bg-white/[0.03] border border-white/5 overflow-hidden">
            <div className="px-4 py-3 border-b border-white/5 flex items-center gap-2">
              <AlertTriangle className="size-3.5 text-rose-300" /><span className="text-xs font-semibold text-white/80">Heavy Assets</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30 ml-auto">{data.heavyAssets.length}</span>
            </div>
            <div className="divide-y divide-white/5">
              {data.heavyAssets.map((asset, idx) => (
                <div key={idx} className="px-4 py-3 flex items-center gap-3">
                  <span className={cn("size-2 rounded-full shrink-0", asset.category === 'script' ? 'bg-violet-400' : asset.category === 'stylesheet' ? 'bg-blue-400' : asset.category === 'image' ? 'bg-emerald-400' : 'bg-cyan-400')} />
                  <div className="flex-1 min-w-0">
                    <span className="text-xs font-mono text-white/80 block truncate">{asset.type} <span className="text-muted-foreground">({asset.size.formatted})</span></span>
                    <span className="text-[10px] text-muted-foreground">{asset.url}</span>
                  </div>
                  <StatusBadge status={asset.category === 'image' || asset.category === 'script' ? "warning" : "partial"} label={asset.category} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Large Images ── */}
        {data.largeImages.length > 0 && (
          <div className="rounded-xl bg-white/[0.03] border border-white/5 overflow-hidden">
            <div className="px-4 py-3 border-b border-white/5 flex items-center gap-2">
              <Image className="size-3.5 text-amber-300" /><span className="text-xs font-semibold text-white/80">Large Images Detected</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 ml-auto">{data.largeImages.length}</span>
            </div>
            <div className="divide-y divide-white/5">
              {data.largeImages.slice(0, 5).map((img, idx) => (
                <div key={idx} className="px-4 py-3">
                  <div className="flex items-start gap-3">
                    <Image className="size-4 text-amber-400 shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-mono text-white/80 block truncate">{img.url}</span>
                      <div className="flex items-center gap-2 mt-1 text-[10px] text-muted-foreground">
                        <span>{img.width}×{img.height}px</span>
                        <span>·</span>
                        <span>{img.size.formatted}</span>
                      </div>
                      <p className="text-[10px] text-emerald-300 mt-0.5">{img.recommendation}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Slow Resources ── */}
        {data.slowResources.length > 0 && (
          <div className="rounded-xl bg-white/[0.03] border border-white/5 overflow-hidden">
            <div className="px-4 py-3 border-b border-white/5 flex items-center gap-2">
              <Clock className="size-3.5 text-rose-300" /><span className="text-xs font-semibold text-white/80">Slow Resources</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30 ml-auto">{data.slowResources.length}</span>
            </div>
            <div className="divide-y divide-white/5">
              {data.slowResources.map((res, idx) => (
                <div key={idx} className="px-4 py-3 flex items-center gap-3">
                  <span className={cn("size-2 rounded-full shrink-0", res.impact === 'high' ? 'bg-rose-400' : res.impact === 'medium' ? 'bg-amber-400' : 'bg-emerald-400')} />
                  <div className="flex-1 min-w-0">
                    <span className="text-xs text-white/80 block"><span className="font-mono">{res.type}</span> — {res.duration}</span>
                    <span className="text-[10px] text-muted-foreground font-mono">{res.url}</span>
                  </div>
                  <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border", impactColor(res.impact as "high" | "medium" | "low"))}>{res.impact}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Optimization Suggestions ── */}
        {data.optimizationSuggestions.length > 0 && (
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4">
            <div className="flex items-center gap-2 mb-3"><Lightbulb className="size-4 text-yellow-400" /><span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Optimization Suggestions</span><span className="text-[10px] px-2 py-0.5 rounded-full bg-yellow-500/15 text-yellow-300 border border-yellow-500/30 ml-auto">{data.optimizationSuggestions.length}</span></div>
            <ul className="space-y-2">{data.optimizationSuggestions.map((sug, idx) => (<li key={idx} className="flex items-start gap-2 text-xs text-white/70"><Zap className="size-3.5 text-yellow-400 shrink-0 mt-0.5" /><span>{sug}</span></li>))}</ul>
          </div>
        )}

        {/* ── Diagnostics ── */}
        {data.diagnostics.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold text-white/80 mb-3 flex items-center gap-2"><AlertTriangle className="size-3.5 text-rose-400" />Diagnostics</h4>
            <ul className="space-y-1.5">{data.diagnostics.map((diag, idx) => (<li key={idx} className="text-xs text-muted-foreground flex items-start gap-2 rounded-lg bg-white/[0.02] border border-white/5 px-3 py-2"><span className="size-1.5 rounded-full bg-rose-400/60 mt-1 shrink-0" />{diag}</li>))}</ul>
          </div>
        )}
      </div>
    </EnterpriseSection>
  );
}

export default PerformanceMetricsPanel;

// ── Sub-components ──

function QuickStat({ label, value, icon }: { label: string; value: string | number; icon: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3 flex flex-col items-center justify-center gap-1">
      <span className="text-muted-foreground">{icon}</span>
      <span className="text-lg font-bold font-mono text-white">{value}</span>
      <span className="text-[10px] text-muted-foreground">{label}</span>
    </div>
  );
}

function VitalCard({ label, value, rating, threshold }: { label: string; value: string; rating: "good" | "needs-improvement" | "poor"; threshold: string }) {
  return (
    <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3.5 flex flex-col gap-2">
      <div className="flex items-center justify-between"><span className="text-xs font-semibold text-white/70">{label}</span><StatusBadge status={rating} /></div>
      <span className="text-xl font-bold font-mono text-white">{value}</span>
      <span className="text-[10px] text-muted-foreground">Threshold: {threshold}</span>
    </div>
  );
}

function ResourceBreakdownRow({ item }: { item: { type: string; count: number; size: { formatted: string; raw: number }; percentage: number } }) {
  const pct = Math.min(item.percentage, 100);
  return (
    <div className="flex items-center gap-3 rounded-lg bg-white/[0.02] border border-white/5 px-3 py-2.5">
      <span className="text-xs font-medium text-white/70 w-16 shrink-0">{item.type}</span>
      <div className="flex-1 h-2 rounded-full bg-white/5 overflow-hidden"><div className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-500 transition-all duration-500" style={{ width: `${pct}%` }} /></div>
      <span className="text-[10px] font-mono text-muted-foreground w-16 text-right">{item.count}</span>
      <span className="text-[10px] font-mono text-white/50 w-16 text-right">{item.size.formatted}</span>
    </div>
  );
}
