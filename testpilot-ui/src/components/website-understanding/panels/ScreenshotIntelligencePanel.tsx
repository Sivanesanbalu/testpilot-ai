"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Monitor,
  Tablet,
  Smartphone,
  Image,
  ExternalLink,
  X,
  Maximize2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Eye,
  Clock,
  Columns3,
} from "lucide-react";
import type { ScreenshotIntelligence, DeviceScreenshot, ViewportComparison } from "../enterprise-types";
import { EnterpriseSection, ScoreCard, StatusBadge, MetricBar } from "../enterprise-shared";

// ─────────────────────────────────────────────────────────────────────────
// PROPS
// ─────────────────────────────────────────────────────────────────────────

interface ScreenshotIntelligencePanelProps {
  data: ScreenshotIntelligence;
  expanded: boolean;
  onToggle: () => void;
}

// ─────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────

export function ScreenshotIntelligencePanel({ data, expanded, onToggle }: ScreenshotIntelligencePanelProps) {
  const { desktop, tablet, mobile, viewportComparison } = data;

  const [selectedDevice, setSelectedDevice] = useState<"desktop" | "tablet" | "mobile" | null>(null);

  const selectedScreenshot = selectedDevice === "desktop" ? desktop : selectedDevice === "tablet" ? tablet : selectedDevice === "mobile" ? mobile : null;

  const deviceCount = [desktop, tablet, mobile].filter(Boolean).length;

  return (
    <EnterpriseSection
      icon={<Image className="size-4" />}
      title="Screenshot Intelligence"
      subtitle={`${deviceCount} device viewport${deviceCount !== 1 ? "s" : ""} captured`}
      color="emerald"
      expanded={expanded}
      onToggle={onToggle}
      badge={`${viewportComparison.responsiveScore}% responsive`}
    >
      <div className="space-y-6">

        {/* ── Viewport Comparison Scores ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <ScoreCard
            label="Desktop"
            value={viewportComparison.desktopScore}
            icon={<Monitor className="size-4" />}
            size="sm"
          />
          <ScoreCard
            label="Tablet"
            value={viewportComparison.tabletScore}
            icon={<Tablet className="size-4" />}
            size="sm"
          />
          <ScoreCard
            label="Mobile"
            value={viewportComparison.mobileScore}
            icon={<Smartphone className="size-4" />}
            size="sm"
          />
          <ScoreCard
            label="Responsive Score"
            value={viewportComparison.responsiveScore}
            icon={<Columns3 className="size-4" />}
            size="sm"
          />
        </div>

        {/* ── Responsive Score Bar ── */}
        <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-white/80">Overall Responsive Score</span>
            <StatusBadge
              status={viewportComparison.responsiveScore >= 80 ? "good" : viewportComparison.responsiveScore >= 50 ? "needs-improvement" : "poor"}
              label={`${viewportComparison.responsiveScore}%`}
            />
          </div>
          <div className="h-2.5 rounded-full bg-white/5 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-green-500 transition-all duration-700"
              style={{ width: `${Math.min(viewportComparison.responsiveScore, 100)}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] text-muted-foreground">
            <span>Desktop: {viewportComparison.desktopScore}%</span>
            <span>Tablet: {viewportComparison.tabletScore}%</span>
            <span>Mobile: {viewportComparison.mobileScore}%</span>
          </div>
        </div>

        {/* ── Device Screenshot Cards ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Desktop */}
          <DeviceCard
            device="desktop"
            label="Desktop (1440×900)"
            icon={<Monitor className="size-5" />}
            screenshot={desktop}
            isSelected={selectedDevice === "desktop"}
            onSelect={() => setSelectedDevice(selectedDevice === "desktop" ? null : "desktop")}
          />

          {/* Tablet */}
          <DeviceCard
            device="tablet"
            label="Tablet (768×1024)"
            icon={<Tablet className="size-5" />}
            screenshot={tablet}
            isSelected={selectedDevice === "tablet"}
            onSelect={() => setSelectedDevice(selectedDevice === "tablet" ? null : "tablet")}
          />

          {/* Mobile */}
          <DeviceCard
            device="mobile"
            label="Mobile (375×812)"
            icon={<Smartphone className="size-5" />}
            screenshot={mobile}
            isSelected={selectedDevice === "mobile"}
            onSelect={() => setSelectedDevice(selectedDevice === "mobile" ? null : "mobile")}
          />
        </div>

        {/* ── Responsive Issues ── */}
        {viewportComparison.issues.length > 0 && (
          <div className="rounded-xl bg-amber-500/5 border border-amber-500/15 p-4 space-y-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="size-4 text-amber-400" />
              <span className="text-xs font-semibold text-amber-300 uppercase tracking-wider">Responsive Issues</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                {viewportComparison.issues.length}
              </span>
            </div>
            <ul className="space-y-1.5">
              {viewportComparison.issues.map((issue, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-muted-foreground">
                  <AlertTriangle className="size-3.5 text-amber-400 shrink-0 mt-0.5" />
                  {issue}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* ── No issues → success state ── */}
        {viewportComparison.issues.length === 0 && deviceCount > 0 && (
          <div className="flex items-center gap-3 rounded-xl bg-emerald-500/5 border border-emerald-500/15 p-4">
            <CheckCircle2 className="size-5 text-emerald-400 shrink-0" />
            <div>
              <span className="text-xs font-semibold text-emerald-300 block">No responsive issues detected</span>
              <span className="text-[11px] text-muted-foreground">
                All viewport scores are above thresholds
              </span>
            </div>
          </div>
        )}

        {/* ── Full-screen preview modal ── */}
        {selectedScreenshot && selectedScreenshot.url && (
          <Modal
            device={selectedDevice!}
            screenshot={selectedScreenshot}
            onClose={() => setSelectedDevice(null)}
          />
        )}

      </div>
    </EnterpriseSection>
  );
}

export default ScreenshotIntelligencePanel;

// ─────────────────────────────────────────────────────────────────────────
// DEVICE CARD
// ─────────────────────────────────────────────────────────────────────────

function DeviceCard({
  device,
  label,
  icon,
  screenshot,
  isSelected,
  onSelect,
}: {
  device: string;
  label: string;
  icon: React.ReactNode;
  screenshot: DeviceScreenshot | null;
  isSelected: boolean;
  onSelect: () => void;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border transition-all cursor-pointer overflow-hidden",
        isSelected
          ? "bg-white/[0.03] border-violet-500/30 ring-1 ring-violet-500/20"
          : "bg-white/[0.02] border-white/5 hover:bg-white/[0.03]"
      )}
      onClick={onSelect}
    >
      {/* Header */}
      <div className="flex items-center gap-3 p-3">
        <span className={cn(
          "size-8 rounded-lg flex items-center justify-center shrink-0",
          screenshot ? "bg-violet-500/15 text-violet-300" : "bg-white/5 text-muted-foreground"
        )}>
          {icon}
        </span>
        <div className="flex-1 min-w-0">
          <span className="text-sm font-semibold text-white block truncate">{label}</span>
          {screenshot ? (
            <span className="text-[10px] text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="size-3" />
              Captured
            </span>
          ) : (
            <span className="text-[10px] text-muted-foreground flex items-center gap-1">
              <Eye className="size-3" />
              Not captured
            </span>
          )}
        </div>
        {screenshot && (
          <span className="text-xs font-mono text-white/50">{screenshot.visualCompleteness}%</span>
        )}
      </div>

      {/* Thumbnail area */}
      <div className={cn(
        "border-t border-white/5 p-2 flex items-center justify-center min-h-[100px] bg-black/20",
        device === "desktop" ? "" : device === "tablet" ? "px-8" : "px-12"
      )}>
        {screenshot?.url ? (
          <div className="relative group w-full">
            <img
              src={screenshot.url}
              alt={`${device} screenshot`}
              className="w-full rounded-lg object-cover object-top max-h-[180px]"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors rounded-lg flex items-center justify-center">
              <Maximize2 className="size-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>
        ) : (
          <div className="text-center py-6">
            <Image className="size-8 text-muted-foreground/30 mx-auto mb-1" />
            <span className="text-[10px] text-muted-foreground block">No screenshot available</span>
          </div>
        )}
      </div>

      {/* Footer metadata */}
      {screenshot && (
        <div className="border-t border-white/5 px-3 py-2 flex items-center gap-2 text-[10px] text-muted-foreground">
          <Clock className="size-3" />
          <span>{new Date(screenshot.capturedAt).toLocaleString()}</span>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// FULL-SCREEN MODAL
// ─────────────────────────────────────────────────────────────────────────

function Modal({
  device,
  screenshot,
  onClose,
}: {
  device: string;
  screenshot: DeviceScreenshot;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="max-w-6xl w-full max-h-[95vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="bg-zinc-900/90 backdrop-blur-md rounded-xl p-4 border border-white/10 flex flex-col h-full">
          {/* Header */}
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className={cn(
                "size-8 rounded-lg flex items-center justify-center",
                device === "desktop" ? "bg-violet-500/15 text-violet-300" :
                device === "tablet" ? "bg-blue-500/15 text-blue-300" :
                "bg-emerald-500/15 text-emerald-300"
              )}>
                {device === "desktop" ? <Monitor className="size-4" /> :
                 device === "tablet" ? <Tablet className="size-4" /> :
                 <Smartphone className="size-4" />}
              </span>
              <div>
                <h4 className="text-sm font-semibold text-white capitalize">{device} Viewport</h4>
                <span className="text-[10px] text-muted-foreground">
                  {screenshot.width}×{screenshot.height} · {screenshot.visualCompleteness}% visual completeness
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-full p-2 transition"
            >
              <X className="size-4" />
            </button>
          </div>

          {/* Image */}
          <div className="flex-1 overflow-auto rounded-lg border border-black/50 bg-black shadow-inner">
            <img
              src={screenshot.url}
              alt={`${device} screenshot`}
              className="w-full h-auto min-h-0 object-contain"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
