"use client";

import { cn } from "@/lib/utils";
import {
  Link,
  Link2Off,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Search,
  ArrowRight,
} from "lucide-react";
import type { BrokenLinkAnalysis, BrokenLinkDetail, RedirectLinkDetail } from "../enterprise-types";
import {
  ScoreCard,
  EnterpriseSection,
  StatusBadge,
  SeverityDot,
  MetricBar,
} from "../enterprise-shared";

// ─────────────────────────────────────────────────────────────────────────
// BROKEN LINKS PANEL
// ─────────────────────────────────────────────────────────────────────────

interface BrokenLinksPanelProps {
  data: BrokenLinkAnalysis;
  expanded: boolean;
  onToggle: () => void;
}

export function BrokenLinksPanel({ data, expanded, onToggle }: BrokenLinksPanelProps) {
  const {
    totalLinks,
    validLinks,
    brokenLinks,
    redirectLinks,
    timeoutLinks,
    skippedLinks,
    brokenPercentage,
    redirectPercentage,
    healthScore,
    brokenLinkDetails,
    redirectLinkDetails,
    linkTypeBreakdown,
    recommendations,
  } = data;

  const hasBroken = brokenLinks > 0;
  const hasRedirects = redirectLinks > 0;

  const brokenSeverityColor =
    brokenPercentage === 0
      ? "from-emerald-500 to-green-500"
      : brokenPercentage <= 5
        ? "from-yellow-500 to-amber-500"
        : brokenPercentage <= 15
          ? "from-orange-500 to-red-500"
          : "from-rose-500 to-pink-600";

  const brokenSeverityText =
    brokenPercentage === 0
      ? "text-emerald-400"
      : brokenPercentage <= 5
        ? "text-yellow-400"
        : brokenPercentage <= 15
          ? "text-orange-400"
          : "text-rose-400";

  return (
    <EnterpriseSection
      icon={<Link2Off className="size-4" />}
      title="Broken Links"
      subtitle={`${brokenLinks} broken · ${redirectLinks} redirects · ${healthScore}% health`}
      color="rose"
      expanded={expanded}
      onToggle={onToggle}
      badge={`${totalLinks} total`}
    >
      <div className="space-y-6">
        {/* ── Health Score Gauge ── */}
        <ScoreCard
          label="Link Health"
          value={healthScore}
          icon={<Link className="size-4" />}
          subtitle={`${validLinks} valid of ${totalLinks} links`}
        />

        {/* ── Stats Row ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          <StatBox label="Total" value={totalLinks} color="text-white/90" />
          <StatBox label="Valid" value={validLinks} color="text-emerald-400" />
          <StatBox label="Broken" value={brokenLinks} color="text-rose-400" />
          <StatBox label="Redirects" value={redirectLinks} color="text-amber-400" />
          <StatBox label="Timeouts" value={timeoutLinks} color="text-orange-400" />
          <StatBox label="Skipped" value={skippedLinks} color="text-muted-foreground" />
        </div>

        {/* ── Broken Link Percentage Bar ── */}
        <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-white/90">Broken Link Rate</span>
            <span className={cn("text-xs font-mono font-bold", brokenSeverityText)}>
              {brokenPercentage.toFixed(1)}%
            </span>
          </div>
          <div className="h-2 rounded-full bg-white/5 overflow-hidden">
            <div
              className={cn("h-full rounded-full transition-all duration-700", brokenSeverityColor)}
              style={{ width: `${Math.min(brokenPercentage, 100)}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] text-muted-foreground">
            <span>0%</span>
            <span>5% threshold</span>
            <span>100%</span>
          </div>
        </div>

        {/* ── Broken Links Section ── */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Link2Off className="size-4 text-rose-400" />
            <span className="text-sm font-semibold text-white">Broken Links</span>
            {hasBroken && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30">
                {brokenLinks} found
              </span>
            )}
          </div>

          {hasBroken ? (
            <div className="overflow-x-auto rounded-xl border border-white/5">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-white/[0.03] border-b border-white/5">
                    <th className="text-left px-3 py-2 text-muted-foreground font-semibold">URL</th>
                    <th className="text-left px-3 py-2 text-muted-foreground font-semibold">Source</th>
                    <th className="text-center px-3 py-2 text-muted-foreground font-semibold">Status</th>
                    <th className="text-left px-3 py-2 text-muted-foreground font-semibold">Link Text</th>
                    <th className="text-center px-3 py-2 text-muted-foreground font-semibold">Element</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {brokenLinkDetails.map((item, i) => (
                    <BrokenLinkRow key={i} item={item} />
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-xl bg-emerald-500/5 border border-emerald-500/15 p-4">
              <CheckCircle2 className="size-5 text-emerald-400 shrink-0" />
              <div>
                <span className="text-xs font-semibold text-emerald-300 block">No broken links found</span>
                <span className="text-[11px] text-muted-foreground">All {totalLinks} links are valid and reachable.</span>
              </div>
            </div>
          )}
        </div>

        {/* ── Redirect Links Section ── */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <RefreshCw className="size-4 text-amber-400" />
            <span className="text-sm font-semibold text-white">Redirect Links</span>
            {hasRedirects && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                {redirectLinks} found
              </span>
            )}
          </div>

          {hasRedirects ? (
            <div className="overflow-x-auto rounded-xl border border-white/5">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-white/[0.03] border-b border-white/5">
                    <th className="text-left px-3 py-2 text-muted-foreground font-semibold">URL</th>
                    <th className="text-left px-3 py-2 text-muted-foreground font-semibold">Redirects To</th>
                    <th className="text-center px-3 py-2 text-muted-foreground font-semibold">Status</th>
                    <th className="text-center px-3 py-2 text-muted-foreground font-semibold">Chain</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {redirectLinkDetails.map((item, i) => (
                    <RedirectLinkRow key={i} item={item} />
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-xl bg-emerald-500/5 border border-emerald-500/15 p-4">
              <CheckCircle2 className="size-5 text-emerald-400 shrink-0" />
              <span className="text-xs text-emerald-300 font-semibold">No redirects detected</span>
            </div>
          )}
        </div>

        {/* ── Link Type Breakdown ── */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Search className="size-4 text-indigo-400" />
            <span className="text-sm font-semibold text-white">Link Type Breakdown</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            <LinkTypeCard label="Internal" value={linkTypeBreakdown.internal} color="text-blue-400" bg="bg-blue-500/10 border-blue-500/20" />
            <LinkTypeCard label="External" value={linkTypeBreakdown.external} color="text-cyan-400" bg="bg-cyan-500/10 border-cyan-500/20" />
            <LinkTypeCard label="Anchor" value={linkTypeBreakdown.anchor} color="text-violet-400" bg="bg-violet-500/10 border-violet-500/20" />
            <LinkTypeCard label="Mailto" value={linkTypeBreakdown.mailto} color="text-amber-400" bg="bg-amber-500/10 border-amber-500/20" />
            <LinkTypeCard label="Tel" value={linkTypeBreakdown.tel} color="text-emerald-400" bg="bg-emerald-500/10 border-emerald-500/20" />
            <LinkTypeCard label="JavaScript" value={linkTypeBreakdown.javascript} color="text-rose-400" bg="bg-rose-500/10 border-rose-500/20" />
          </div>
        </div>

        {/* ── Recommendations ── */}
        {recommendations.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="size-4 text-amber-400" />
              <span className="text-sm font-semibold text-white">Recommendations</span>
            </div>
            <div className="space-y-1.5">
              {recommendations.map((rec, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2.5 rounded-xl bg-white/[0.03] border border-white/5 p-3"
                >
                  <span className="size-5 rounded-full bg-amber-500/15 text-amber-300 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span className="text-xs text-white/80 leading-relaxed">{rec}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </EnterpriseSection>
  );
}

export default BrokenLinksPanel;

// ─────────────────────────────────────────────────────────────────────────
// INTERNAL SUB-COMPONENTS
// ─────────────────────────────────────────────────────────────────────────

function StatBox({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3 flex flex-col items-center gap-1">
      <span className={cn("text-lg font-bold font-mono", color)}>{value}</span>
      <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">{label}</span>
    </div>
  );
}

function LinkTypeCard({ label, value, color, bg }: { label: string; value: number; color: string; bg: string }) {
  return (
    <div className={cn("rounded-xl border p-3 flex flex-col items-center gap-1", bg)}>
      <span className={cn("text-lg font-bold font-mono", color)}>{value}</span>
      <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">{label}</span>
    </div>
  );
}

function BrokenLinkRow({ item }: { item: BrokenLinkDetail }) {
  const statusColor =
    item.statusCode >= 500
      ? "text-rose-400 bg-rose-500/10"
      : item.statusCode >= 400
        ? "text-orange-400 bg-orange-500/10"
        : "text-muted-foreground bg-white/5";

  return (
    <tr className="hover:bg-white/[0.02] transition-colors">
      <td className="px-3 py-2.5">
        <div className="flex items-center gap-1.5 max-w-[220px]">
          <ExternalLink className="size-3 text-muted-foreground shrink-0" />
          <span className="text-white/70 truncate" title={item.url}>{item.url}</span>
        </div>
      </td>
      <td className="px-3 py-2.5 text-muted-foreground truncate max-w-[150px]" title={item.sourcePage}>
        {item.sourcePage}
      </td>
      <td className="px-3 py-2.5 text-center">
        <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold", statusColor)}>
          {item.statusCode}
        </span>
      </td>
      <td className="px-3 py-2.5 text-muted-foreground truncate max-w-[180px]" title={item.linkText}>
        {item.linkText || "—"}
      </td>
      <td className="px-3 py-2.5 text-center">
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-muted-foreground border border-white/10 uppercase">
          {item.elementType}
        </span>
      </td>
    </tr>
  );
}

function RedirectLinkRow({ item }: { item: RedirectLinkDetail }) {
  return (
    <tr className="hover:bg-white/[0.02] transition-colors">
      <td className="px-3 py-2.5">
        <div className="flex items-center gap-1.5 max-w-[200px]">
          <ExternalLink className="size-3 text-muted-foreground shrink-0" />
          <span className="text-white/70 truncate" title={item.url}>{item.url}</span>
        </div>
      </td>
      <td className="px-3 py-2.5">
        <div className="flex items-center gap-1.5 max-w-[200px]">
          <ArrowRight className="size-3 text-amber-400 shrink-0" />
          <span className="text-white/70 truncate" title={item.redirectUrl}>{item.redirectUrl}</span>
        </div>
      </td>
      <td className="px-3 py-2.5 text-center">
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/10 text-amber-400">
          {item.statusCode}
        </span>
      </td>
      <td className="px-3 py-2.5 text-center">
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-muted-foreground border border-white/10">
          {item.redirectChain.length} hops
        </span>
      </td>
    </tr>
  );
}