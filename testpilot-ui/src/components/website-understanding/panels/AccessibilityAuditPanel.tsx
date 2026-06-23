"use client";

import { Accessibility, Eye, Image, AlignLeft, Keyboard, Contrast, AlertTriangle, CheckCircle2, XCircle, Map, Layers, Layout } from "lucide-react";
import { AccessibilityAudit, LandmarkElement } from "../enterprise-types";
import { ScoreCard, EnterpriseSection, StatusBadge, SeverityDot, MetricBar } from "../enterprise-shared";
import { cn } from "@/lib/utils";

interface AccessibilityAuditPanelProps {
  data: AccessibilityAudit;
  expanded: boolean;
  onToggle: () => void;
}

export function AccessibilityAuditPanel({ data, expanded, onToggle }: AccessibilityAuditPanelProps) {
  const {
    score,
    scoreBreakdown,
    missingAltText,
    totalImages,
    altTextCompliance,
    missingAriaLabels,
    missingFormLabels,
    contrastIssues,
    keyboardIssues,
    headingIssues,
    ariaLabelCompliance,
    formLabelCompliance,
    colorContrastCompliance,
    criticalViolations,
    seriousViolations,
    moderateViolations,
    minorViolations,
    wcagVersion,
    wcagLevel,
    recommendations,
    landmarkElements,
    focusOrderIssues,
    ariaAttributeIssues,
    violationSummary,
    passRate,
    totalElements,
  } = data;

  return (
    <EnterpriseSection
      icon={<Accessibility className="size-4" />}
      title="Accessibility Audit"
      subtitle={`WCAG ${wcagVersion} • Level ${wcagLevel} • ${passRate}% pass rate`}
      color="violet"
      expanded={expanded}
      onToggle={onToggle}
      badge={`${score}/100`}
    >
      <div className="space-y-6">
        {/* ── Overall Score + Stats ── */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <ScoreCard label="Accessibility Score" value={score} icon={<Accessibility className="size-4" />} size="md" />
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 flex flex-col items-center justify-center gap-2">
            <div className="size-8 rounded-lg bg-amber-500/15 text-amber-400 flex items-center justify-center"><Image className="size-4" /></div>
            <div className="text-center"><span className="text-2xl font-bold text-white font-mono">{missingAltText}</span><span className="text-xs text-muted-foreground block">Missing Alt</span></div>
            <span className="text-[10px] text-muted-foreground">of {totalImages} images</span>
          </div>
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 flex flex-col items-center justify-center gap-2">
            <div className="size-8 rounded-lg bg-rose-500/15 text-rose-400 flex items-center justify-center"><AlertTriangle className="size-4" /></div>
            <div className="text-center"><span className="text-2xl font-bold text-white font-mono">{criticalViolations + seriousViolations}</span><span className="text-xs text-muted-foreground block">High Severity</span></div>
            <div className="flex gap-2 text-[10px] text-muted-foreground"><span className="flex items-center gap-1"><SeverityDot severity="critical" />{criticalViolations}</span><span className="flex items-center gap-1"><SeverityDot severity="serious" />{seriousViolations}</span></div>
          </div>
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 flex flex-col items-center justify-center gap-2">
            <div className="size-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center"><CheckCircle2 className="size-4" /></div>
            <div className="text-center"><span className="text-2xl font-bold text-white font-mono">{moderateViolations + minorViolations}</span><span className="text-xs text-muted-foreground block">Lower Severity</span></div>
            <div className="flex gap-2 text-[10px] text-muted-foreground"><span className="flex items-center gap-1"><SeverityDot severity="moderate" />{moderateViolations}</span><span className="flex items-center gap-1"><SeverityDot severity="minor" />{minorViolations}</span></div>
          </div>
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 flex flex-col items-center justify-center gap-2">
            <div className="size-8 rounded-lg bg-violet-500/15 text-violet-400 flex items-center justify-center"><Layers className="size-4" /></div>
            <div className="text-center"><span className="text-2xl font-bold text-white font-mono">{totalElements}</span><span className="text-xs text-muted-foreground block">Total Elements</span></div>
            <span className="text-[10px] text-muted-foreground">{passRate}% pass rate</span>
          </div>
        </div>

        {/* ── Score Breakdown ── */}
        <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 space-y-3">
          <div className="flex items-center gap-2 mb-2"><Eye className="size-4 text-muted-foreground" /><span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Score Breakdown</span></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2"><MetricBar label="Alt Text" value={scoreBreakdown.altText} /><MetricBar label="ARIA Labels" value={scoreBreakdown.ariaLabels} /><MetricBar label="Form Labels" value={scoreBreakdown.formLabels} /></div>
            <div className="space-y-2"><MetricBar label="Color Contrast" value={scoreBreakdown.colorContrast} /><MetricBar label="Keyboard Nav" value={scoreBreakdown.keyboardNav} /><MetricBar label="Heading Structure" value={scoreBreakdown.headingStructure} /></div>
          </div>
        </div>

        {/* ── Violations Summary ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div className="rounded-lg bg-rose-500/10 border border-rose-500/20 px-3 py-2 text-center"><span className="text-lg font-bold text-rose-300 font-mono">{criticalViolations}</span><span className="text-[10px] text-muted-foreground block">Critical</span></div>
          <div className="rounded-lg bg-orange-500/10 border border-orange-500/20 px-3 py-2 text-center"><span className="text-lg font-bold text-orange-300 font-mono">{seriousViolations}</span><span className="text-[10px] text-muted-foreground block">Serious</span></div>
          <div className="rounded-lg bg-amber-500/10 border border-amber-500/20 px-3 py-2 text-center"><span className="text-lg font-bold text-amber-300 font-mono">{moderateViolations}</span><span className="text-[10px] text-muted-foreground block">Moderate</span></div>
          <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 text-center"><span className="text-lg font-bold text-emerald-300 font-mono">{minorViolations}</span><span className="text-[10px] text-muted-foreground block">Minor</span></div>
        </div>

        {/* ── Compliance Status Badges ── */}
        <div className="flex flex-wrap gap-2">
          <div className="flex items-center gap-2 rounded-lg bg-white/[0.03] border border-white/5 px-3 py-1.5"><span className="text-[10px] text-muted-foreground">Alt Text:</span><StatusBadge status={altTextCompliance as any} label={altTextCompliance} /></div>
          <div className="flex items-center gap-2 rounded-lg bg-white/[0.03] border border-white/5 px-3 py-1.5"><span className="text-[10px] text-muted-foreground">ARIA:</span><StatusBadge status={ariaLabelCompliance as any} label={ariaLabelCompliance} /></div>
          <div className="flex items-center gap-2 rounded-lg bg-white/[0.03] border border-white/5 px-3 py-1.5"><span className="text-[10px] text-muted-foreground">Form Labels:</span><StatusBadge status={formLabelCompliance as any} label={formLabelCompliance} /></div>
          <div className="flex items-center gap-2 rounded-lg bg-white/[0.03] border border-white/5 px-3 py-1.5"><span className="text-[10px] text-muted-foreground">Contrast:</span><StatusBadge status={colorContrastCompliance as any} label={colorContrastCompliance} /></div>
        </div>

        {/* ── Landmark Elements ── */}
        {landmarkElements && landmarkElements.length > 0 && (
          <div className="rounded-xl bg-white/[0.03] border border-white/5 overflow-hidden">
            <div className="px-4 py-3 border-b border-white/5 flex items-center gap-2">
              <Map className="size-3.5 text-violet-400" /><span className="text-xs font-semibold text-white/80">Landmark Elements</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-muted-foreground border border-white/10 ml-auto">{landmarkElements.length}</span>
            </div>
            <div className="divide-y divide-white/5">
              {landmarkElements.map((lm, idx) => (
                <div key={idx} className="flex items-center gap-3 px-4 py-2.5">
                  <SeverityDot severity={lm.valid ? "pass" : "fail"} />
                  <span className="text-xs font-mono text-white/80 w-20">{lm.tag}</span>
                  <span className="text-[10px] text-muted-foreground flex-1">{lm.role || "—"}</span>
                  <StatusBadge status={lm.valid ? "pass" : "fail"} label={lm.valid ? "Valid" : "Missing"} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Focus Order Issues ── */}
        {focusOrderIssues.length > 0 && (
          <div className="rounded-xl bg-amber-500/5 border border-amber-500/20 p-4">
            <div className="flex items-center gap-2 mb-2"><Keyboard className="size-4 text-amber-400" /><span className="text-xs font-semibold text-amber-300">Focus Order & Keyboard Issues ({focusOrderIssues.length})</span></div>
            <ul className="space-y-1.5">{[...focusOrderIssues, ...keyboardIssues].map((issue, idx) => (<li key={idx} className="flex items-start gap-2 text-xs text-muted-foreground"><XCircle className="size-3.5 text-amber-400 shrink-0 mt-0.5" /><span>{issue}</span></li>))}</ul>
          </div>
        )}

        {/* ── ARIA Attribute Issues ── */}
        {ariaAttributeIssues.length > 0 && (
          <div className="rounded-xl bg-rose-500/5 border border-rose-500/20 p-4">
            <div className="flex items-center gap-2 mb-2"><Layout className="size-4 text-rose-400" /><span className="text-xs font-semibold text-rose-300">ARIA Attribute Issues ({ariaAttributeIssues.length})</span></div>
            <ul className="space-y-1.5">{ariaAttributeIssues.map((issue, idx) => (<li key={idx} className="flex items-start gap-2 text-xs text-muted-foreground"><XCircle className="size-3.5 text-rose-400 shrink-0 mt-0.5" /><span>{issue}</span></li>))}</ul>
          </div>
        )}

        {/* ── Missing ARIA Labels ── */}
        {missingAriaLabels.length > 0 && (
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 space-y-3">
            <div className="flex items-center gap-2"><AlignLeft className="size-4 text-violet-400" /><span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Missing ARIA Labels</span><span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/30">{missingAriaLabels.length}</span></div>
            <div className="space-y-2">{missingAriaLabels.slice(0, 10).map((issue, idx) => (<div key={idx} className="flex items-start gap-3 rounded-lg bg-white/[0.02] border border-white/5 p-3"><SeverityDot severity={issue.severity} /><div className="min-w-0 flex-1"><span className="text-xs font-mono text-white/80 block truncate">{issue.element}</span><span className="text-[11px] text-muted-foreground block mt-0.5">{issue.suggestion}</span></div><span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-muted-foreground border border-white/10 whitespace-nowrap shrink-0">{issue.wcagCriterion}</span></div>))}</div>
          </div>
        )}

        {/* ── Missing Form Labels ── */}
        {missingFormLabels.length > 0 && (
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 space-y-3">
            <div className="flex items-center gap-2"><Image className="size-4 text-violet-400" /><span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Missing Form Labels</span><span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/30">{missingFormLabels.length}</span></div>
            <div className="space-y-2">{missingFormLabels.slice(0, 10).map((issue, idx) => (<div key={idx} className="flex items-start gap-3 rounded-lg bg-white/[0.02] border border-white/5 p-3"><SeverityDot severity={issue.severity} /><div className="min-w-0 flex-1"><span className="text-xs font-mono text-white/80 block truncate">{issue.element}</span><span className="text-[11px] text-muted-foreground block mt-0.5">{issue.suggestion}</span></div><span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-muted-foreground border border-white/10 whitespace-nowrap shrink-0">{issue.wcagCriterion}</span></div>))}</div>
          </div>
        )}

        {/* ── Color Contrast Issues ── */}
        {contrastIssues.length > 0 && (
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 space-y-3">
            <div className="flex items-center gap-2"><Contrast className="size-4 text-violet-400" /><span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Color Contrast Issues</span><span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/30">{contrastIssues.length}</span></div>
            <div className="overflow-x-auto"><table className="w-full text-xs"><thead><tr className="border-b border-white/5"><th className="text-left py-2 px-2 text-muted-foreground font-semibold">Foreground</th><th className="text-left py-2 px-2 text-muted-foreground font-semibold">Background</th><th className="text-left py-2 px-2 text-muted-foreground font-semibold">Ratio</th><th className="text-left py-2 px-2 text-muted-foreground font-semibold">Status</th><th className="text-left py-2 px-2 text-muted-foreground font-semibold">Element</th></tr></thead><tbody>{contrastIssues.map((issue, idx) => (<tr key={idx} className="border-b border-white/5 last:border-0"><td className="py-2.5 px-2"><div className="flex items-center gap-2"><span className="size-3.5 rounded border border-white/10 shrink-0" style={{ backgroundColor: issue.foreground }} /><span className="font-mono text-white/70">{issue.foreground}</span></div></td><td className="py-2.5 px-2"><div className="flex items-center gap-2"><span className="size-3.5 rounded border border-white/10 shrink-0" style={{ backgroundColor: issue.background }} /><span className="font-mono text-white/70">{issue.background}</span></div></td><td className="py-2.5 px-2 font-mono text-white/70">{issue.ratio.toFixed(1)}:1 <span className="text-[10px] text-muted-foreground ml-1">(req {issue.requiredRatio.toFixed(1)}:1)</span></td><td className="py-2.5 px-2"><StatusBadge status={issue.passFail === "pass" ? "pass" : "fail"} label={issue.passFail === "pass" ? "PASS" : "FAIL"} /></td><td className="py-2.5 px-2 font-mono text-white/70 max-w-[160px] truncate">{issue.element}</td></tr>))}</tbody></table></div>
          </div>
        )}

        {/* ── Heading Issues ── */}
        {headingIssues.length > 0 && (
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4"><div className="flex items-center gap-2 mb-2"><AlignLeft className="size-4 text-violet-400" /><span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Heading Structure ({headingIssues.length})</span></div><ul className="space-y-1.5">{headingIssues.map((issue, idx) => (<li key={idx} className="flex items-start gap-2 text-xs text-muted-foreground"><XCircle className="size-3.5 text-rose-400 shrink-0 mt-0.5" /><span>{issue}</span></li>))}</ul></div>
        )}

        {/* ── Recommendations ── */}
        {recommendations.length > 0 && (
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 space-y-3">
            <div className="flex items-center gap-2"><CheckCircle2 className="size-4 text-emerald-400" /><span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Recommendations</span><span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">{recommendations.length}</span></div>
            <ul className="space-y-2">{recommendations.map((rec, idx) => (<li key={idx} className="flex items-start gap-2 text-xs text-muted-foreground"><span className="size-5 rounded-full bg-violet-500/15 text-violet-300 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">{idx + 1}</span><span className="leading-relaxed">{rec}</span></li>))}</ul>
          </div>
        )}
      </div>
    </EnterpriseSection>
  );
}

export default AccessibilityAuditPanel;
