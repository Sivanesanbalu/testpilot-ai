"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import {
  Globe, Play, Loader2, AlertCircle, ChevronDown, ChevronUp, Copy, Check, FileText,
  Shield, Target, Layers, Search, MapPin, Image, Link, FormInput, Table, Square, Type, Eye,
  ShoppingCart, CreditCard, LogIn, MessageSquare, Route, Zap, AlertTriangle,
  ChevronRight, Bot, Bug, ExternalLink, Activity, BarChart3, Users,
  Wifi, WifiOff, Clock, Hash, List, BookOpen, Lightbulb, FileWarning,
  CheckCircle2, XCircle, MinusCircle, ArrowRight, Home,
  Gauge, UserCheck, TrendingUp, CircleDot, ClipboardList
} from "lucide-react";
import { dashboardApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import { WebsiteUnderstandingData, CriticalFlow, SitemapNode, JourneyStep, QASummary, RiskAssessment, AIInsights, CoverageAnalytics, ElementDiscovery } from "./types";
import { detectUserJourneys, detectCriticalFlows, buildSitemap, riskColor, severityBadge, getSiteTypeRole, imageUrl } from "./utils";
import { ScreenshotGallery } from "./ScreenshotGallery";
import { TestCaseDashboard } from "./TestCaseDashboard";

// =========================================================================
// STATE
// =========================================================================

type ViewMode = "idle" | "loading" | "result" | "error";

// =========================================================================
// MAIN COMPONENT
// =========================================================================

export function WebsiteUnderstandingDashboard({ initialUrl }: { initialUrl?: string }) {
  const [url, setUrl] = useState(initialUrl || "");
  const [mode, setMode] = useState<ViewMode>("idle");
  const [data, setData] = useState<WebsiteUnderstandingData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [rawOpen, setRawOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Expanded sections for collapsible UX
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    summary: true,
    risk: true,
    journeys: true,
    flows: true,
    sitemap: true,
    seo: true,
    lighthouse: true,
    elements: true,
    insights: true,
    tests: true,
  });

  useEffect(() => {
    if (initialUrl && !data && mode === "idle") {
      const timer = setTimeout(() => handleAnalyze(), 100);
      return () => clearTimeout(timer);
    }
  }, [initialUrl]);

  // =========================================================================
  // ANALYSIS HANDLER
  // =========================================================================

  const handleAnalyze = useCallback(async () => {
    const trimmed = url.trim();
    if (!trimmed) {
      setErrorMsg("Please enter a valid URL");
      setMode("error");
      return;
    }

    const processedUrl = trimmed.match(/^https?:\/\//) ? trimmed : `https://${trimmed}`;

    setMode("loading");
    setData(null);
    setErrorMsg(null);

    try {
      const response = await dashboardApi.websiteUnderstanding(processedUrl);
      const raw = response.data ?? response;

      // Normalise the response into our typed structure
      const typedData = normaliseResponse(raw);
      setData(typedData);
      setMode("result");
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
    if (!data) return;
    try {
      const text = JSON.stringify(data, null, 2);
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* fallback */ }
  };

  const toggleSection = (key: string) => {
    setExpandedSections(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // =========================================================================
  // DERIVED DATA — always computed from actual crawl data
  // =========================================================================

  const derivedJourneys = useMemo(() => {
    if (!data) return [];
    // If backend returned user_journeys, use those
    const backend: Record<string, JourneyStep[]> = (data as any).user_journeys || {};
    const entries = Object.entries(backend);
    if (entries.length > 0) {
      return entries.map(([name, steps]) => ({
        name: name.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()),
        steps: steps.map(s => s.step || s.role || "Step"),
        pageCount: steps.length,
      }));
    }
    // Fallback: derive from raw data using our utility
    const detected = detectUserJourneys(data);
    // Normalise steps to string[] regardless of source type
    return detected.map(j => ({
      name: j.name,
      steps: j.steps.map((s: any) => s.label || s.step || s.role || s || "Step"),
      pageCount: j.pageCount || j.steps.length,
    }));
  }, [data]);

  const derivedFlows = useMemo(() => {
    if (!data) return [];
    const backend: CriticalFlow[] = (data as any).critical_flows || [];
    if (backend.length > 0) return backend;
    // Fallback: normalise from any source
    const detected = detectCriticalFlows(data);
    return detected.map(f => ({
      name: f.name,
      steps: f.evidence && f.evidence.length > 0 ? f.evidence : [f.reason],
      severity: f.severity as CriticalFlow["severity"],
      reason: f.reason,
    }));
  }, [data]);

  const derivedSitemap = useMemo(() => {
    if (!data) return [];
    const backend: SitemapNode[] = (data as any).visual_sitemap || [];
    if (backend.length > 0) return buildSitemapTree(backend);
    return buildSitemap(data);
  }, [data]);

  const qa: QASummary | null = (data as any)?.qa_summary || null;
  const risk: RiskAssessment | null = (data as any)?.risk_assessment || null;
  const insights: AIInsights | null = (data as any)?.ai_insights || null;
  const coverage: CoverageAnalytics | null = (data as any)?.coverage_analytics || null;
  const elements: ElementDiscovery | null = (data as any)?.element_discovery || null;
  const seo: any = (data as any)?.seo_analysis || null;
  const lighthouse: any = (data as any)?.lighthouse_metrics || null;
  const siteDisc: any = (data as any)?.site_discovery || {};
  const metadata: any = (data as any)?.metadata || {};
  const websiteType = (data as any)?.website_type || (data as any)?.website_understanding?.type || "Unknown";
  const websiteConfidence = (data as any)?.website_confidence || (data as any)?.website_understanding?.confidence || 0;

  return (
    <div className="space-y-6">
      {/* ========== URL INPUT BAR ========== */}
      <div className="glass-strong rounded-2xl p-6 border-t-2 border-t-violet-500/50">
        <div className="flex items-start gap-3 mb-5">
          <div className="size-10 rounded-xl bg-linear-to-r from-violet-500 to-purple-600 flex items-center justify-center shrink-0">
            <Globe className="size-5 text-white" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Website Understanding Engine</h3>
            <p className="text-sm text-muted-foreground mt-0.5">
              Enter any public website URL to crawl and analyze its structure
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
                Crawling & Analyzing...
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
      {mode === "loading" && <LoadingIndicator />}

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
      {/* FULL ANALYSIS RESULT */}
      {/* =================================================================== */}
      {mode === "result" && data && (
        <div className="space-y-6">

          {/* =============================================================== */}
          {/* 1. EXECUTIVE QA SUMMARY */}
          {/* =============================================================== */}
          <Section
            icon={<Shield className="size-4" />}
            title="Executive Summary"
            subtitle="High-level analysis overview"
            color="violet"
            expanded={expandedSections.summary}
            onToggle={() => toggleSection("summary")}
          >
            {expandedSections.summary && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <MetricCard
                    label="Website Type"
                    value={websiteType}
                    icon={<Globe className="size-4" />}
                    color="violet"
                  />
                  <MetricCard
                    label="Confidence"
                    value={`${websiteConfidence}%`}
                    icon={<Zap className="size-4" />}
                    color={websiteConfidence >= 70 ? "emerald" : websiteConfidence >= 40 ? "amber" : "rose"}
                  />
                  <MetricCard
                    label="Risk Level"
                    value={risk?.overall_risk || "Unknown"}
                    icon={<AlertTriangle className="size-4" />}
                    color={risk?.overall_risk === "High" ? "rose" : risk?.overall_risk === "Medium" ? "amber" : "emerald"}
                  />
                  <MetricCard
                    label="Coverage"
                    value={coverage ? `${coverage.coverage_percentage}%` : "—"}
                    icon={<Activity className="size-4" />}
                    color={coverage && coverage.coverage_percentage >= 70 ? "emerald" : coverage && coverage.coverage_percentage >= 40 ? "amber" : "rose"}
                  />
                </div>

                {qa && (
                  <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                      <div>
                        <span className="text-xs text-muted-foreground block">Pages Discovered</span>
                        <span className="text-white font-semibold">{qa.total_pages_discovered}</span>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground block">Test Cases</span>
                        <span className="text-white font-semibold">{qa.total_test_cases}</span>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground block">Risk Score</span>
                        <span className="font-semibold font-mono" style={{ color: riskColor(qa.risk_score).text }}>
                          {qa.risk_score}/100
                        </span>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground block">Priority</span>
                        <span className={cn(
                          "text-xs font-semibold px-2 py-0.5 rounded",
                          qa.recommended_test_priority?.toLowerCase().includes("immediate")
                            ? "bg-rose-500/20 text-rose-300"
                            : qa.recommended_test_priority?.toLowerCase().includes("high")
                              ? "bg-orange-500/20 text-orange-300"
                              : "bg-emerald-500/20 text-emerald-300"
                        )}>
                          {qa.recommended_test_priority}
                        </span>
                      </div>
                    </div>

                    {qa.overall_verdict && (
                      <div className="mt-3 pt-3 border-t border-white/5">
                        <div className="flex items-start gap-2">
                          <Bot className="size-4 text-violet-400 mt-0.5 shrink-0" />
                          <p className="text-sm text-white/70 leading-relaxed">{qa.overall_verdict}</p>
                        </div>
                      </div>
                    )}

                    {qa.priority_detail && (
                      <div className="mt-2 text-xs text-muted-foreground">
                        Focus: {qa.priority_detail}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </Section>

          {/* =============================================================== */}
          {/* 2. RISK ASSESSMENT */}
          {/* =============================================================== */}
          <Section
            icon={<AlertTriangle className="size-4" />}
            title="Risk Assessment"
            subtitle="Automated risk analysis from crawled data"
            color="rose"
            expanded={expandedSections.risk}
            onToggle={() => toggleSection("risk")}
          >
            {expandedSections.risk && risk && (
              <div className="space-y-4">
                {/* Risk score bar */}
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                      <span>Risk Score</span>
                      <span className="font-mono font-semibold" style={{ color: riskColor(risk.risk_score).text }}>
                        {risk.risk_score}/100
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                      <div
                        className={cn("h-full rounded-full transition-all", riskColor(risk.risk_score).bar)}
                        style={{ width: `${risk.risk_score}%` }}
                      />
                    </div>
                  </div>
                  <span className={cn(
                    "text-xs font-bold px-3 py-1.5 rounded-lg border",
                    severityBadge(risk.overall_risk)
                  )}>
                    {risk.overall_risk}
                  </span>
                </div>

                {/* Risk areas */}
                {risk.all_risk_factors && risk.all_risk_factors.length > 0 && (
                  <div>
                    <span className="text-xs font-medium text-muted-foreground block mb-2">Identified Risk Factors</span>
                    <div className="space-y-1.5">
                      {risk.critical_areas?.map((area, i) => (
                        <RiskFactor key={i} text={area} severity="Critical" />
                      ))}
                      {risk.high_risk_areas?.map((area, i) => (
                        <RiskFactor key={i} text={area} severity="High" />
                      ))}
                      {risk.medium_risk_areas?.map((area, i) => (
                        <RiskFactor key={i} text={area} severity="Medium" />
                      ))}
                      {risk.low_risk_areas?.map((area, i) => (
                        <RiskFactor key={i} text={area} severity="Low" />
                      ))}
                    </div>
                  </div>
                )}

                {/* Mitigation */}
                {risk.mitigation_suggestions && risk.mitigation_suggestions.length > 0 && (
                  <div>
                    <span className="text-xs font-medium text-muted-foreground block mb-2">Mitigation Suggestions</span>
                    <div className="space-y-1">
                      {risk.mitigation_suggestions.map((s, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-white/70">
                          <CheckCircle2 className="size-3.5 text-emerald-400 mt-0.5 shrink-0" />
                          {s}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            {expandedSections.risk && !risk && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Eye className="size-4" />
                <span>Risk analysis data not available from crawl</span>
              </div>
            )}
          </Section>

          {/* =============================================================== */}
          {/* 3. USER JOURNEY DISCOVERY */}
          {/* =============================================================== */}
          <Section
            icon={<Route className="size-4" />}
            title="User Journey Discovery"
            subtitle="Automatically generated from page structure and navigation"
            color="amber"
            expanded={expandedSections.journeys}
            onToggle={() => toggleSection("journeys")}
          >
            {expandedSections.journeys && (
              <div className="space-y-4">
                {derivedJourneys.length > 0 ? (
                  derivedJourneys.map((journey, i) => (
                    <JourneyCard key={i} name={journey.name} steps={journey.steps} index={i} />
                  ))
                ) : (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Eye className="size-4" />
                    <span>No user journeys could be derived from the crawl data</span>
                  </div>
                )}
                {derivedJourneys.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {derivedJourneys.length} journey{derivedJourneys.length !== 1 ? "ies" : "y"} discovered from {siteDisc?.pages?.length || 0} pages
                  </p>
                )}
              </div>
            )}
          </Section>

          {/* =============================================================== */}
          {/* 4. CRITICAL FLOW DETECTION */}
          {/* =============================================================== */}
          <Section
            icon={<Zap className="size-4" />}
            title="Critical Flow Detection"
            subtitle="Business-critical flows detected from keywords and patterns"
            color="rose"
            expanded={expandedSections.flows}
            onToggle={() => toggleSection("flows")}
          >
            {expandedSections.flows && (
              <div className="space-y-4">
                {derivedFlows.length > 0 ? (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {derivedFlows.map((flow, i) => (
                      <CriticalFlowCard key={i} flow={flow} />
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Eye className="size-4" />
                    <span>No critical flows detected from crawl data</span>
                  </div>
                )}
                {derivedFlows.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {derivedFlows.length} flow{derivedFlows.length !== 1 ? "s" : ""} detected — severity breakdown:{" "}
                    {["Critical", "High", "Medium", "Low"].map(sev => {
                      const count = derivedFlows.filter(f => f.severity === sev).length;
                      return count > 0 ? `${count} ${sev}` : "";
                    }).filter(Boolean).join(", ")}
                  </p>
                )}
              </div>
            )}
          </Section>

          {/* =============================================================== */}
          {/* 5. SITEMAP VISUALIZATION */}
          {/* =============================================================== */}
          <Section
            icon={<MapPin className="size-4" />}
            title="Sitemap Visualization"
            subtitle="Hierarchical page structure from crawl"
            color="blue"
            expanded={expandedSections.sitemap}
            onToggle={() => toggleSection("sitemap")}
          >
            {expandedSections.sitemap && (
              <div className="space-y-3">
                {derivedSitemap.length > 0 ? (
                  <div className="rounded-xl bg-white/[0.02] border border-white/5 p-4 overflow-x-auto">
                    <div className="font-mono text-sm leading-relaxed min-w-0">
                      {derivedSitemap.map((node, i) => (
                        <SitemapNodeRenderer key={i} node={node} depth={0} isLast={true} isRoot={true} />
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Eye className="size-4" />
                    <span>Sitemap could not be built — insufficient page data from crawl</span>
                  </div>
                )}
                <p className="text-xs text-muted-foreground">
                  {siteDisc?.pages?.length || 0} page{siteDisc?.pages?.length !== 1 ? "s" : ""} discovered,{" "}
                  {siteDisc?.edges?.length || 0} connection{siteDisc?.edges?.length !== 1 ? "s" : ""} mapped
                </p>
              </div>
            )}
          </Section>

          {/* =============================================================== */}
          {/* 6. SEO ANALYSIS */}
          {/* =============================================================== */}
          <Section
            icon={<Search className="size-4" />}
            title="SEO Analysis"
            subtitle="On-page SEO factors from crawl"
            color="cyan"
            expanded={expandedSections.seo}
            onToggle={() => toggleSection("seo")}
          >
            {expandedSections.seo && seo && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                      <span>SEO Score</span>
                      <span className="font-mono font-semibold" style={{ color: riskColor(seo.seo_score || 0).text }}>
                        {seo.seo_score || "—"}/100
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                      <div
                        className={cn("h-full rounded-full transition-all", riskColor(seo.seo_score || 0).bar)}
                        style={{ width: `${seo.seo_score || 0}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <SEOFigure label="Meta Title" value={seo.meta_title_present ? "Present" : "Missing"} ok={seo.meta_title_present} />
                  <SEOFigure label="Meta Description" value={seo.meta_description_present ? "Present" : "Missing"} ok={seo.meta_description_present} />
                  <SEOFigure label="H1 Tags" value={String(seo.h1_count ?? "—")} ok={seo.h1_count === 1} />
                  <SEOFigure label="H2 Tags" value={String(seo.h2_count ?? "—")} ok={(seo.h2_count ?? 0) > 0} />
                  <SEOFigure label="Canonical URL" value={seo.canonical_url_present ? "Present" : "Missing"} ok={seo.canonical_url_present} />
                  <SEOFigure label="Structured Data" value={seo.structured_data_present ? "Present" : "Missing"} ok={seo.structured_data_present} />
                  <SEOFigure label="OG Tags" value={seo.og_tags_present ? "Present" : "Missing"} ok={seo.og_tags_present} />
                  <SEOFigure label="Alt-Text Missing" value={String(seo.images_missing_alt ?? "—")} ok={(seo.images_missing_alt ?? 0) === 0} />
                </div>

                {/* Issues */}
                {(seo.critical_issues?.length > 0 || seo.warnings?.length > 0) && (
                  <div className="space-y-2">
                    {seo.critical_issues?.map((issue: string, i: number) => (
                      <div key={`ci-${i}`} className="flex items-start gap-2 text-xs text-rose-300">
                        <XCircle className="size-3.5 mt-0.5 shrink-0" />
                        <span>[Critical] {issue}</span>
                      </div>
                    ))}
                    {seo.warnings?.map((warn: string, i: number) => (
                      <div key={`w-${i}`} className="flex items-start gap-2 text-xs text-amber-300">
                        <AlertTriangle className="size-3.5 mt-0.5 shrink-0" />
                        <span>[Warning] {warn}</span>
                      </div>
                    ))}
                  </div>
                )}

                {seo.recommendations?.length > 0 && (
                  <div>
                    <span className="text-xs font-medium text-muted-foreground block mb-1.5">Recommendations</span>
                    {seo.recommendations.map((r: string, i: number) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-white/70">
                        <Lightbulb className="size-3.5 text-cyan-400 mt-0.5 shrink-0" />
                        {r}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            {expandedSections.seo && !seo && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Eye className="size-4" />
                <span>SEO data not available from crawl</span>
              </div>
            )}
          </Section>

          {/* =============================================================== */}
          {/* 7. LIGHTHOUSE METRICS */}
          {/* =============================================================== */}
          <Section
            icon={<Gauge className="size-4" />}
            title="Lighthouse Metrics"
            subtitle="Performance, accessibility, and best-practices scores"
            color="emerald"
            expanded={expandedSections.lighthouse}
            onToggle={() => toggleSection("lighthouse")}
          >
            {expandedSections.lighthouse && lighthouse ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <LighthouseScore label="Performance" score={lighthouse.performance} />
                  <LighthouseScore label="Accessibility" score={lighthouse.accessibility} />
                  <LighthouseScore label="Best Practices" score={lighthouse.best_practices} />
                  <LighthouseScore label="SEO" score={lighthouse.seo} />
                </div>

                {lighthouse.metrics && (
                  <div>
                    <span className="text-xs font-medium text-muted-foreground block mb-2">Key Metrics</span>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <MetricItem label="FCP" value={lighthouse.metrics.first_contentful_paint} />
                      <MetricItem label="LCP" value={lighthouse.metrics.largest_contentful_paint} />
                      <MetricItem label="TBT" value={lighthouse.metrics.total_blocking_time} />
                      <MetricItem label="CLS" value={lighthouse.metrics.cumulative_layout_shift} />
                      <MetricItem label="Speed Index" value={lighthouse.metrics.speed_index} />
                      <MetricItem label="TTFB" value={lighthouse.metrics.time_to_first_byte} />
                    </div>
                  </div>
                )}
              </div>
            ) : expandedSections.lighthouse ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Eye className="size-4" />
                <span>Lighthouse audit not available from crawl</span>
              </div>
            ) : null}
          </Section>

          {/* =============================================================== */}
          {/* 8. ELEMENT DISCOVERY */}
          {/* =============================================================== */}
          <Section
            icon={<Layers className="size-4" />}
            title="Element Discovery"
            subtitle="Smart classification of page elements"
            color="blue"
            expanded={expandedSections.elements}
            onToggle={() => toggleSection("elements")}
          >
            {expandedSections.elements && elements && (
              <div className="space-y-4">
                {/* Element counts */}
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
                  <EltBadge label="Forms" count={elements.forms.count} icon={<FormInput className="size-3.5" />} color="violet" />
                  <EltBadge label="Links" count={elements.links.count} icon={<Link className="size-3.5" />} color="blue" />
                  <EltBadge label="Images" count={elements.images.count} icon={<Image className="size-3.5" />} color="emerald" />
                  <EltBadge label="Buttons" count={elements.buttons.count} icon={<Square className="size-3.5" />} color="rose" />
                  <EltBadge label="Inputs" count={elements.inputs.count} icon={<Type className="size-3.5" />} color="cyan" />
                  <EltBadge label="Dropdowns" count={elements.dropdowns.count} icon={<ChevronDown className="size-3.5" />} color="amber" />
                  <EltBadge label="Tables" count={elements.tables.count} icon={<Table className="size-3.5" />} color="orange" />
                </div>

                {/* Special elements */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <SpecialElt label="Auth Forms" count={elements.auth_forms} icon={<LogIn className="size-3.5" />} />
                  <SpecialElt label="Search Components" count={elements.search_components} icon={<Search className="size-3.5" />} />
                  <SpecialElt label="Payment Elements" count={elements.payment_elements} icon={<CreditCard className="size-3.5" />} />
                  <SpecialElt label="Interactive Elements" count={elements.interactive_elements} icon={<Zap className="size-3.5" />} />
                </div>

                {/* Button types */}
                {elements.buttons.types && Object.keys(elements.buttons.types).length > 0 && (
                  <div>
                    <span className="text-xs font-medium text-muted-foreground block mb-2">Button Categories</span>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(elements.buttons.types).map(([type, count]) => (
                        <span key={type} className="text-xs px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-white/70">
                          {type}: {(count as number)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Image alt-text summary */}
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="size-4 text-emerald-400" />
                    <span className="text-white/70">{elements.images.with_alt} with alt</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <XCircle className="size-4 text-rose-400" />
                    <span className="text-white/70">{elements.images.without_alt} missing alt</span>
                  </div>
                </div>
              </div>
            )}
            {expandedSections.elements && !elements && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Eye className="size-4" />
                <span>Element discovery data not available from crawl</span>
              </div>
            )}
          </Section>

          {/* =============================================================== */}
          {/* 9. AI INSIGHTS */}
          {/* =============================================================== */}
          <Section
            icon={<Bot className="size-4" />}
            title="AI Insights"
            subtitle="Smart analysis of crawl data"
            color="violet"
            expanded={expandedSections.insights}
            onToggle={() => toggleSection("insights")}
          >
            {expandedSections.insights && insights && (
              <div className="space-y-4">
                {insights.findings && insights.findings.length > 0 && (
                  <div>
                    <span className="text-xs font-medium text-muted-foreground block mb-2">Key Findings</span>
                    <div className="space-y-1.5">
                      {insights.findings.map((f, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-white/70">
                          <Lightbulb className="size-3.5 text-violet-400 mt-0.5 shrink-0" />
                          {f}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {insights.high_risk_areas && insights.high_risk_areas.length > 0 && (
                  <div>
                    <span className="text-xs font-medium text-muted-foreground block mb-2">High-Risk Areas</span>
                    <div className="flex flex-wrap gap-2">
                      {insights.high_risk_areas.map((area, i) => (
                        <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30">
                          {area}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="text-muted-foreground block">Input Summary</span>
                    <span className="text-white/90">{insights.input_summary}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Form Summary</span>
                    <span className="text-white/90">{insights.form_summary}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Missing Alt Text</span>
                    <span className="text-white/90">{insights.images_missing_alt}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Pages with Errors</span>
                    <span className="text-white/90">{insights.total_pages_with_errors}</span>
                  </div>
                </div>
              </div>
            )}
            {expandedSections.insights && !insights && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Eye className="size-4" />
                <span>AI insights not available from crawl</span>
              </div>
            )}
          </Section>

          {/* =============================================================== */}
          {/* 10. AUTOMATIC TEST CASE GENERATION */}
          {/* =============================================================== */}
          <Section
            icon={<ClipboardList className="size-4" />}
            title="Automatic Test Case Generation"
            subtitle="Auto-generated from crawl data — User Journeys, Critical Flows, Forms, Navigation, Auth, Transactions"
            color="emerald"
            expanded={expandedSections.tests}
            onToggle={() => toggleSection("tests")}
          >
            {expandedSections.tests && data && (
              <TestCaseDashboard data={data} url={url} />
            )}
          </Section>

          {/* =============================================================== */}
          {/* 11. SCREENSHOT GALLERY */}
          {/* =============================================================== */}
          {data && <ScreenshotGallery data={data} />}

          {/* =============================================================== */}
          {/* 11. RAW CRAWL RESULT (collapsible) */}
          {/* =============================================================== */}
          <div className="glass rounded-2xl overflow-hidden">
            <div
              className="flex items-center justify-between p-4 cursor-pointer hover:bg-white/5 transition-colors border-b border-white/10"
              onClick={() => setRawOpen(!rawOpen)}
            >
              <div className="flex items-center gap-2">
                <FileText className="size-4 text-violet-400" />
                <span className="text-sm font-semibold text-white">Raw Crawl Result</span>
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
              <div className="p-4 max-h-[600px] overflow-auto custom-scrollbar">
                <pre className="text-xs text-muted-foreground font-mono whitespace-pre-wrap leading-relaxed">
                  {JSON.stringify(data, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========== IDLE STATE ========== */}
      {mode === "idle" && (
        <div className="glass rounded-2xl p-10">
          <div className="flex flex-col items-center justify-center gap-4">
            <Globe className="size-12 text-violet-400/60" />
            <div className="text-center">
              <p className="text-base font-semibold text-white/60">Enter a website URL to begin analysis</p>
              <p className="text-sm text-muted-foreground/50 mt-1">
                The engine will crawl pages, discover elements, detect flows, and generate a full QA analysis
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// HELPERS
// =========================================================================

function normaliseResponse(raw: any): WebsiteUnderstandingData {
  // The backend already returns properly shaped data under these keys.
  // We just need to ensure the top-level shape matches the WebsiteUnderstandingData interface.
  return {
    url: raw.url || "",
    website_type: raw.website_type || raw.website_understanding?.type || "Unknown",
    website_confidence: raw.website_confidence || raw.website_understanding?.confidence || 0,
    primary_business_objective: raw.primary_business_objective || "",
    lighthouse_metrics: raw.lighthouse_metrics || null,
    seo_analysis: raw.seo_analysis || null,
    screenshots: raw.screenshots || [],
    website_understanding: raw.website_understanding || { type: "Unknown", confidence: 0, detected_categories: {} },
    coverage_analytics: raw.coverage_analytics || {},
    risk_assessment: raw.risk_assessment || {},
    element_discovery: raw.element_discovery || {},
    user_journeys: raw.user_journeys || {},
    critical_flows: raw.critical_flows || [],
    visual_sitemap: raw.visual_sitemap || [],
    ai_insights: raw.ai_insights || {},
    qa_summary: raw.qa_summary || {},
    all_test_cases_with_severity: raw.all_test_cases_with_severity || [],
    metadata: raw.metadata,
    site_discovery: raw.site_discovery,
    technology_stack: raw.technology_stack,
  } as WebsiteUnderstandingData;
}

function buildSitemapTree(nodes: SitemapNode[]): SitemapNode[] {
  return nodes;
}

// =========================================================================
// SUB-COMPONENTS
// =========================================================================

// ---- Section Wrapper ----

function Section({
  icon, title, subtitle, color, expanded, onToggle, children,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  color: string;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  const borderColors: Record<string, string> = {
    violet: "border-l-violet-500/40",
    emerald: "border-l-emerald-500/40",
    blue: "border-l-blue-500/40",
    rose: "border-l-rose-500/40",
    amber: "border-l-amber-500/40",
    cyan: "border-l-cyan-500/40",
    orange: "border-l-orange-500/40",
  };
  const iconBgs: Record<string, string> = {
    violet: "bg-violet-500/15 text-violet-300",
    emerald: "bg-emerald-500/15 text-emerald-300",
    blue: "bg-blue-500/15 text-blue-300",
    rose: "bg-rose-500/15 text-rose-300",
    amber: "bg-amber-500/15 text-amber-300",
    cyan: "bg-cyan-500/15 text-cyan-300",
    orange: "bg-orange-500/15 text-orange-300",
  };

  return (
    <div className={cn("glass rounded-2xl overflow-hidden border-l-4", borderColors[color] || "border-l-white/10")}>
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-white/[0.02] transition-colors"
        onClick={onToggle}
      >
        <div className="flex items-center gap-3">
          <span className={cn("size-8 rounded-lg flex items-center justify-center shrink-0", iconBgs[color] || "bg-white/5 text-muted-foreground")}>
            {icon}
          </span>
          <div>
            <span className="text-sm font-semibold text-white">{title}</span>
            {subtitle && <span className="text-xs text-muted-foreground block mt-0.5">{subtitle}</span>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {expanded ? (
            <ChevronUp className="size-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="size-4 text-muted-foreground" />
          )}
        </div>
      </div>
      {expanded && <div className="px-4 pb-4">{children}</div>}
    </div>
  );
}

// ---- Loading ----

function LoadingIndicator() {
  return (
    <div className="glass rounded-2xl p-10">
      <div className="flex flex-col items-center justify-center gap-4">
        <Loader2 className="size-10 text-violet-400 animate-spin" />
        <div className="text-center">
          <p className="text-base font-semibold text-white">Crawling website...</p>
          <p className="text-sm text-muted-foreground mt-1">
            Extracting pages, links, forms, and metadata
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
  );
}

// ---- Metric Card ----

function MetricCard({
  label, value, icon, color,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  color: string;
}) {
  const colors: Record<string, string> = {
    violet: "border-l-violet-500/25 bg-violet-500/5",
    emerald: "border-l-emerald-500/25 bg-emerald-500/5",
    amber: "border-l-amber-500/25 bg-amber-500/5",
    rose: "border-l-rose-500/25 bg-rose-500/5",
    blue: "border-l-blue-500/25 bg-blue-500/5",
    cyan: "border-l-cyan-500/25 bg-cyan-500/5",
  };

  const textColors: Record<string, string> = {
    violet: "text-violet-300",
    emerald: "text-emerald-300",
    amber: "text-amber-300",
    rose: "text-rose-300",
    blue: "text-blue-300",
    cyan: "text-cyan-300",
  };

  const bgColors: Record<string, string> = {
    violet: "bg-violet-500/15",
    emerald: "bg-emerald-500/15",
    amber: "bg-amber-500/15",
    rose: "bg-rose-500/15",
    blue: "bg-blue-500/15",
    cyan: "bg-cyan-500/15",
  };

  return (
    <div className={cn("rounded-xl border-l-2 border border-white/5 p-3", colors[color])}>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className={cn("size-6 rounded-lg flex items-center justify-center", bgColors[color], textColors[color])}>
          {icon}
        </span>
      </div>
      <span className={cn("text-lg font-bold font-mono", textColors[color])}>{value}</span>
    </div>
  );
}

// ---- Risk Factor ----

function RiskFactor({ text, severity }: { text: string; severity: string }) {
  const colors: Record<string, string> = {
    Critical: "text-rose-300",
    High: "text-orange-300",
    Medium: "text-amber-300",
    Low: "text-emerald-300",
  };
  const dots: Record<string, string> = {
    Critical: "bg-rose-400",
    High: "bg-orange-400",
    Medium: "bg-amber-400",
    Low: "bg-emerald-400",
  };
  return (
    <div className="flex items-start gap-2 text-xs">
      <span className={cn("size-2 rounded-full mt-1 shrink-0", dots[severity] || "bg-slate-400")} />
      <span className={colors[severity] || "text-white/70"}>{text}</span>
    </div>
  );
}

// ---- Journey Card ----

function JourneyCard({ name, steps, index }: { name: string; steps: string[]; index: number }) {
  const colors = ["from-violet-500/20 to-purple-500/10", "from-amber-500/20 to-yellow-500/10", "from-emerald-500/20 to-green-500/10", "from-blue-500/20 to-cyan-500/10", "from-rose-500/20 to-pink-500/10"];

  return (
    <div className={cn("rounded-xl border border-white/5 overflow-hidden", `bg-gradient-to-r ${colors[index % colors.length]}`)}>
      <div className="px-3 py-2 border-b border-white/5">
        <span className="text-xs font-semibold text-white/90 uppercase tracking-wider">{name}</span>
      </div>
      <div className="px-3 py-3 overflow-x-auto">
        <div className="flex items-center gap-1 min-w-0">
          {steps.map((step, i) => (
            <span key={i} className="flex items-center gap-1 shrink-0">
              <span className={cn(
                "text-xs px-2.5 py-1.5 rounded-md font-mono whitespace-nowrap",
                i === 0
                  ? "bg-violet-500/20 text-violet-200"
                  : i === steps.length - 1
                    ? "bg-emerald-500/20 text-emerald-200"
                    : "bg-white/5 text-white/70"
              )}>
                {step}
              </span>
              {i < steps.length - 1 && (
                <ArrowRight className="size-3.5 text-muted-foreground shrink-0" />
              )}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---- Critical Flow Card ----

function CriticalFlowCard({ flow }: { flow: CriticalFlow }) {
  const severityColors: Record<string, { border: string; bg: string; text: string; badge: string }> = {
    Critical: {
      border: "border-rose-500/30",
      bg: "bg-rose-500/5",
      text: "text-rose-200",
      badge: "bg-rose-500/20 text-rose-300 border-rose-500/30",
    },
    High: {
      border: "border-orange-500/30",
      bg: "bg-orange-500/5",
      text: "text-orange-200",
      badge: "bg-orange-500/20 text-orange-300 border-orange-500/30",
    },
    Medium: {
      border: "border-amber-500/30",
      bg: "bg-amber-500/5",
      text: "text-amber-200",
      badge: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    },
    Low: {
      border: "border-emerald-500/30",
      bg: "bg-emerald-500/5",
      text: "text-emerald-200",
      badge: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    },
  };

  const c = severityColors[flow.severity] || severityColors.Medium;

  return (
    <div className={cn("rounded-xl border p-3", c.border, c.bg)}>
      <div className="flex items-center justify-between mb-2">
        <span className={cn("text-xs font-semibold", c.text)}>{flow.name}</span>
        <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded border", c.badge)}>
          {flow.severity}
        </span>
      </div>
      {flow.reason && (
        <p className="text-xs text-white/60 mb-2 leading-relaxed">{flow.reason}</p>
      )}
      {flow.steps && flow.steps.length > 0 && (
        <div className="flex flex-wrap items-center gap-1">
          {flow.steps.map((step, i) => (
            <span key={i} className="flex items-center gap-1">
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-white/60 font-mono whitespace-nowrap">
                {step}
              </span>
              {i < flow.steps.length - 1 && (
                <ArrowRight className="size-2.5 text-muted-foreground" />
              )}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ---- Sitemap Node Renderer (Recursive) ----

function SitemapNodeRenderer({
  node, depth, isLast, isRoot,
}: {
  node: SitemapNode;
  depth: number;
  isLast: boolean;
  isRoot: boolean;
}) {
  const hasChildren = node.children && node.children.length > 0;
  const statusColor = node.status === "success" ? "text-emerald-400" : node.status === "error" ? "text-rose-400" : "text-muted-foreground";

  return (
    <div>
      <div className="flex items-center gap-1.5 py-0.5">
        {/* Indent lines */}
        {!isRoot && (
          <span className="text-muted-foreground select-none shrink-0" style={{ width: depth * 16 }}>
            {Array.from({ length: depth }).map((_, i) => (
              <span key={i} className="mr-3 text-white/10">│</span>
            ))}
          </span>
        )}
        {/* Tree branch connector */}
        {!isRoot && (
          <span className="text-muted-foreground shrink-0">
            {isLast ? "└──" : "├──"}
          </span>
        )}
        {/* Status dot */}
        <span className={cn("size-1.5 rounded-full shrink-0", statusColor)} />
        {/* Node name */}
        <span className={cn(
          "text-sm",
          depth === 0 ? "text-white font-semibold" : "text-white/80"
        )}>
          {node.name}
        </span>
        {/* URL suffix */}
        <span className="text-[10px] text-muted-foreground truncate max-w-[120px] ml-1 font-mono">
          {node.url?.split("/").pop() || ""}
        </span>
        {/* Role badge */}
        {node.role && node.role !== "Page" && (
          <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/5 text-muted-foreground border border-white/5 ml-1">
            {node.role}
          </span>
        )}
      </div>
      {/* Children */}
      {hasChildren && (
        <div>
          {node.children.map((child, i) => (
            <SitemapNodeRenderer
              key={child.url || i}
              node={child}
              depth={depth + 1}
              isLast={i === node.children.length - 1}
              isRoot={false}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ---- SEO Figure ----

function SEOFigure({ label, value, ok }: { label: string; value: string; ok: boolean }) {
  return (
    <div className="rounded-lg bg-white/[0.03] border border-white/5 p-2.5">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[10px] text-muted-foreground">{label}</span>
        {ok ? (
          <CheckCircle2 className="size-3 text-emerald-400" />
        ) : (
          <XCircle className="size-3 text-rose-400" />
        )}
      </div>
      <span className={cn("text-xs font-medium font-mono", ok ? "text-white/90" : "text-rose-300")}>
        {value}
      </span>
    </div>
  );
}

// ---- Lighthouse Score ----

function LighthouseScore({ label, score }: { label: string; score: number | null }) {
  const getColor = (s: number | null) => {
    if (s === null || s === undefined) return { text: "text-slate-400", bar: "bg-slate-500" };
    if (s >= 90) return { text: "text-emerald-400", bar: "bg-emerald-500" };
    if (s >= 50) return { text: "text-amber-400", bar: "bg-amber-500" };
    return { text: "text-rose-400", bar: "bg-rose-500" };
  };

  const c = getColor(score);

  return (
    <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className={cn("text-lg font-bold font-mono", c.text)}>
          {score !== null && score !== undefined ? score : "—"}
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all", c.bar)}
          style={{ width: score !== null && score !== undefined ? `${score}%` : "0%" }}
        />
      </div>
    </div>
  );
}

// ---- Metric Item for Lighthouse ----

function MetricItem({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="rounded-lg bg-white/[0.03] border border-white/5 p-2">
      <span className="text-[10px] text-muted-foreground block">{label}</span>
      <span className="text-xs font-mono text-white/80">{value || "—"}</span>
    </div>
  );
}

// ---- Element Badge ----

function EltBadge({ label, count, icon, color }: { label: string; count: number; icon: React.ReactNode; color: string }) {
  const colors: Record<string, string> = {
    violet: "text-violet-300 bg-violet-500/10",
    blue: "text-blue-300 bg-blue-500/10",
    emerald: "text-emerald-300 bg-emerald-500/10",
    rose: "text-rose-300 bg-rose-500/10",
    cyan: "text-cyan-300 bg-cyan-500/10",
    amber: "text-amber-300 bg-amber-500/10",
    orange: "text-orange-300 bg-orange-500/10",
  };

  return (
    <div className={cn("rounded-xl border border-white/5 p-3 flex items-center gap-3", colors[color])}>
      <span className="size-8 rounded-lg flex items-center justify-center bg-white/10">
        {icon}
      </span>
      <div>
        <span className="text-lg font-bold font-mono">{count}</span>
        <span className="text-xs text-muted-foreground block">{label}</span>
      </div>
    </div>
  );
}

// ---- Special Element ----

function SpecialElt({ label, count, icon }: { label: string; count: number; icon: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3 flex items-center gap-3">
      <span className={cn(
        "size-8 rounded-lg flex items-center justify-center",
        count > 0 ? "bg-violet-500/15 text-violet-300" : "bg-white/5 text-muted-foreground"
      )}>
        {icon}
      </span>
      <div>
        <span className="text-lg font-bold font-mono text-white">{count}</span>
        <span className="text-xs text-muted-foreground block">{label}</span>
      </div>
    </div>
  );
}
