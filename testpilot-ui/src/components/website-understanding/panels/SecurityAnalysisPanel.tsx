"use client";

import { useMemo } from "react";
import { Shield, Lock, Server, Cookie, AlertTriangle, CheckCircle2, XCircle, FileWarning, ExternalLink, AlertOctagon, Bug } from "lucide-react";
import type { SecurityAnalysis, SecurityHeader, CookieSecurity } from "../enterprise-types";
import { ScoreCard, EnterpriseSection, StatusBadge, SeverityDot, MetricBar } from "../enterprise-shared";
import { cn } from "@/lib/utils";

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  } catch {
    return dateStr;
  }
}

function SecurityHeaderRow({ header }: { header: SecurityHeader }) {
  return (
    <tr className="border-b border-white/5 last:border-b-0">
      <td className="py-2.5 pr-3">
        <div className="flex items-center gap-2">
          <SeverityDot severity={header.severity} />
          <span className="text-xs font-medium text-white/90">{header.name}</span>
        </div>
      </td>
      <td className="py-2.5 px-3">
        <StatusBadge status={header.present ? "pass" : "fail"} label={header.present ? "Present" : "Missing"} />
      </td>
      <td className="py-2.5 px-3">
        <StatusBadge status={header.severity} label={header.severity === "pass" ? "Pass" : header.severity === "warning" ? "Warning" : "Fail"} />
      </td>
      <td className="py-2.5 pl-3">
        <span className="text-[11px] text-muted-foreground line-clamp-2">{header.description}</span>
      </td>
    </tr>
  );
}

function CookieSecurityRow({ cookie }: { cookie: CookieSecurity }) {
  return (
    <tr className="border-b border-white/5 last:border-b-0">
      <td className="py-2.5 pr-3">
        <span className="text-xs font-medium text-white/90 font-mono">{cookie.name}</span>
      </td>
      <td className="py-2.5 px-2">
        <StatusBadge status={cookie.httpOnly ? "pass" : "fail"} label={cookie.httpOnly ? "Yes" : "No"} />
      </td>
      <td className="py-2.5 px-2">
        <StatusBadge status={cookie.secure ? "pass" : "fail"} label={cookie.secure ? "Yes" : "No"} />
      </td>
      <td className="py-2.5 px-2">
        <span className="text-[11px] text-muted-foreground font-mono">{cookie.sameSite || "—"}</span>
      </td>
      <td className="py-2.5 pl-2">
        <StatusBadge status={cookie.severity} label={cookie.severity === "pass" ? "Pass" : cookie.severity === "warning" ? "Warning" : "Fail"} />
      </td>
    </tr>
  );
}

