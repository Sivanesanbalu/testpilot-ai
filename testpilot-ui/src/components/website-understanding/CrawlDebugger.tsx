"use client";

import { useState, useCallback } from "react";
import {
  Globe, Play, Loader2, ChevronDown, ChevronUp, Copy, Check,
  FileText, Bug, Ban, WifiOff, Shield, Target, Layers, Search,
  MapPin, Image, Link, FormInput, Table, Square, Type, Eye,
  ShoppingCart, CreditCard, LogIn, MessageSquare, Route
} from "lucide-react";
import { dashboardApi } from "@/lib/api";
import { cn } from "@/lib/utils";

// =========================================================================
// TYPES
// =========================================================================

interface CrawlSummary {
  url: string;
  status: number | string;
  pagesFound: number;
  linksFound: number;
  imagesFound: number;
  formsFound: number;
  buttonsFound: number;
  inputsFound: number;
  tablesFound: number;
}

interface ErrorDetails {
  message: string;
  statusCode: number | null;
  endpoint: string;
}

type ViewMode = "result" | "error" | "loading" | "idle";

// =========================================================================
// HELPERS
// =========================================================================

function extractSummary(data: any, requestedUrl: string): CrawlSummary {
  const coverage = data?.coverage_analytics || {};
  const elements = data?.element_discovery || {};

  return {
    url: data?.url || requestedUrl,
    status: data?.site_discovery?.pages?.[0]?.status_code ?? "N/A",
    pagesFound: coverage?.total_pages_discovered ?? data?.site_discovery?.total_pages ?? 0,
    linksFound: elements?.links?.count ?? 0,
    imagesFound: elements?.images?.count ?? 0,
    formsFound: elements?.forms?.count ?? 0,
    buttonsFound: elements?.buttons?.count ?? 0,
    inputsFound: elements?.inputs?.count ?? 0,
    tablesFound: elements?.tables?.count ?? 0,
  };
}

function safeVal(val: any, fallback = "Not detected from crawl"): string {
  if (val === null || val === undefined) return fallback;
  if (typeof val === "string" && (!val || val === "N/A" || val === "Unknown")) return fallback;
  if (typeof val === "number" && isNaN(val)) return fallback;
  return String(val);
}

function safeCount(val: any): number | null {
  if (val === null || val === undefined) return null;
  const n = Number(val);
  return isNaN(n) ? null : n;
}

// =========================================================================
// COMPONENT
// =========================================================================

