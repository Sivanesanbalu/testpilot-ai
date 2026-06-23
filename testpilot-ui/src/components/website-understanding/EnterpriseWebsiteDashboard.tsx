"use client";

import { useState, useMemo, useCallback } from "react";
import {
  Globe, Play, Loader2, AlertCircle, ChevronDown, ChevronUp, Copy, Check, FileText,
  Shield, Target, Layers, Search, MapPin, Image, Link, FormInput, Table, Square, Type, Eye,
  ShoppingCart, CreditCard, LogIn, MessageSquare, Route, Zap, AlertTriangle,
  ChevronRight, Bot, Bug, ExternalLink, Activity, BarChart3, Users,
  Wifi, WifiOff, Clock, Hash, List, BookOpen, Lightbulb, FileWarning,
  CheckCircle2, XCircle, MinusCircle, ArrowRight, Home,
  Gauge, UserCheck, TrendingUp, CircleDot, ClipboardList,
  Accessibility, Lock, Monitor, Smartphone, Heart, Download,
  Sparkles, PieChart, SlidersHorizontal, Camera, Brain, ClipboardCheck,
} from "lucide-react";
import { dashboardApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import { WebsiteUnderstandingData } from "./types";
import { deriveEnterpriseAnalysis } from "./enterprise-analysis";
import type { EnterpriseAnalysis, EnterpriseTab } from "./enterprise-types";
import type { EnterpriseTabItem } from "./enterprise-shared";
import { ScoreCard, EnterpriseSection, StatusBadge, MetricBar, EnterpriseTabNav } from "./enterprise-shared";

// Import all panels
import { AccessibilityAuditPanel } from "./panels/AccessibilityAuditPanel";
import { SecurityAnalysisPanel } from "./panels/SecurityAnalysisPanel";
import { PerformanceMetricsPanel } from "./panels/PerformanceMetricsPanel";
import { TechStackPanel } from "./panels/TechStackPanel";
import { FormsIntelligencePanel } from "./panels/FormsIntelligencePanel";
import { ScreenshotIntelligencePanel } from "./panels/ScreenshotIntelligencePanel";
import { AIRecommendationsPanel } from "./panels/AIRecommendationsPanel";
import { HealthDashboardPanel } from "./panels/HealthDashboardPanel";
import { PDFExportPanel } from "./panels/PDFExportPanel";
import { BrokenLinksPanel } from "./panels/BrokenLinksPanel";
import { VisualRegressionPanel } from "./panels/VisualRegressionPanel";
import { InteractiveCharts } from "./panels/InteractiveCharts";
import { BusinessRiskPanel } from "./panels/BusinessRiskPanel";
import { ExecutiveInsightsPanel } from "./panels/ExecutiveInsightsPanel";
import { EnterpriseScorecardPanel } from "./panels/EnterpriseScorecardPanel";
import { AdvancedTestCasesPanel } from "./panels/AdvancedTestCasesPanel";

// =========================================================================
// STATE TYPES
// =========================================================================

type ViewMode = "idle" | "loading" | "result" | "error";

// =========================================================================
// TAB DEFINITIONS
// =========================================================================

const ENTERPRISE_TABS: EnterpriseTabItem[] = [
  { id: "overview", label: "Overview", icon: <Activity className="size-3.5" />, color: "bg-violet-500/15 text-violet-300 border-violet-500/30" },
  { id: "accessibility", label: "Accessibility", icon: <Accessibility className="size-3.5" />, color: "bg-violet-500/15 text-violet-300 border-violet-500/30" },
  { id: "security", label: "Security", icon: <Shield className="size-3.5" />, color: "bg-rose-500/15 text-rose-300 border-rose-500/30" },
  { id: "performance", label: "Performance", icon: <Gauge className="size-3.5" />, color: "bg-amber-500/15 text-amber-300 border-amber-500/30" },
  { id: "tech-stack", label: "Tech Stack", icon: <Wifi className="size-3.5" />, color: "bg-blue-500/15 text-blue-300 border-blue-500/30" },
  { id: "broken-links", label: "Broken Links", icon: <Link className="size-3.5" />, color: "bg-rose-500/15 text-rose-300 border-rose-500/30" },
  { id: "forms", label: "Forms", icon: <FormInput className="size-3.5" />, color: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30" },
  { id: "screenshots", label: "Screenshots", icon: <Monitor className="size-3.5" />, color: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" },
  { id: "recommendations", label: "Recommendations", icon: <Lightbulb className="size-3.5" />, color: "bg-amber-500/15 text-amber-300 border-amber-500/30" },
  { id: "health", label: "Health", icon: <Heart className="size-3.5" />, color: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" },
  { id: "visual-regression", label: "Visual Reg", icon: <Camera className="size-3.5" />, color: "bg-pink-500/15 text-pink-300 border-pink-500/30" },
  { id: "charts", label: "Charts", icon: <BarChart3 className="size-3.5" />, color: "bg-violet-500/15 text-violet-300 border-violet-500/30" },
  { id: "business-risk", label: "Business Risk", icon: <Target className="size-3.5" />, color: "bg-orange-500/15 text-orange-300 border-orange-500/30" },
  { id: "executive-insights", label: "Executive Insights", icon: <Brain className="size-3.5" />, color: "bg-violet-500/15 text-violet-300 border-violet-500/30" },
  { id: "scorecard", label: "Scorecard", icon: <ClipboardList className="size-3.5" />, color: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" },
  { id: "advanced-test-cases", label: "Test Cases", icon: <ClipboardCheck className="size-3.5" />, color: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30" },
  { id: "export", label: "Export", icon: <Download className="size-3.5" />, color: "bg-blue-500/15 text-blue-300 border-blue-500/30" },
];

// =========================================================================
// MAIN COMPONENT
// =========================================================================

export function EnterpriseWebsiteDashboard({ initialUrl }: { initialUrl?: string }) {
  const [url, setUrl] = useState(initialUrl || "");
  const [mode, setMode] = useState<ViewMode>("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [rawData, setRawData] = useState<WebsiteUnderstandingData | null>(null);
  const [rawOpen, setRawOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<EnterpriseTab>("overview");
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>(() => {
    const all: Record<string, boolean> = {};
    // Pre-expand overview tabs
    ENTERPRISE_TABS.forEach((t) => {
      all[`tab-${t.id}`] = t.id === "overview";
    });
    return all;
  });

  // Enterprise analysis computed from raw data
  const enterpriseData = useMemo<EnterpriseAnalysis | null>(() => {
    if (!rawData) return null;
    return deriveEnterpriseAnalysis(rawData, url);
  }, [rawData, url]);

  const handleAnalyze = useCallback(async () => {
    const trimmed = url.trim();
    if (!trimmed) {
      setErrorMsg("Please enter a valid URL");
      setMode("error");
      return;
    }

    const processedUrl = trimmed.match(/^https?:\/\//) ? trimmed : `https://${trimmed}`;

    setMode("loading");
    setRawData(null);
    setErrorMsg(null);

    try {
      const response = await dashboardApi.websiteUnderstanding(processedUrl);
      const raw = response.data ?? response;
      setRawData(raw as WebsiteUnderstandingData);
      setMode("result");
      setActiveTab("overview");
    } catch (err: any) {
      const msg = String(err?.response?.data?.detail || err?.message || "Analysis failed");
      setErrorMsg(msg);
      setMode("error");
    }
  }, [url]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && mode !== "loading") handleAnalyze();
    },
    [handleAnalyze, mode]
  );

  const handleCopy = async () => {
    if (!rawData) return;
    try {
      const text = JSON.stringify(rawData, null, 2);
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* fallback */ }
  };

  const toggleSection = (key: string) => {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // =========================================================================
  // RENDER
  // =========================================================================

  return (
    <div className="space-y-6">
      {/* ========== URL INPUT BAR ========== */}
      <div className="glass-strong rounded-2xl p-6 border-t-2 border-t-violet-500/50">
        <div className="flex items-start gap-3 mb-5">
          <div className="size-10 rounded-xl bg-linear-to-r from-violet-500 to-purple-600 flex items-center justify-center shrink-0">
            <Sparkles className="size-5 text-white" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Enterprise Website Analysis Platform</h3>
            <p className="text-sm text-muted-foreground mt-0.5">
              Comprehensive AI-powered analysis — accessibility, security, performance, tech stack, forms, and more
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <div className="relative flex-1">
            <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="https://example.com"
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-muted-foreground focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20 transition-all text-sm font-mono"
              disabled={mode === "loading"}
            />
          </div>
          <button
            onClick={handleAnalyze}
            disabled={mode === "loading" || !url.trim()}
            className={cn(
              "px-6 py-3 rounded-xl font-semibold text-sm flex items-center gap-2 transition-all shrink-0",
              mode === "loading"
                ? "bg-violet-500/50 text-white/50 cursor-not-allowed"
                : "bg-linear-to-r from-violet-500 to-purple-600 text-white hover:brightness-110 active:scale-[0.98]"
            )}
          >
            {mode === "loading" ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Play className="size-4" />
                Analyze
              </>
            )}
          </button>
        </div>
      </div>

      {/* ========== LOADING STATE ========== */}
      {mode === "loading" && (
        <div className="glass rounded-2xl p-10">
          <div className="flex flex-col items-center justify-center gap-4">
            <Loader2 className="size-10 text-violet-400 animate-spin" />
            <div className="text-center">
              <p className="text-base font-semibold text-white">Running enterprise analysis...</p>
              <p className="text-sm text-muted-foreground mt-1">
                Crawling pages, detecting technologies, auditing accessibility & security
              </p>
            </div>
            <div className="flex items-center gap-2 mt-4">
              <div className="flex gap-1">
                <span className="size-2 rounded-full bg-violet-500 animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="size-2 rounded-full bg-violet-500 animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="size-2 rounded-full bg-violet-500 animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========== ERROR STATE ========== */}
      {mode === "error" && errorMsg && (
        <div className="glass rounded-2xl p-6 border-l-4 border-l-rose-500">
          <div className="flex items-start gap-3">
            <AlertCircle className="size-6 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-base font-semibold text-rose-300">Analysis Failed</p>
              <p className="text-sm text-rose-200/80 mt-1 font-mono">{errorMsg}</p>
              <p className="text-xs text-muted-foreground mt-3">
                Check the URL is correct and publicly accessible. Some sites with bot protection may not be crawlable.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* ENTERPRISE ANALYSIS RESULT */}
      {/* =================================================================== */}
      {mode === "result" && enterpriseData && rawData && (
        <div className="space-y-4">

          {/* ── Score Cards Header Row ── */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <ScoreCard
              label="Accessibility"
              value={enterpriseData.accessibility.score}
              icon={<Accessibility className="size-4" />}
              size="sm"
            />
            <ScoreCard
              label="Security"
              value={enterpriseData.security.score}
              icon={<Shield className="size-4" />}
              size="sm"
            />
            <ScoreCard
              label="Performance"
              value={enterpriseData.performance.score}
              icon={<Gauge className="size-4" />}
              size="sm"
            />
            <ScoreCard
              label="Health"
              value={enterpriseData.health.overallHealth}
              icon={<Heart className="size-4" />}
              size="sm"
            />
            <ScoreCard
              label="Tech Stack"
              value={enterpriseData.techStack.all.length}
              maxValue={Math.max(enterpriseData.techStack.all.length, 20)}
              icon={<Wifi className="size-4" />}
              size="sm"
              subtitle={`${enterpriseData.techStack.all.length} technologies`}
            />
          </div>

          {/* ── Tab Navigation ── */}
          <EnterpriseTabNav
            tabs={ENTERPRISE_TABS}
            activeTab={activeTab}
            onTabChange={(id) => setActiveTab(id as EnterpriseTab)}
          />

          {/* ── Tab Content ── */}
          <div className="space-y-4">
            {activeTab === "overview" && (
              <OverviewTab
                data={enterpriseData}
                toggleSection={toggleSection}
                expandedSections={expandedSections}
              />
            )}
            {activeTab === "accessibility" && (
              <AccessibilityAuditPanel
                data={enterpriseData.accessibility}
                expanded={expandedSections["tab-accessibility"] ?? true}
                onToggle={() => toggleSection("tab-accessibility")}
              />
            )}
            {activeTab === "security" && (
              <SecurityAnalysisPanel
                data={enterpriseData.security}
                expanded={expandedSections["tab-security"] ?? true}
                onToggle={() => toggleSection("tab-security")}
              />
            )}
            {activeTab === "performance" && (
              <PerformanceMetricsPanel
                data={enterpriseData.performance}
                expanded={expandedSections["tab-performance"] ?? true}
                onToggle={() => toggleSection("tab-performance")}
              />
            )}
            {activeTab === "tech-stack" && (
              <TechStackPanel
                data={enterpriseData.techStack}
                expanded={expandedSections["tab-tech-stack"] ?? true}
                onToggle={() => toggleSection("tab-tech-stack")}
              />
            )}
            {activeTab === "broken-links" && (
              <BrokenLinksPanel
                data={enterpriseData.brokenLinks}
                expanded={expandedSections["tab-broken-links"] ?? true}
                onToggle={() => toggleSection("tab-broken-links")}
              />
            )}
            {activeTab === "forms" && (
              <FormsIntelligencePanel
                data={enterpriseData.forms}
                expanded={expandedSections["tab-forms"] ?? true}
                onToggle={() => toggleSection("tab-forms")}
              />
            )}
            {activeTab === "screenshots" && (
              <ScreenshotIntelligencePanel
                data={enterpriseData.screenshots}
                expanded={expandedSections["tab-screenshots"] ?? true}
                onToggle={() => toggleSection("tab-screenshots")}
              />
            )}
            {activeTab === "recommendations" && (
              <AIRecommendationsPanel
                data={enterpriseData.recommendations}
                expanded={expandedSections["tab-recommendations"] ?? true}
                onToggle={() => toggleSection("tab-recommendations")}
              />
            )}
            {activeTab === "health" && (
              <HealthDashboardPanel
                data={enterpriseData.health}
                expanded={expandedSections["tab-health"] ?? true}
                onToggle={() => toggleSection("tab-health")}
              />
            )}
            {activeTab === "visual-regression" && (
              <VisualRegressionPanel
                data={enterpriseData.visualRegression}
                expanded={expandedSections["tab-visual-regression"] ?? true}
                onToggle={() => toggleSection("tab-visual-regression")}
              />
            )}
            {activeTab === "charts" && (
              <InteractiveCharts
                data={enterpriseData}
                expanded={expandedSections["tab-charts"] ?? true}
                onToggle={() => toggleSection("tab-charts")}
              />
            )}
            {activeTab === "business-risk" && (
              <BusinessRiskPanel
                data={enterpriseData.businessRisk}
                expanded={expandedSections["tab-business-risk"] ?? true}
                onToggle={() => toggleSection("tab-business-risk")}
              />
            )}
            {activeTab === "executive-insights" && (
              <ExecutiveInsightsPanel
                data={enterpriseData.executiveInsights}
                expanded={expandedSections["tab-executive-insights"] ?? true}
                onToggle={() => toggleSection("tab-executive-insights")}
              />
            )}
            {activeTab === "scorecard" && (
              <EnterpriseScorecardPanel
                data={enterpriseData.enterpriseScorecard}
                expanded={expandedSections["tab-scorecard"] ?? true}
                onToggle={() => toggleSection("tab-scorecard")}
              />
            )}
            {activeTab === "advanced-test-cases" && (
              <AdvancedTestCasesPanel
                data={enterpriseData.advancedTestCases}
                expanded={expandedSections["tab-advanced-test-cases"] ?? true}
                onToggle={() => toggleSection("tab-advanced-test-cases")}
              />
            )}
            {activeTab === "export" && (
              <PDFExportPanel
                data={enterpriseData.pdfConfig}
                enterpriseData={enterpriseData}
                expanded={expandedSections["tab-export"] ?? true}
                onToggle={() => toggleSection("tab-export")}
              />
            )}
          </div>

          {/* ── Raw Data (collapsible at bottom) ── */}
          <div className="glass rounded-2xl overflow-hidden">
            <div
              className="flex items-center justify-between p-4 cursor-pointer hover:bg-white/5 transition-colors border-b border-white/10"
              onClick={() => setRawOpen(!rawOpen)}
            >
              <div className="flex items-center gap-2">
                <FileText className="size-4 text-violet-400" />
                <span className="text-sm font-semibold text-white">Raw Crawl Data</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-medium">Success</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => { e.stopPropagation(); handleCopy(); }}
                  className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                  title="Copy JSON"
                >
                  {copied ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5 text-muted-foreground" />}
                </button>
                {rawOpen ? <ChevronUp className="size-4 text-muted-foreground" /> : <ChevronDown className="size-4 text-muted-foreground" />}
              </div>
            </div>
            {rawOpen && (
              <div className="p-4 max-h-[500px] overflow-auto custom-scrollbar">
                <pre className="text-xs text-muted-foreground font-mono whitespace-pre-wrap leading-relaxed">
                  {JSON.stringify(rawData, null, 2)}
                </pre>
              </div>
            )}
          </div>

          <div className="text-[10px] text-muted-foreground/50 text-right flex items-center justify-end gap-1.5">
            <Clock className="size-3" />
            Analyzed {new Date(enterpriseData.analyzedAt).toLocaleString()}
            <span className="mx-1">·</span>
            <Hash className="size-3" />
            v2.0 Enterprise
          </div>
        </div>
      )}

      {/* ========== IDLE STATE ========== */}
      {mode === "idle" && (
        <div className="glass rounded-2xl p-10">
          <div className="flex flex-col items-center justify-center gap-4">
            <Sparkles className="size-12 text-violet-400/60" />
            <div className="text-center">
              <p className="text-base font-semibold text-white/60">Enter a website URL to begin enterprise analysis</p>
              <p className="text-sm text-muted-foreground/50 mt-1">
                Comprehensive AI-powered platform that analyzes accessibility, security, performance, tech stack, forms, broken links, and more
              </p>
            </div>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mt-4">
              {[
                { icon: <Accessibility className="size-3.5" />, label: "Accessibility" },
                { icon: <Shield className="size-3.5" />, label: "Security" },
                { icon: <Gauge className="size-3.5" />, label: "Performance" },
                { icon: <Wifi className="size-3.5" />, label: "Tech Stack" },
                { icon: <FormInput className="size-3.5" />, label: "Forms" },
                { icon: <Lightbulb className="size-3.5" />, label: "AI Recs" },
              ].map((item, i) => (
                <div
                  key={i}
                  className="rounded-xl bg-white/[0.03] border border-white/5 p-3 flex flex-col items-center gap-1.5"
                >
                  <span className="text-violet-400/60">{item.icon}</span>
                  <span className="text-[10px] text-muted-foreground/60 text-center">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// OVERVIEW TAB
// =========================================================================

function OverviewTab({
  data,
  toggleSection,
  expandedSections,
}: {
  data: EnterpriseAnalysis;
  toggleSection: (k: string) => void;
  expandedSections: Record<string, boolean>;
}) {
  const { accessibility, security, performance, techStack, brokenLinks, forms, screenshots, recommendations, health } = data;

  return (
    <div className="space-y-4">
      {/* Executive Summary */}
      <EnterpriseSection
        icon={<Activity className="size-4" />}
        title="Executive Summary"
        subtitle="Enterprise-grade analysis overview"
        color="violet"
        expanded={expandedSections["ov-summary"] ?? true}
        onToggle={() => toggleSection("ov-summary")}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3 text-center">
              <span className="text-2xl font-bold text-violet-400 font-mono">{health.overallHealth}</span>
              <span className="text-[10px] text-muted-foreground block">Overall Health</span>
            </div>
            <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3 text-center">
              <span className="text-2xl font-bold text-white font-mono">{techStack.all.length}</span>
              <span className="text-[10px] text-muted-foreground block">Technologies</span>
            </div>
            <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3 text-center">
              <span className="text-2xl font-bold text-white font-mono">{brokenLinks.totalLinks}</span>
              <span className="text-[10px] text-muted-foreground block">Links Analyzed</span>
            </div>
            <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3 text-center">
              <span className="text-2xl font-bold text-white font-mono">{forms.totalForms}</span>
              <span className="text-[10px] text-muted-foreground block">Forms Detected</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <OverviewScoreBox label="SEO" value={health.scores.seo} color="text-blue-400" bg="bg-blue-500/10" />
            <OverviewScoreBox label="Usability" value={health.scores.usability} color="text-emerald-400" bg="bg-emerald-500/10" />
            <OverviewScoreBox label="Best Practices" value={health.scores.bestPractices} color="text-cyan-400" bg="bg-cyan-500/10" />
          </div>

          <div className="rounded-xl bg-violet-500/5 border border-violet-500/15 p-3">
            <p className="text-xs text-white/70 leading-relaxed">
              {data.recommendations.summary}
            </p>
          </div>
        </div>
      </EnterpriseSection>

      {/* Score Breakdown */}
      <EnterpriseSection
        icon={<PieChart className="size-4" />}
        title="Score Overview"
        subtitle="All enterprise scores at a glance"
        color="blue"
        expanded={expandedSections["ov-scores"] ?? true}
        onToggle={() => toggleSection("ov-scores")}
      >
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <ScoreCard label="Accessibility" value={accessibility.score} icon={<Accessibility className="size-4" />} size="sm" />
          <ScoreCard label="Security" value={security.score} icon={<Shield className="size-4" />} size="sm" />
          <ScoreCard label="Performance" value={performance.score} icon={<Gauge className="size-4" />} size="sm" />
          <ScoreCard label="Link Health" value={brokenLinks.healthScore} icon={<Link className="size-4" />} size="sm" />
          <ScoreCard label="Forms UX" value={forms.usabilityScore} icon={<FormInput className="size-4" />} size="sm" />
          <ScoreCard label="Overall Health" value={health.overallHealth} icon={<Heart className="size-4" />} size="sm" />
        </div>
      </EnterpriseSection>

      {/* Quick Stats Bar */}
      <div className="glass rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <SlidersHorizontal className="size-4 text-muted-foreground" />
          <span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Key Metrics at a Glance</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2">
          <QuickMetric label="Total Images" value={accessibility.totalImages} icon={<Image className="size-3" />} />
          <QuickMetric label="Missing Alt" value={accessibility.missingAltText} icon={<Eye className="size-3" />} />
          <QuickMetric label="Broken Links" value={brokenLinks.brokenLinks} icon={<Link className="size-3" />} />
          <QuickMetric label="Redirect Links" value={brokenLinks.redirectLinks} icon={<ArrowRight className="size-3" />} />
          <QuickMetric label="Total Forms" value={forms.totalForms} icon={<FormInput className="size-3" />} />
          <QuickMetric label="JS Size" value={performance.totalJsSize.formatted} icon={<FileText className="size-3" />} />
          <QuickMetric label="CSS Size" value={performance.totalCssSize.formatted} icon={<FileText className="size-3" />} />
          <QuickMetric label="Avg Load" value={performance.pageLoadTime} icon={<Clock className="size-3" />} />
        </div>
      </div>

      {/* Recommendations Counts */}
      <EnterpriseSection
        icon={<Lightbulb className="size-4" />}
        title="Recommendations Overview"
        subtitle={`${recommendations.all.length} total · ${recommendations.highPriority.length} high priority`}
        color="amber"
        expanded={expandedSections["ov-recs"] ?? true}
        onToggle={() => toggleSection("ov-recs")}
      >
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/20 p-4 text-center">
            <span className="text-2xl font-bold text-rose-300 font-mono">{recommendations.highPriority.length}</span>
            <span className="text-xs text-white/70 block mt-1">High Priority</span>
          </div>
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-4 text-center">
            <span className="text-2xl font-bold text-amber-300 font-mono">{recommendations.mediumPriority.length}</span>
            <span className="text-xs text-white/70 block mt-1">Medium Priority</span>
          </div>
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-4 text-center">
            <span className="text-2xl font-bold text-emerald-300 font-mono">{recommendations.lowPriority.length}</span>
            <span className="text-xs text-white/70 block mt-1">Low Priority</span>
          </div>
        </div>
        <div className="mt-3 text-xs text-muted-foreground text-center">
          Estimated effort: <span className="text-amber-300 font-semibold">{recommendations.estimatedEffort}</span>
        </div>
      </EnterpriseSection>

      {/* Violations Summary */}
      {(accessibility.criticalViolations + accessibility.seriousViolations) > 0 && (
        <div className="glass rounded-2xl p-4 border-l-4 border-l-rose-500/40">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="size-4 text-rose-400" />
            <span className="text-xs font-semibold text-rose-300 uppercase tracking-wider">
              Accessibility Violations
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="text-[10px] px-2 py-1 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30">
              {accessibility.criticalViolations} Critical
            </span>
            <span className="text-[10px] px-2 py-1 rounded-full bg-orange-500/15 text-orange-300 border border-orange-500/30">
              {accessibility.seriousViolations} Serious
            </span>
            <span className="text-[10px] px-2 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
              {accessibility.moderateViolations} Moderate
            </span>
            <span className="text-[10px] px-2 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              {accessibility.minorViolations} Minor
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// INTERNAL SUB-COMPONENTS
// =========================================================================

function OverviewScoreBox({ label, value, color, bg }: { label: string; value: number; color: string; bg: string }) {
  return (
    <div className={cn("rounded-xl border p-3 flex items-center gap-3", bg, `border-${color.replace("text-", "")}/20`)}>
      <span className={cn("text-lg font-bold font-mono", color)}>{value}</span>
      <span className="text-xs text-white/70">{label}</span>
    </div>
  );
}

function QuickMetric({ label, value, icon }: { label: string; value: string | number; icon: React.ReactNode }) {
  return (
    <div className="rounded-lg bg-white/[0.02] border border-white/5 p-2 flex items-center gap-2">
      <span className="text-muted-foreground shrink-0">{icon}</span>
      <div className="min-w-0">
        <span className="text-xs font-semibold font-mono text-white block truncate">{value}</span>
        <span className="text-[9px] text-muted-foreground block truncate">{label}</span>
      </div>
    </div>
  );
}

export default EnterpriseWebsiteDashboard;
