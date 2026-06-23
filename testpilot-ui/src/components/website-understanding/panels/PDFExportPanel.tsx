"use client";

import { useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import {
  FileText,
  Download,
  Check,
  FileSpreadsheet,
  FileJson,
  Settings,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Printer,
  BookOpen,
  Shield,
  Search,
  Accessibility,
  Zap,
} from "lucide-react";
import type { PDFExportConfig, PDFSection, PDFBranding, EnterpriseAnalysis } from "../enterprise-types";
import { EnterpriseSection, StatusBadge } from "../enterprise-shared";

interface PDFExportPanelProps {
  data: PDFExportConfig;
  enterpriseData: EnterpriseAnalysis;
  expanded: boolean;
  onToggle: () => void;
}

const sectionIcons: Record<string, React.ElementType> = {
  "executive-summary": BookOpen,
  "seo-analysis": Search,
  "security-analysis": Shield,
  "accessibility-analysis": Accessibility,
  "performance-analysis": Zap,
  recommendations: FileText,
};

const errorMessage = (err: unknown, fallback: string) =>
  err instanceof Error ? err.message : fallback;

export function PDFExportPanel({ data, enterpriseData, expanded, onToggle }: PDFExportPanelProps) {
  const [config, setConfig] = useState<PDFExportConfig>(() => ({
    ...data,
    sections: data.sections.map((s) => ({ ...s })),
    branding: { ...data.branding },
  }));
  const [exportState, setExportState] = useState<"idle" | "exporting" | "success" | "error">("idle");
  const [exportMessage, setExportMessage] = useState("");

  const toggleSection = (sectionId: string) => {
    setConfig((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === sectionId ? { ...s, enabled: !s.enabled } : s
      ),
    }));
  };

  const reorderSection = (sectionId: string, direction: "up" | "down") => {
    setConfig((prev) => {
      const idx = prev.sections.findIndex((s) => s.id === sectionId);
      if (idx === -1) return prev;
      const newSections = [...prev.sections];
      const swapIdx = direction === "up" ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= newSections.length) return prev;
      [newSections[idx], newSections[swapIdx]] = [newSections[swapIdx], newSections[idx]];
      newSections.forEach((s, i) => (s.order = i));
      return { ...prev, sections: newSections };
    });
  };

  const totalSectionsEnabled = config.sections.filter((s) => s.enabled).length;

  // ── PDF Export ──
  const handleExport = useCallback(async () => {
    setExportState("exporting");
    setExportMessage("Generating PDF report...");

    try {
      const payload = {
        url: enterpriseData.url,
        sections: config.sections.filter((s) => s.enabled).map((s) => s.id),
        branding: config.branding,
        includeCharts: config.includeCharts,
        includeRawData: config.includeRawData,
        pageSize: config.pageSize,
        orientation: config.orientation,
        scores: enterpriseData.health.scores,
        overallHealth: enterpriseData.health.overallHealth,
        accessibility: enterpriseData.accessibility,
        security: enterpriseData.security,
        performance: enterpriseData.performance,
        recommendations: enterpriseData.recommendations,
        seoScore: enterpriseData.health.scores.seo,
      };

      const apiUrl = `http://127.0.0.1:8000/export-pdf-report`;
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error(`Export failed: ${response.statusText}`);

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = config.fileName.endsWith(".pdf") ? config.fileName : `${config.fileName}.pdf`;
      a.click();
      URL.revokeObjectURL(url);

      setExportState("success");
      setExportMessage("PDF report downloaded successfully!");
      setTimeout(() => { setExportState("idle"); setExportMessage(""); }, 3000);
    } catch (err: unknown) {
      setExportState("error");
      setExportMessage(errorMessage(err, "Backend PDF export unavailable. Try JSON export instead."));
      setTimeout(() => { setExportState("idle"); setExportMessage(""); }, 5000);
    }
  }, [config, enterpriseData]);

  // ── JSON Export ──
  const handleJSONExport = useCallback(() => {
    setExportState("exporting");
    setExportMessage("Generating JSON report...");

    try {
      const report = {
        meta: {
          title: config.fileName,
          generatedAt: new Date().toISOString(),
          url: enterpriseData.url,
          sections: config.sections.filter((s) => s.enabled).map((s) => s.title),
        },
        summary: {
          overallHealth: enterpriseData.health.overallHealth,
          securityScore: enterpriseData.security.score,
          performanceScore: enterpriseData.performance.score,
          accessibilityScore: enterpriseData.accessibility.score,
          seoScore: enterpriseData.health.scores.seo,
          riskScore: enterpriseData.businessRisk.overallRiskScore,
          riskLevel: enterpriseData.businessRisk.overallRiskLevel,
          pagesCrawled: enterpriseData.enterpriseScorecard.pagesCrawled,
          testCases: enterpriseData.advancedTestCases.summary.total,
        },
        scores: {
          overall: enterpriseData.health.overallHealth,
          seo: enterpriseData.health.scores.seo,
          security: enterpriseData.health.scores.security,
          accessibility: enterpriseData.health.scores.accessibility,
          performance: enterpriseData.health.scores.performance,
          usability: enterpriseData.health.scores.usability,
          bestPractices: enterpriseData.health.scores.bestPractices,
        },
        security: {
          score: enterpriseData.security.score,
          riskLevel: enterpriseData.security.riskLevel,
          issues: enterpriseData.security.detectedIssues.map(i => ({ title: i.title, severity: i.severity })),
          https: enterpriseData.security.httpsDetected,
          hsts: enterpriseData.security.hstsEnabled,
          csp: enterpriseData.security.cspEnabled,
          recommendations: enterpriseData.security.securityRecommendations,
        },
        performance: {
          score: enterpriseData.performance.score,
          fcp: enterpriseData.performance.fcp,
          lcp: enterpriseData.performance.lcp,
          tbt: enterpriseData.performance.tbt,
          cls: enterpriseData.performance.cls,
          ttfb: enterpriseData.performance.ttfb,
          opportunities: enterpriseData.performance.opportunities.map(o => ({ title: o.title, impact: o.impact, savings: o.potentialSavings })),
          suggestions: enterpriseData.performance.optimizationSuggestions,
        },
        accessibility: {
          score: enterpriseData.accessibility.score,
          missingAltText: enterpriseData.accessibility.missingAltText,
          missingAriaLabels: enterpriseData.accessibility.missingAriaLabels.length,
          missingFormLabels: enterpriseData.accessibility.missingFormLabels.length,
          violations: {
            critical: enterpriseData.accessibility.criticalViolations,
            serious: enterpriseData.accessibility.seriousViolations,
            moderate: enterpriseData.accessibility.moderateViolations,
            minor: enterpriseData.accessibility.minorViolations,
          },
        },
        businessRisk: {
          overallScore: enterpriseData.businessRisk.overallRiskScore,
          level: enterpriseData.businessRisk.overallRiskLevel,
          topRisks: enterpriseData.businessRisk.topRisks,
          revenueRisk: enterpriseData.businessRisk.revenueRisk.score,
          securityRisk: enterpriseData.businessRisk.securityRisk.score,
          seoRisk: enterpriseData.businessRisk.seoRisk.score,
          a11yRisk: enterpriseData.businessRisk.accessibilityRisk.score,
          perfRisk: enterpriseData.businessRisk.performanceRisk.score,
        },
        scorecard: {
          readiness: enterpriseData.enterpriseScorecard.readinessStatus,
          readinessScore: enterpriseData.enterpriseScorecard.readinessScore,
          websiteType: enterpriseData.enterpriseScorecard.websiteType,
          pagesCrawled: enterpriseData.enterpriseScorecard.pagesCrawled,
          criticalFlows: enterpriseData.enterpriseScorecard.criticalFlows,
          generatedTestCases: enterpriseData.enterpriseScorecard.generatedTestCases,
        },
        recommendations: {
          highPriority: enterpriseData.recommendations.highPriority.length,
          mediumPriority: enterpriseData.recommendations.mediumPriority.length,
          lowPriority: enterpriseData.recommendations.lowPriority.length,
          total: enterpriseData.recommendations.all.length,
        },
      };

      const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${config.fileName}.json`;
      a.click();
      URL.revokeObjectURL(url);

      setExportState("success");
      setExportMessage("JSON report downloaded successfully!");
      setTimeout(() => { setExportState("idle"); setExportMessage(""); }, 3000);
    } catch (err: unknown) {
      setExportState("error");
      setExportMessage(errorMessage(err, "JSON export failed."));
      setTimeout(() => { setExportState("idle"); setExportMessage(""); }, 3000);
    }
  }, [config, enterpriseData]);

  // ── Excel Export ──
  const handleExcelExport = useCallback(() => {
    setExportState("exporting");
    setExportMessage("Generating Excel report...");

    try {
      const escapeCell = (value: string | number | boolean | null | undefined) =>
        String(value ?? "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
      const sheet = (title: string, rows: Array<Array<string | number | boolean | null | undefined>>) =>
        `<h2>${escapeCell(title)}</h2><table border="1"><tbody>${rows
          .map((row) => `<tr>${row.map((cell) => `<td>${escapeCell(cell)}</td>`).join("")}</tr>`)
          .join("")}</tbody></table>`;

      const workbook = `<!doctype html><html><head><meta charset="utf-8" /></head><body>
        ${sheet("Enterprise Summary", [
          ["URL", enterpriseData.url],
          ["Generated At", new Date().toISOString()],
          ["Overall Health", enterpriseData.health.overallHealth],
          ["Security", enterpriseData.security.score],
          ["Performance", enterpriseData.performance.score],
          ["SEO", enterpriseData.health.scores.seo],
          ["Accessibility", enterpriseData.accessibility.score],
          ["Risk Score", enterpriseData.businessRisk.overallRiskScore],
          ["Readiness", enterpriseData.enterpriseScorecard.readinessStatus],
        ])}
        ${sheet("Security Audit", [
          ["Security Score", enterpriseData.security.score],
          ["Risk Level", enterpriseData.security.riskLevel],
          ["HTTPS", enterpriseData.security.httpsDetected],
          ["SSL Valid", enterpriseData.security.sslValid],
          ["CSP", enterpriseData.security.cspEnabled],
          ["HSTS", enterpriseData.security.hstsEnabled],
          ["X-Frame-Options", enterpriseData.security.xFrameOptionsDetected],
          ["X-Content-Type-Options", enterpriseData.security.xContentTypeOptionsDetected],
          ...enterpriseData.security.detectedIssues.map((i) => [i.severity, i.title, i.recommendation]),
        ])}
        ${sheet("Accessibility Audit", [
          ["Accessibility Score", enterpriseData.accessibility.score],
          ["Missing Alt Text", enterpriseData.accessibility.missingAltText],
          ["Missing Form Labels", enterpriseData.accessibility.missingFormLabels.length],
          ["Missing ARIA Labels", enterpriseData.accessibility.missingAriaLabels.length],
          ["Warnings", enterpriseData.accessibility.warningCount],
          ...enterpriseData.accessibility.recommendations.map((r) => ["Recommendation", r]),
        ])}
        ${sheet("Performance", [
          ["Performance Score", enterpriseData.performance.score],
          ["FCP", enterpriseData.performance.fcp],
          ["LCP", enterpriseData.performance.lcp],
          ["CLS", enterpriseData.performance.cls],
          ["TBT", enterpriseData.performance.tbt],
          ["TTFB", enterpriseData.performance.ttfb],
          ["Speed Index", enterpriseData.performance.speedIndex],
          ...enterpriseData.performance.optimizationSuggestions.map((s) => ["Suggestion", s]),
        ])}
        ${sheet("Business Risk", [
          ["Overall Risk", enterpriseData.businessRisk.overallRiskScore],
          ["Risk Level", enterpriseData.businessRisk.overallRiskLevel],
          ["Revenue Risk", enterpriseData.businessRisk.revenueRisk.score],
          ["Security Risk", enterpriseData.businessRisk.securityRisk.score],
          ["SEO Risk", enterpriseData.businessRisk.seoRisk.score],
          ["Accessibility Risk", enterpriseData.businessRisk.accessibilityRisk.score],
          ["Performance Risk", enterpriseData.businessRisk.performanceRisk.score],
          ...enterpriseData.businessRisk.mitigationRecommendations.map((m) => [m.priority, m.risk, m.action]),
        ])}
        ${sheet("Advanced Test Cases", [
          ["ID", "Title", "Priority", "Severity", "Category", "Expected Result"],
          ...enterpriseData.advancedTestCases.testCases.map((tc) => [tc.id, tc.title, tc.priority, tc.severity, tc.category, tc.expectedResult]),
        ])}
      </body></html>`;

      const blob = new Blob([workbook], { type: "application/vnd.ms-excel;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${config.fileName}.xls`;
      a.click();
      URL.revokeObjectURL(url);

      setExportState("success");
      setExportMessage("Excel report downloaded successfully!");
      setTimeout(() => { setExportState("idle"); setExportMessage(""); }, 3000);
    } catch (err: unknown) {
      setExportState("error");
      setExportMessage(errorMessage(err, "Excel export failed."));
      setTimeout(() => { setExportState("idle"); setExportMessage(""); }, 3000);
    }
  }, [config.fileName, enterpriseData]);

  return (
    <EnterpriseSection
      icon={<FileText className="size-4" />}
      title="Enterprise Exports"
      subtitle="Export PDF, Excel, or JSON reports"
      color="blue"
      expanded={expanded}
      onToggle={onToggle}
      badge={totalSectionsEnabled > 0 ? `${totalSectionsEnabled} sections` : undefined}
    >
      <div className="space-y-6">

        {/* ── File Name ── */}
        <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 space-y-3">
          <div className="flex items-center gap-2"><FileText className="size-4 text-blue-400" /><span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Export Configuration</span></div>
          <div className="flex items-center gap-3"><span className="text-xs text-muted-foreground">File:</span><code className="text-xs font-mono text-blue-300 bg-blue-500/10 px-2 py-1 rounded">{config.fileName}.*</code></div>
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-xs text-muted-foreground"><input type="checkbox" checked={config.includeCharts} onChange={() => setConfig((prev) => ({ ...prev, includeCharts: !prev.includeCharts }))} className="rounded bg-white/5 border-white/10" /> Include charts</label>
            <label className="flex items-center gap-2 text-xs text-muted-foreground"><input type="checkbox" checked={config.includeRawData} onChange={() => setConfig((prev) => ({ ...prev, includeRawData: !prev.includeRawData }))} className="rounded bg-white/5 border-white/10" /> Include raw data</label>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2"><span className="text-[10px] text-muted-foreground">Page size:</span>
              <select value={config.pageSize} onChange={(e) => setConfig((prev) => ({ ...prev, pageSize: e.target.value as "A4" | "Letter" }))} className="text-[10px] px-2 py-1 rounded bg-white/5 border border-white/10 text-white/80">
                <option value="A4">A4</option><option value="Letter">Letter</option>
              </select>
            </div>
            <div className="flex items-center gap-2"><span className="text-[10px] text-muted-foreground">Orientation:</span>
              <select value={config.orientation} onChange={(e) => setConfig((prev) => ({ ...prev, orientation: e.target.value as "portrait" | "landscape" }))} className="text-[10px] px-2 py-1 rounded bg-white/5 border border-white/10 text-white/80">
                <option value="portrait">Portrait</option><option value="landscape">Landscape</option>
              </select>
            </div>
          </div>
        </div>

        {/* ── Section Toggle ── */}
        <div className="space-y-3">
          <div className="flex items-center gap-2"><Settings className="size-4 text-violet-400" /><span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Report Sections</span><span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/30">{totalSectionsEnabled}/{config.sections.length}</span></div>
          <div className="space-y-1">
            {config.sections.sort((a, b) => a.order - b.order).map((section) => {
              const Icon = sectionIcons[section.id] || FileText;
              return (
                <div key={section.id} className={cn("flex items-center gap-3 p-2.5 rounded-xl border transition-all", section.enabled ? "bg-white/[0.03] border-white/10" : "bg-white/[0.01] border-white/5 opacity-50")}>
                  <div className="flex flex-col gap-0.5 shrink-0">
                    <button onClick={() => reorderSection(section.id, "up")} className="text-[8px] text-muted-foreground hover:text-white leading-none" title="Move up">▲</button>
                    <button onClick={() => reorderSection(section.id, "down")} className="text-[8px] text-muted-foreground hover:text-white leading-none" title="Move down">▼</button>
                  </div>
                  <span className="size-7 rounded-lg bg-blue-500/10 text-blue-300 flex items-center justify-center shrink-0"><Icon className="size-3.5" /></span>
                  <span className="flex-1 text-xs font-medium text-white/80">{section.title}</span>
                  <button onClick={() => toggleSection(section.id)} className={cn("flex items-center gap-1.5 text-[10px] px-2 py-1 rounded-lg border transition-all font-medium", section.enabled ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" : "bg-white/5 text-muted-foreground border-white/10")}>
                    {section.enabled ? <><Eye className="size-3" />On</> : <><EyeOff className="size-3" />Off</>}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Branding ── */}
        <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 space-y-3">
          <div className="flex items-center gap-2"><Printer className="size-4 text-amber-400" /><span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Branding</span></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><span className="text-[10px] text-muted-foreground block mb-1">Company Name</span><input type="text" value={config.branding.companyName} onChange={(e) => setConfig((prev) => ({ ...prev, branding: { ...prev.branding, companyName: e.target.value } }))} className="w-full text-xs px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white" /></div>
            <div><span className="text-[10px] text-muted-foreground block mb-1">Footer Text</span><input type="text" value={config.branding.footerText} onChange={(e) => setConfig((prev) => ({ ...prev, branding: { ...prev.branding, footerText: e.target.value } }))} className="w-full text-xs px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white" /></div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2"><span className="size-6 rounded border border-white/10" style={{ backgroundColor: config.branding.primaryColor }} /><div><span className="text-[10px] text-muted-foreground block">Primary</span><input type="color" value={config.branding.primaryColor} onChange={(e) => setConfig((prev) => ({ ...prev, branding: { ...prev.branding, primaryColor: e.target.value } }))} className="size-6 rounded cursor-pointer bg-transparent border-0" /></div></div>
              <div className="flex items-center gap-2"><span className="size-6 rounded border border-white/10" style={{ backgroundColor: config.branding.accentColor }} /><div><span className="text-[10px] text-muted-foreground block">Accent</span><input type="color" value={config.branding.accentColor} onChange={(e) => setConfig((prev) => ({ ...prev, branding: { ...prev.branding, accentColor: e.target.value } }))} className="size-6 rounded cursor-pointer bg-transparent border-0" /></div></div>
            </div>
            <label className="flex items-center gap-2 text-xs text-muted-foreground"><input type="checkbox" checked={config.branding.includeFooter} onChange={(e) => setConfig((prev) => ({ ...prev, branding: { ...prev.branding, includeFooter: e.target.checked } }))} className="rounded bg-white/5 border-white/10" /> Include footer</label>
          </div>
        </div>

        {/* ── Export Buttons ── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            onClick={handleExport}
            disabled={exportState === "exporting"}
            className={cn("px-6 py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all", exportState === "exporting" ? "bg-blue-500/50 text-white/50 cursor-not-allowed" : "bg-gradient-to-r from-blue-500 to-violet-600 text-white hover:brightness-110 active:scale-[0.98]")}
          >
            {exportState === "exporting" ? <><Loader2 className="size-4 animate-spin" />Generating...</> : <><FileText className="size-4" />Export PDF</>}
          </button>
          <button
            onClick={handleJSONExport}
            disabled={exportState === "exporting"}
            className="px-6 py-3 rounded-xl font-semibold text-sm bg-white/5 border border-white/10 text-white/80 hover:bg-white/10 transition-all flex items-center justify-center gap-2"
          >
            <FileJson className="size-4" />Export JSON
          </button>
          <button
            onClick={handleExcelExport}
            disabled={exportState === "exporting"}
            className="px-6 py-3 rounded-xl font-semibold text-sm bg-white/5 border border-white/10 text-white/80 hover:bg-white/10 transition-all flex items-center justify-center gap-2"
          >
            <FileSpreadsheet className="size-4" />Export Excel
          </button>
        </div>

        {/* ── Status ── */}
        {exportMessage && exportState === "error" && (<div className="flex items-start gap-2 rounded-xl bg-rose-500/10 border border-rose-500/20 p-3"><AlertCircle className="size-4 text-rose-400 shrink-0 mt-0.5" /><span className="text-xs text-rose-200">{exportMessage}</span></div>)}
        {exportMessage && exportState === "success" && (<div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3"><CheckCircle2 className="size-4 text-emerald-400 shrink-0" /><span className="text-xs text-emerald-200">{exportMessage}</span></div>)}

        {/* ── Export Summary ── */}
        <div className="rounded-xl bg-blue-500/5 border border-blue-500/15 p-4">
          <div className="flex items-center gap-2 mb-2"><FileText className="size-4 text-blue-400" /><span className="text-xs font-semibold text-blue-300">Export Formats</span></div>
          <div className="grid grid-cols-3 gap-3 text-[10px]">
            <div><span className="text-muted-foreground block">PDF</span><span className="text-white/80">Full formatted report with all sections</span></div>
            <div><span className="text-muted-foreground block">JSON</span><span className="text-white/80">Machine-readable structured data</span></div>
            <div><span className="text-muted-foreground block">Excel</span><span className="text-white/80">Spreadsheet report with all analysis sections</span></div>
          </div>
        </div>
      </div>
    </EnterpriseSection>
  );
}

export default PDFExportPanel;