export function CrawlDebugger({ initialUrl }: { initialUrl?: string }) {
  const [url, setUrl] = useState(initialUrl || "");
  const [mode, setMode] = useState<ViewMode>("idle");
  const [summary, setSummary] = useState<CrawlSummary | null>(null);
  const [rawData, setRawData] = useState<any>(null);
  const [errorDetails, setErrorDetails] = useState<ErrorDetails | null>(null);
  const [rawOpen, setRawOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleAnalyze = useCallback(async () => {
    const trimmed = url.trim();
    if (!trimmed) {
      setErrorDetails({
        message: "Please enter a valid URL",
        statusCode: null,
        endpoint: "N/A",
      });
      setMode("error");
      return;
    }

    const processedUrl = trimmed.match(/^https?:\/\//) ? trimmed : `https://${trimmed}`;

    setMode("loading");
    setSummary(null);
    setRawData(null);
    setErrorDetails(null);
    setRawOpen(false);

    try {
      const response = await dashboardApi.websiteUnderstanding(processedUrl);
      const data = response.data ?? response;
      setRawData(data);
      setSummary(extractSummary(data, processedUrl));
      setMode("result");
    } catch (err: any) {
      const statusCode = err?.response?.status ?? null;
      const message = String(err?.response?.data?.detail || err?.message || "Unknown error");
      const endpoint = `${err?.config?.baseURL || "http://127.0.0.1:8000"}${err?.config?.url || "/website-understanding"}?url=${encodeURIComponent(processedUrl)}`;
      setErrorDetails({ message, statusCode, endpoint });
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
      const text = typeof rawData === "string" ? rawData : JSON.stringify(rawData, null, 2);
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* fallback */ }
  };

  const statusBadge = (status: number | string) => {
    const s = typeof status === "number" ? status : NaN;
    if (isNaN(s)) return { label: String(status), color: "bg-slate-500/15 text-slate-300 border-slate-500/30" };
    if (s >= 200 && s < 300) return { label: `${s} OK`, color: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" };
    if (s >= 300 && s < 400) return { label: `${s} Redirect`, color: "bg-amber-500/15 text-amber-300 border-amber-500/30" };
    return { label: `${s} Error`, color: "bg-rose-500/15 text-rose-300 border-rose-500/30" };
  };

  // Derived data helpers
  const d = rawData || {};
  const qa = d.qa_summary || {};
  const wu = d.website_understanding || {};
  const seo = d.seo_analysis || {};
  const elements = d.element_discovery || {};
  const flows: any[] = d.critical_flows || [];
  const journeys: Record<string, any[]> = d.user_journeys || {};
  const coverage = d.coverage_analytics || {};
  const metadata = d.metadata || {};
  const siteDisc = d.site_discovery || {};

  return (
    <div className="space-y-6">
      {/* ========== URL INPUT ========== */}
      <div className="glass-strong rounded-2xl p-6 border-t-2 border-t-amber-500/50">
        <div className="flex items-start gap-3 mb-5">
          <div className="size-10 rounded-xl bg-linear-to-r from-amber-500 to-orange-600 flex items-center justify-center shrink-0">
            <Bug className="size-5 text-white" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">
              Crawl Debugger{" "}
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 font-medium ml-2 align-middle">
                RAW MODE
              </span>
            </h3>
            <p className="text-sm text-muted-foreground mt-0.5">
              Debug mode — calls <code className="text-amber-300 bg-amber-500/10 px-1 rounded text-xs font-mono">/website-understanding</code> and shows the exact API response with zero processing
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
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-muted-foreground focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20 transition-all text-sm font-mono"
              disabled={mode === "loading"}
            />
          </div>
          <button
            onClick={handleAnalyze}
            disabled={mode === "loading" || !url.trim()}
            className={cn(
              "px-6 py-3 rounded-xl font-semibold text-sm flex items-center gap-2 transition-all shrink-0",
              mode === "loading"
                ? "bg-amber-500/50 text-white/50 cursor-not-allowed"
                : "bg-linear-to-r from-amber-500 to-orange-600 text-white hover:brightness-110 active:scale-[0.98]"
            )}
          >
            {mode === "loading" ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Crawling...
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

      {/* ========== LOADING ========== */}
      {mode === "loading" && (
        <div className="glass rounded-2xl p-10">
          <div className="flex flex-col items-center justify-center gap-4">
            <Loader2 className="size-10 text-amber-400 animate-spin" />
            <div className="text-center">
              <p className="text-base font-semibold text-white">Calling /website-understanding...</p>
              <p className="text-sm text-muted-foreground mt-1">Waiting for the backend crawler to return raw data</p>
            </div>
            <div className="flex items-center gap-2 mt-4">
              <div className="flex gap-1">
                <span className="size-2 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="size-2 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="size-2 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========== ERROR ========== */}
      {mode === "error" && errorDetails && (
        <div className="glass rounded-2xl p-6 border-l-4 border-l-rose-500">
          <div className="flex items-start gap-3 mb-4">
            <Ban className="size-6 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-base font-semibold text-rose-300">Crawl Failed</p>
              <p className="text-sm text-rose-200/80 mt-1">{errorDetails.message}</p>
            </div>
          </div>
          <div className="space-y-2 ml-9">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground w-24 shrink-0">HTTP Status:</span>
              <span className={cn(
                "text-xs font-mono px-2 py-0.5 rounded border",
                errorDetails.statusCode
                  ? errorDetails.statusCode >= 400
                    ? "bg-rose-500/15 text-rose-300 border-rose-500/30"
                    : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                  : "bg-slate-500/15 text-slate-300 border-slate-500/30"
              )}>
                {errorDetails.statusCode ?? "No Response"}
              </span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-xs font-medium text-muted-foreground w-24 shrink-0 mt-0.5">Endpoint:</span>
              <code className="text-xs font-mono text-amber-300 bg-amber-500/10 px-2 py-1 rounded break-all flex-1">
                {errorDetails.endpoint}
              </code>
            </div>
            {!errorDetails.statusCode && (
              <div className="flex items-center gap-2 mt-2">
                <WifiOff className="size-3.5 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">No HTTP response received — the backend may be down or unreachable</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* PHASE 2 — DASHBOARD RESULT */}
      {/* =================================================================== */}
      {mode === "result" && summary && (
        <div className="space-y-6">

          {/* ---- 1. EXECUTIVE QA SUMMARY ---- */}
          <Section icon={<Shield className="size-4" />} title="Executive QA Summary" color="violet">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              <Field label="Website Type" value={safeVal(qa.website_type || wu.type)} />
              <Field label="Confidence Score" value={wu.confidence != null ? `${wu.confidence}%` : safeVal(qa.website_type)} />
              <Field label="Primary Objective" value={safeVal(d.primary_business_objective)} />
              <Field label="Domain" value={safeVal(d.url || metadata.domain)} />
              <Field
                label="Crawl Status"
                value={coverage.crawl_quality
                  ? coverage.crawl_quality === "full"
                    ? "Full Crawl"
                    : coverage.crawl_quality === "limited"
                      ? "Limited (bot protection)"
                      : "Partial"
                  : "Not detected from crawl"
                }
                badge={coverage.crawl_quality === "full" ? "emerald" : coverage.crawl_quality === "limited" ? "amber" : coverage.crawl_quality ? "rose" : undefined}
              />
            </div>
          </Section>

          {/* ---- 2. WEBSITE TYPE DETECTION ---- */}
          <Section icon={<Target className="size-4" />} title="Website Type Detection" color="emerald">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <Field
                label="Detected Category"
                value={safeVal(wu.type)}
              />
              <Field
                label="Confidence"
                value={wu.confidence != null ? `${wu.confidence}%` : "Not detected from crawl"}
              />
              {wu.detected_categories && Object.keys(wu.detected_categories).length > 0 && (
                <div className="col-span-2 md:col-span-1">
                  <span className="text-xs font-medium text-muted-foreground block mb-1.5">Category Scores</span>
                  <div className="space-y-1">
                    {Object.entries(wu.detected_categories as Record<string, number>).map(([cat, score]) => (
                      <div key={cat} className="flex items-center justify-between gap-2">
                        <span className="text-xs text-white/70 truncate">{cat}</span>
                        <span className="text-xs font-mono text-amber-300 shrink-0">{score}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Section>

          {/* ---- 3. SMART ELEMENT DISCOVERY ---- */}
          <Section icon={<Layers className="size-4" />} title="Smart Element Discovery" color="blue">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              <EltCard label="Forms" value={safeCount(elements.forms?.count)} icon={<FormInput className="size-4" />} color="violet" />
              <EltCard label="Links" value={safeCount(elements.links?.count)} icon={<Link className="size-4" />} color="blue" />
              <EltCard label="Images" value={safeCount(elements.images?.count)} icon={<Image className="size-4" />} color="emerald" />
              <EltCard label="Buttons" value={safeCount(elements.buttons?.count)} icon={<Square className="size-4" />} color="rose" />
              <EltCard label="Inputs" value={safeCount(elements.inputs?.count)} icon={<Type className="size-4" />} color="cyan" />
              <EltCard label="Tables" value={safeCount(elements.tables?.count)} icon={<Table className="size-4" />} color="amber" />
            </div>
          </Section>

          {/* ---- 4. SEO SUMMARY ---- */}
          <Section icon={<Search className="size-4" />} title="SEO Summary" color="cyan">
            <div className="space-y-3">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <Field label="Title" value={safeVal(seo.meta_title_present ? (metadata.title || "Present") : "Title tag missing")} />
                <Field label="Meta Description" value={seo.meta_description_present ? safeVal(seo.meta_description_present ? "Present" : "Not detected from crawl") : "Meta description missing"} />
                <Field label="H1 Count" value={safeCount(seo.h1_count) != null ? String(seo.h1_count) : "Not detected from crawl"} />
                <Field label="H2 Count" value={safeCount(seo.h2_count) != null ? String(seo.h2_count) : "Not detected from crawl"} />
              </div>
              <MissingMetadataWarnings seo={seo} />
            </div>
          </Section>

          {/* ---- 5. CRITICAL FLOW DETECTION ---- */}
          <Section icon={<MapPin className="size-4" />} title="Critical Flow Detection" color="rose">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              <FlowCard
                label="Authentication"
                icon={<LogIn className="size-4" />}
                detected={flows.some((f: any) => /auth|login|register|identity|sign.?in/i.test(f.name)) ||
                  elements.auth_forms > 0}
                detail={elements.auth_forms > 0 ? `${elements.auth_forms} auth form(s)` : undefined}
              />
              <FlowCard
                label="Search"
                icon={<Search className="size-4" />}
                detected={flows.some((f: any) => /search/i.test(f.name)) ||
                  elements.search_components > 0}
                detail={elements.search_components > 0 ? `${elements.search_components} search component(s)` : undefined}
              />
              <FlowCard
                label="Cart"
                icon={<ShoppingCart className="size-4" />}
                detected={flows.some((f: any) => /cart|basket/i.test(f.name))}
                detail={undefined}
              />
              <FlowCard
                label="Checkout"
                icon={<CreditCard className="size-4" />}
                detected={flows.some((f: any) => /checkout|purchase|transaction|payment/i.test(f.name)) ||
                  elements.payment_elements > 0}
                detail={elements.payment_elements > 0 ? `${elements.payment_elements} payment element(s)` : undefined}
              />
              <FlowCard
                label="Contact Form"
                icon={<MessageSquare className="size-4" />}
                detected={flows.some((f: any) => /contact|support|lead|demo/i.test(f.name)) ||
                  (elements.forms?.types || {}).Contact > 0}
                detail={(elements.forms?.types || {}).Contact ? `${(elements.forms?.types || {}).Contact} contact form(s)` : undefined}
              />
            </div>
            {flows.length > 0 && (
              <div className="mt-4 pt-3 border-t border-white/5">
                <span className="text-xs font-medium text-muted-foreground block mb-2">All Detected Flows</span>
                <div className="flex flex-wrap gap-2">
                  {flows.map((f: any, i: number) => (
                    <span key={i} className={cn(
                      "text-xs px-2 py-1 rounded-full border font-medium",
                      f.severity === "Critical"
                        ? "bg-rose-500/15 text-rose-300 border-rose-500/30"
                        : f.severity === "High"
                          ? "bg-orange-500/15 text-orange-300 border-orange-500/30"
                          : "bg-slate-500/15 text-slate-300 border-slate-500/30"
                    )}>
                      {f.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </Section>

          {/* ---- 6. USER JOURNEY DISCOVERY ---- */}
          <Section icon={<Route className="size-4" />} title="User Journey Discovery" color="amber">
            <div className="space-y-3">
              {Object.keys(journeys).length > 0 ? (
                Object.entries(journeys).map(([key, steps]: [string, any[]]) => (
                  <div key={key} className="rounded-xl bg-white/[0.03] border border-white/5 p-3">
                    <span className="text-xs font-semibold text-amber-300 uppercase tracking-wider block mb-2">
                      {key.replace(/_/g, " ")}
                    </span>
                    {steps.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {steps.map((step: any, si: number) => (
                          <span key={si} className="flex items-center gap-1">
                            <span className="text-xs px-2 py-1 rounded-md bg-white/5 text-white/80 font-mono truncate max-w-[160px]">
                              {step.step || step.role || step.url || `Step ${si + 1}`}
                            </span>
                            {si < steps.length - 1 && (
                              <ChevronDown className="size-3 text-muted-foreground -rotate-90 shrink-0" />
                            )}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">Not detected from crawl</span>
                    )}
                  </div>
                ))
              ) : (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Eye className="size-4" />
                  <span>Not detected from crawl</span>
                </div>
              )}

              {/* Fallback: build journeys from site_discovery pages */}
              {Object.keys(journeys).length === 0 && siteDisc.pages && siteDisc.pages.length > 1 && (
                <JourneyFromPages pages={siteDisc.pages} />
              )}
            </div>
          </Section>

          {/* ---- RAW CRAWL RESULT (kept at bottom) ---- */}
          <div className="glass rounded-2xl overflow-hidden">
            <div
              className="flex items-center justify-between p-4 cursor-pointer hover:bg-white/5 transition-colors border-b border-white/10"
              onClick={() => setRawOpen(!rawOpen)}
            >
              <div className="flex items-center gap-2">
                <FileText className="size-4 text-amber-400" />
                <span className="text-sm font-semibold text-white">Raw Crawl Result</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-medium">
                  Success
                </span>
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
              <div className="p-4 max-h-[700px] overflow-auto custom-scrollbar">
                <pre className="text-xs text-muted-foreground font-mono whitespace-pre-wrap leading-relaxed">
                  {JSON.stringify(rawData, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========== IDLE ========== */}
      {mode === "idle" && (
        <div className="glass rounded-2xl p-10">
          <div className="flex flex-col items-center justify-center gap-4">
            <Bug className="size-10 text-amber-400/60" />
            <div className="text-center">
              <p className="text-base font-semibold text-white/60">Enter a URL and click Analyze</p>
              <p className="text-sm text-muted-foreground/50 mt-1">
                The raw JSON from <code className="text-amber-300/60 bg-amber-500/5 px-1 rounded text-xs font-mono">/website-understanding</code> will appear here
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// SUB-COMPONENTS
// =========================================================================

/** Section wrapper with icon header */
function Section({
  icon, title, color, children,
}: {
  icon: React.ReactNode;
  title: string;
  color: "violet" | "emerald" | "blue" | "rose" | "amber" | "cyan";
  children: React.ReactNode;
}) {
  const borderColors: Record<string, string> = {
    violet: "border-l-violet-500/40",
    emerald: "border-l-emerald-500/40",
    blue: "border-l-blue-500/40",
    rose: "border-l-rose-500/40",
    amber: "border-l-amber-500/40",
    cyan: "border-l-cyan-500/40",
  };
  const iconBgs: Record<string, string> = {
    violet: "bg-violet-500/15 text-violet-300",
    emerald: "bg-emerald-500/15 text-emerald-300",
    blue: "bg-blue-500/15 text-blue-300",
    rose: "bg-rose-500/15 text-rose-300",
    amber: "bg-amber-500/15 text-amber-300",
    cyan: "bg-cyan-500/15 text-cyan-300",
  };

  return (
    <div className={cn("glass rounded-2xl p-5 border-l-4", borderColors[color])}>
      <div className="flex items-center gap-2 mb-4">
        <span className={cn("size-7 rounded-lg flex items-center justify-center", iconBgs[color])}>
          {icon}
        </span>
        <span className="text-sm font-semibold text-white">{title}</span>
      </div>
      {children}
    </div>
  );
}

/** Simple key-value field */
function Field({ label, value, badge }: { label: string; value: string; badge?: "emerald" | "amber" | "rose" }) {
  const badgeColors: Record<string, string> = {
    emerald: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    amber: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    rose: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  };
  return (
    <div>
      <span className="text-xs font-medium text-muted-foreground block mb-1">{label}</span>
      {badge ? (
        <span className={cn("text-xs font-medium px-2 py-1 rounded border inline-block", badgeColors[badge])}>{value}</span>
      ) : (
        <span className="text-sm text-white/90 font-medium">{value}</span>
      )}
    </div>
  );
}

/** Element count card for Smart Element Discovery */
function EltCard({ label, value, icon, color }: { label: string; value: number | null; icon: React.ReactNode; color: string }) {
  const colorBgs: Record<string, string> = {
    violet: "border-l-violet-500/25 text-violet-300 bg-violet-500/10",
    blue: "border-l-blue-500/25 text-blue-300 bg-blue-500/10",
    emerald: "border-l-emerald-500/25 text-emerald-300 bg-emerald-500/10",
    rose: "border-l-rose-500/25 text-rose-300 bg-rose-500/10",
    cyan: "border-l-cyan-500/25 text-cyan-300 bg-cyan-500/10",
    amber: "border-l-amber-500/25 text-amber-300 bg-amber-500/10",
  };
  return (
    <div className={cn("rounded-xl border-l-2 bg-white/[0.03] border border-white/5 p-3", colorBgs[color]?.split(" ")[0])}>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className={cn("size-6 rounded flex items-center justify-center text-xs", colorBgs[color]?.split(" ").slice(1).join(" "))}>
          {icon}
        </span>
      </div>
      <span className={cn("text-xl font-bold font-mono", colorBgs[color]?.split(" ")[2] || "text-white")}>
        {value !== null ? value.toLocaleString() : "—"}
      </span>
    </div>
  );
}

/** Flow detection card */
function FlowCard({ label, icon, detected, detail }: { label: string; icon: React.ReactNode; detected: boolean; detail?: string }) {
  return (
    <div className={cn(
      "rounded-xl border p-3",
      detected
        ? "bg-emerald-500/5 border-emerald-500/25"
        : "bg-white/[0.02] border-white/5"
    )}>
      <div className="flex items-center justify-between mb-1.5">
        <span className={cn("size-6 rounded flex items-center justify-center text-xs", detected ? "bg-emerald-500/15 text-emerald-300" : "bg-white/5 text-muted-foreground")}>
          {icon}
        </span>
        <span className={cn(
          "text-[10px] font-semibold px-1.5 py-0.5 rounded",
          detected
            ? "bg-emerald-500/15 text-emerald-300"
            : "bg-slate-500/15 text-slate-400"
        )}>
          {detected ? "Detected" : "Not detected"}
        </span>
      </div>
      <span className="text-xs text-white/80 font-medium block">{label}</span>
      {detail && <span className="text-[10px] text-muted-foreground mt-0.5 block">{detail}</span>}
    </div>
  );
}

/** Missing metadata warnings for SEO section */
function MissingMetadataWarnings({ seo }: { seo: any }) {
  const issues: string[] = [];

  if (seo.meta_title_present === false) issues.push("Missing meta title tag");
  if (seo.meta_description_present === false) issues.push("Missing meta description");
  if (seo.h1_count != null && seo.h1_count === 0) issues.push("No H1 heading found");
  if (seo.h1_count != null && seo.h1_count > 1) issues.push(`Multiple H1 tags (${seo.h1_count}) — expected 1`);
  if (seo.canonical_url_present === false) issues.push("Canonical URL not set");
  if (seo.og_tags_present === false) issues.push("Open Graph tags missing");
  if (seo.robots_meta_tag === false) issues.push("Robots meta tag missing");
  if (seo.structured_data_present === false) issues.push("No structured data (JSON-LD) found");
  if (seo.images_missing_alt != null && seo.images_missing_alt > 0) issues.push(`${seo.images_missing_alt} image(s) missing alt text`);

  if (seo.critical_issues?.length) {
    issues.push(...seo.critical_issues.map((i: string) => `[Critical] ${i}`));
  }
  if (seo.warnings?.length) {
    issues.push(...seo.warnings.map((i: string) => `[Warning] ${i}`));
  }

  if (issues.length === 0) {
    return <span className="text-xs text-muted-foreground">No missing metadata issues detected</span>;
  }

  return (
    <div className="rounded-xl bg-rose-500/5 border border-rose-500/15 p-3">
      <span className="text-xs font-semibold text-rose-300 block mb-2">Missing Metadata Warnings ({issues.length})</span>
      <ul className="space-y-1">
        {issues.map((issue, i) => (
          <li key={i} className="text-xs text-rose-200/70 flex items-start gap-1.5">
            <span className="mt-0.5 size-1.5 rounded-full bg-rose-400/50 shrink-0" />
            {issue}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Build journey paths from site_discovery pages */
function JourneyFromPages({ pages }: { pages: any[] }) {
  const validPages = (pages || []).filter((p: any) => p.role && p.role !== "Error");
  if (validPages.length < 2) return null;

  // Group by role and show the path
  const roles = [...new Set(validPages.map((p: any) => p.role))];
  const topRoles = roles.slice(0, 5);

  return (
    <div className="space-y-2">
      <span className="text-xs text-muted-foreground block">Generated from discovered page structure:</span>
      <div className="flex flex-wrap items-center gap-1.5">
        {topRoles.map((role, i) => (
          <span key={i} className="flex items-center gap-1">
            <span className="text-xs px-2 py-1 rounded-md bg-amber-500/10 text-amber-300 font-mono">{role}</span>
            {i < topRoles.length - 1 && (
              <ChevronDown className="size-3 text-muted-foreground -rotate-90 shrink-0" />
            )}
          </span>
        ))}
      </div>
    </div>
  );
}