export function SecurityAnalysisPanel({
  data,
  expanded,
  onToggle,
}: {
  data: SecurityAnalysis;
  expanded: boolean;
  onToggle: () => void;
}) {
  const breakdown = data.scoreBreakdown;

  const metricBars: { label: string; value: number; key: keyof typeof breakdown }[] = [
    { label: "HTTPS", value: breakdown.https, key: "https" },
    { label: "SSL", value: breakdown.ssl, key: "ssl" },
    { label: "HSTS", value: breakdown.hsts, key: "hsts" },
    { label: "CSP", value: breakdown.csp, key: "csp" },
    { label: "X-Frame-Options", value: breakdown.xFrameOptions, key: "xFrameOptions" },
    { label: "Security Headers", value: breakdown.securityHeaders, key: "securityHeaders" },
    { label: "Cookie Security", value: breakdown.cookieSecurity, key: "cookieSecurity" },
  ];

  const riskLevelColors: Record<string, string> = {
    low: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    medium: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    high: "text-orange-400 bg-orange-500/10 border-orange-500/20",
    critical: "text-rose-400 bg-rose-500/10 border-rose-500/20",
  };

  return (
    <EnterpriseSection
      icon={<Shield className="size-4" />}
      title="Security Audit"
      subtitle={`Risk Level: ${data.riskLevel} · ${data.detectedIssues.length} issues`}
      color="rose"
      expanded={expanded}
      onToggle={onToggle}
      badge={`${data.score}/100`}
    >
      <div className="space-y-6">
        {/* ── Score Gauge + Risk Level ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="sm:col-span-1">
            <ScoreCard label="Security Score" value={data.score} icon={<Shield className="size-4" />}
              subtitle={`${data.knownVulnerabilities.length} known vulnerabilities`} />
          </div>
          <div className="sm:col-span-1">
            <div className={cn("rounded-xl border p-4 flex flex-col items-center gap-2 h-full justify-center", riskLevelColors[data.riskLevel] || "bg-white/5")}>
              <AlertOctagon className={cn("size-8", data.riskLevel === "critical" ? "text-rose-400" : data.riskLevel === "high" ? "text-orange-400" : data.riskLevel === "medium" ? "text-amber-400" : "text-emerald-400")} />
              <span className={cn("text-lg font-bold capitalize", data.riskLevel === "critical" ? "text-rose-400" : data.riskLevel === "high" ? "text-orange-400" : data.riskLevel === "medium" ? "text-amber-400" : "text-emerald-400")}>{data.riskLevel}</span>
              <span className="text-[10px] text-muted-foreground">Risk Level</span>
            </div>
          </div>
          <div className="sm:col-span-2 space-y-3">
            <div className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Score Breakdown</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {metricBars.map((m) => (<MetricBar key={m.key} label={m.label} value={m.value} />))}
            </div>
          </div>
        </div>

        {/* ── Detected Issues ── */}
        {data.detectedIssues.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Bug className="size-4 text-rose-400" />
              <span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Detected Issues</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30">{data.detectedIssues.length}</span>
            </div>
            <div className="space-y-2">
              {data.detectedIssues.map((issue, idx) => (
                <div key={idx} className="rounded-xl bg-white/[0.02] border border-white/5 p-3 flex items-start gap-3 hover:bg-white/[0.04] transition-colors">
                  <SeverityDot severity={issue.severity} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-white/90">{issue.title}</span>
                      <StatusBadge status={issue.severity === "critical" ? "fail" : issue.severity === "high" ? "warning" : "partial"} label={issue.severity} />
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{issue.description}</p>
                    <div className="flex items-center gap-1.5 mt-1 text-[10px]">
                      <CheckCircle2 className="size-3 text-emerald-400" />
                      <span className="text-emerald-300/80">{issue.recommendation}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── HTTPS & SSL Status ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 space-y-3">
            <div className="flex items-center gap-2 text-white/80"><Lock className="size-3.5" /><span className="text-xs font-semibold">HTTPS Status</span></div>
            <div className="flex flex-wrap gap-3">
              <div className="flex items-center gap-2"><span className="text-[10px] text-muted-foreground">Detected</span><StatusBadge status={data.httpsDetected ? "pass" : "fail"} label={data.httpsDetected ? "Yes" : "No"} /></div>
              <div className="flex items-center gap-2"><span className="text-[10px] text-muted-foreground">Redirect</span><StatusBadge status={data.httpsRedirect ? "pass" : "fail"} label={data.httpsRedirect ? "Yes" : "No"} /></div>
              <div className="flex items-center gap-2"><span className="text-[10px] text-muted-foreground">Login Page</span><StatusBadge status={data.loginPageDetected ? "pass" : "warning"} label={data.loginPageDetected ? "Yes" : "No"} /></div>
              <div className="flex items-center gap-2"><span className="text-[10px] text-muted-foreground">Sensitive Forms</span><StatusBadge status={data.sensitiveFormDetected ? "warning" : "pass"} label={data.sensitiveFormDetected ? "Yes" : "No"} /></div>
            </div>
          </div>
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 space-y-3">
            <div className="flex items-center gap-2 text-white/80"><Server className="size-3.5" /><span className="text-xs font-semibold">SSL Certificate</span></div>
            <div className="space-y-2">
              <div className="flex items-center gap-2"><span className="text-[10px] text-muted-foreground">Valid</span><StatusBadge status={data.sslValid ? "pass" : "fail"} label={data.sslValid ? "Yes" : "No"} /></div>
              {data.sslIssuer && (<div className="text-[11px]"><span className="text-muted-foreground">Issuer: </span><span className="text-white/80">{data.sslIssuer}</span></div>)}
              {data.sslExpiry && (<div className="text-[11px]"><span className="text-muted-foreground">Expiry: </span><span className="text-white/80">{formatDate(data.sslExpiry)}</span></div>)}
              {data.sslDaysRemaining !== null && (<div className="text-[11px]"><span className="text-muted-foreground">Days remaining: </span><span className={cn("font-semibold", data.sslDaysRemaining > 30 ? "text-emerald-400" : data.sslDaysRemaining > 7 ? "text-amber-400" : "text-rose-400")}>{data.sslDaysRemaining}</span></div>)}
            </div>
          </div>
        </div>

        {/* ── HSTS, CSP, X-Frame-Options, X-Content-Type-Options ── */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 space-y-3">
            <div className="flex items-center gap-2 text-white/80"><Shield className="size-3.5" /><span className="text-xs font-semibold">HSTS</span></div>
            <StatusBadge status={data.hstsEnabled ? "pass" : "fail"} label={data.hstsEnabled ? "Enabled" : "Disabled"} />
            {data.hstsEnabled && data.hstsMaxAge !== null && <div className="text-[11px]"><span className="text-muted-foreground">Max-Age: </span><span className="text-white/80 font-mono">{data.hstsMaxAge.toLocaleString()}s</span></div>}
          </div>
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 space-y-3">
            <div className="flex items-center gap-2 text-white/80"><FileWarning className="size-3.5" /><span className="text-xs font-semibold">CSP</span></div>
            <div className="space-y-2">
              <StatusBadge status={data.cspEnabled ? "pass" : "fail"} label={data.cspEnabled ? "Enabled" : "Disabled"} />
              <StatusBadge status={data.cspStrictness === "strict" ? "pass" : data.cspStrictness === "partial" ? "warning" : "fail"} label={data.cspStrictness === "none" ? "None" : data.cspStrictness === "partial" ? "Partial" : "Strict"} />
            </div>
          </div>
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 space-y-3">
            <div className="flex items-center gap-2 text-white/80"><Shield className="size-3.5" /><span className="text-xs font-semibold">X-Frame-Options</span></div>
            <StatusBadge status={data.xFrameOptionsDetected ? "pass" : "fail"} label={data.xFrameOptionsDetected ? "Yes" : "No"} />
            {data.xFrameOptionsValue && <div className="text-[11px]"><span className="text-muted-foreground">Value: </span><span className="text-white/80 font-mono">{data.xFrameOptionsValue}</span></div>}
          </div>
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 space-y-3">
            <div className="flex items-center gap-2 text-white/80"><FileWarning className="size-3.5" /><span className="text-xs font-semibold">X-Content-Type</span></div>
            <StatusBadge status={data.xContentTypeOptionsDetected ? "pass" : "fail"} label={data.xContentTypeOptionsDetected ? "Yes" : "No"} />
            {data.xContentTypeOptionsValue && <div className="text-[11px]"><span className="text-muted-foreground">Value: </span><span className="text-white/80 font-mono">{data.xContentTypeOptionsValue}</span></div>}
          </div>
        </div>

        {/* ── CSRF Indicators ── */}
        {data.csrfIndicators.length > 0 && (
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4">
            <div className="flex items-center gap-2 mb-2"><Shield className="size-3.5 text-amber-300" /><span className="text-xs font-semibold text-white/80">CSRF Protection</span></div>
            <ul className="space-y-1">
              {data.csrfIndicators.map((indicator, idx) => (
                <li key={idx} className="flex items-start gap-2 text-[11px] text-white/70">
                  {indicator.includes('missing') ? <XCircle className="size-3.5 text-rose-400 shrink-0 mt-0.5" /> : <CheckCircle2 className="size-3.5 text-emerald-400 shrink-0 mt-0.5" />}
                  {indicator}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* ── Cookie Stats ── */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-lg bg-white/[0.02] border border-white/5 p-3 text-center">
            <span className="text-lg font-bold font-mono text-white">{data.cookieCount}</span>
            <span className="text-[10px] text-muted-foreground block">Total Cookies</span>
          </div>
          <div className="rounded-lg bg-white/[0.02] border border-white/5 p-3 text-center">
            <span className="text-lg font-bold font-mono text-emerald-400">{data.secureCookieCount}</span>
            <span className="text-[10px] text-muted-foreground block">Secure</span>
          </div>
          <div className="rounded-lg bg-white/[0.02] border border-white/5 p-3 text-center">
            <span className="text-lg font-bold font-mono text-amber-400">{data.httpOnlyCookieCount}</span>
            <span className="text-[10px] text-muted-foreground block">HttpOnly</span>
          </div>
        </div>

        {/* ── Security Headers Table ── */}
        <div className="rounded-xl bg-white/[0.03] border border-white/5 overflow-hidden">
          <div className="px-4 py-3 flex items-center gap-2 border-b border-white/5"><Shield className="size-3.5 text-rose-300" /><span className="text-xs font-semibold text-white/80">Security Headers</span></div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead><tr className="border-b border-white/5"><th className="py-2.5 px-4 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Header</th><th className="py-2.5 px-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Present</th><th className="py-2.5 px-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Severity</th><th className="py-2.5 pl-3 pr-4 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Description</th></tr></thead>
              <tbody className="divide-y divide-white/5">{data.securityHeaders.length > 0 ? data.securityHeaders.map((h) => <SecurityHeaderRow key={h.name} header={h} />) : <tr><td colSpan={4} className="py-6 text-center text-[11px] text-muted-foreground">No security header data available</td></tr>}</tbody>
            </table>
          </div>
        </div>

        {/* ── Cookie Security Table ── */}
        {data.cookieSecurity.length > 0 && (
          <div className="rounded-xl bg-white/[0.03] border border-white/5 overflow-hidden">
            <div className="px-4 py-3 border-b border-white/5 flex items-center gap-2"><Cookie className="size-3.5 text-amber-300" /><span className="text-xs font-semibold text-white/80">Cookie Security</span></div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead><tr className="border-b border-white/5"><th className="py-2.5 px-4 text-[10px] text-muted-foreground uppercase tracking-wider">Name</th><th className="py-2.5 px-2 text-[10px] text-muted-foreground uppercase tracking-wider">HttpOnly</th><th className="py-2.5 px-2 text-[10px] text-muted-foreground uppercase tracking-wider">Secure</th><th className="py-2.5 px-2 text-[10px] text-muted-foreground uppercase tracking-wider">SameSite</th><th className="py-2.5 pl-2 pr-4 text-[10px] text-muted-foreground uppercase tracking-wider">Severity</th></tr></thead>
                <tbody className="divide-y divide-white/5">{data.cookieSecurity.map((c) => <CookieSecurityRow key={c.name} cookie={c} />)}</tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Security Recommendations ── */}
        <div className="rounded-xl bg-white/[0.03] border border-white/5 overflow-hidden">
          <div className="px-4 py-3 flex items-center gap-2 border-b border-white/5"><FileWarning className="size-3.5 text-amber-300" /><span className="text-xs font-semibold text-white/80">Recommendations</span></div>
          <div className="p-4">
            {data.securityRecommendations.length > 0 ? (
              <ul className="space-y-2">{data.securityRecommendations.map((rec, i) => (<li key={i} className="flex items-start gap-2"><CheckCircle2 className="size-3.5 text-amber-400 shrink-0 mt-0.5" /><span className="text-[11px] text-white/70">{rec}</span></li>))}</ul>
            ) : (<div className="flex items-center gap-2 text-[11px] text-muted-foreground"><CheckCircle2 className="size-3.5 text-emerald-400" /><span>No recommendations at this time</span></div>)}
          </div>
        </div>
      </div>
    </EnterpriseSection>
  );
}

export default SecurityAnalysisPanel;
