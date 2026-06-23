"use client";

import { useMemo } from "react";
import {
  BrainCircuit,
  Shield,
  Gauge,
  Eye,
  Rocket,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Bug,
  Zap,
  Lock,
  BarChart3,
  FileText,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { BreadcrumbNav } from "@/components/layout/BreadcrumbNav";
import { MetricCard } from "@/components/qa/MetricCard";
import { TrendChart } from "@/components/qa/TrendChart";
import {
  MOCK_AI_METRICS,
  MOCK_AI_RECOMMENDATIONS,
  MOCK_PREDICTIVE_ALERTS,
  MOCK_TRENDS,
  MOCK_PROJECT_RISKS,
} from "@/data/mock-qa-data";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const severityColors: Record<string, string> = {
  high: "text-rose-400 bg-rose-500/10 border-rose-500/20",
  medium: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  low: "text-blue-400 bg-blue-500/10 border-blue-500/20",
};

const typeIcons: Record<string, typeof Bug> = {
  risk: AlertTriangle,
  bug: Bug,
  performance: Gauge,
  security: Shield,
  accessibility: Eye,
  regression: TrendingDown,
};

const typeLabels: Record<string, string> = {
  risk: "Risk Alert",
  bug: "Bug Alert",
  performance: "Performance",
  security: "Security",
  accessibility: "Accessibility",
  regression: "Regression",
};

export default function InsightsPage() {
  const metrics = MOCK_AI_METRICS;

  const scoreCards = useMemo(() => [
    { label: "Risk Score", value: metrics.riskScore, icon: AlertTriangle, color: metrics.riskScore > 60 ? "rose" : metrics.riskScore > 40 ? "amber" : "emerald", inverse: true },
    { label: "Health Score", value: metrics.healthScore, icon: HeartIcon, color: metrics.healthScore > 70 ? "emerald" : metrics.healthScore > 50 ? "amber" : "rose" },
    { label: "Security Score", value: metrics.securityScore, icon: Shield, color: metrics.securityScore > 70 ? "emerald" : metrics.securityScore > 50 ? "amber" : "rose" },
    { label: "Performance Score", value: metrics.performanceScore, icon: Gauge, color: metrics.performanceScore > 70 ? "emerald" : metrics.performanceScore > 50 ? "amber" : "rose" },
    { label: "Release Readiness", value: metrics.releaseReadiness, icon: Rocket, color: metrics.releaseReadiness > 70 ? "emerald" : metrics.releaseReadiness > 50 ? "amber" : "rose" },
  ], [metrics]);

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <BreadcrumbNav items={[{ label: "AI Insights" }]} showHome />

        <div>
          <h1 className="text-4xl font-bold flex items-center gap-3">
            <BrainCircuit className="size-8 text-emerald-400" />
            AI Insights
          </h1>
          <p className="text-muted-foreground mt-2">
            AI-powered QA intelligence hub — risk analysis, predictive alerts, and executive summaries.
          </p>
        </div>

        {/* Score Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {scoreCards.map((card) => (
            <div key={card.label} className="relative">
              <MetricCard
                label={card.label}
                value={`${card.value}%`}
                icon={<card.icon className="size-4" />}
                color={card.color as "emerald" | "amber" | "rose" | "violet" | "blue" | "cyan"}
              />
              <div className={cn(
                "absolute top-3 right-3 size-2 rounded-full",
                card.value > 70 ? "bg-emerald-400" : card.value > 50 ? "bg-amber-400" : "bg-rose-400",
              )}>
                <span className={cn(
                  "absolute inset-0 rounded-full animate-ping opacity-50",
                  card.value > 70 ? "bg-emerald-400" : card.value > 50 ? "bg-amber-400" : "bg-rose-400",
                )} />
              </div>
            </div>
          ))}
        </div>

        {/* Trend Charts */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="glass rounded-2xl p-5 border border-white/[0.06]">
            <div className="flex items-center gap-2 mb-4">
              <Bug className="size-4 text-rose-400" />
              <h3 className="text-sm font-semibold text-white/60">Issue Trends</h3>
            </div>
            <TrendChart data={MOCK_TRENDS.issues} color="#f43f5e" height={180} />
          </div>
          <div className="glass rounded-2xl p-5 border border-white/[0.06]">
            <div className="flex items-center gap-2 mb-4">
              <Gauge className="size-4 text-emerald-400" />
              <h3 className="text-sm font-semibold text-white/60">Performance Trends</h3>
            </div>
            <TrendChart data={MOCK_TRENDS.performance} color="#34d399" height={180} />
          </div>
          <div className="glass rounded-2xl p-5 border border-white/[0.06]">
            <div className="flex items-center gap-2 mb-4">
              <Lock className="size-4 text-blue-400" />
              <h3 className="text-sm font-semibold text-white/60">Security Trends</h3>
            </div>
            <TrendChart data={MOCK_TRENDS.security} color="#60a5fa" height={180} />
          </div>
          <div className="glass rounded-2xl p-5 border border-white/[0.06]">
            <div className="flex items-center gap-2 mb-4">
              <Rocket className="size-4 text-violet-400" />
              <h3 className="text-sm font-semibold text-white/60">Release Trends</h3>
            </div>
            <TrendChart data={MOCK_TRENDS.release} color="#a78bfa" height={180} />
          </div>
        </div>

        {/* AI Recommendations */}
        <div>
          <h2 className="text-lg font-bold text-white/80 mb-4 flex items-center gap-2">
            <BrainCircuit className="size-5 text-emerald-400" />
            AI Recommendations
          </h2>
          <div className="space-y-3">
            {MOCK_AI_RECOMMENDATIONS.map((rec) => {
              const Icon = typeIcons[rec.type] || Bug;
              return (
                <motion.div
                  key={rec.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass rounded-2xl p-4 border border-white/[0.06] hover:border-white/[0.10] transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      "size-10 rounded-xl flex items-center justify-center shrink-0",
                      rec.severity === "high" ? "bg-rose-500/15" : rec.severity === "medium" ? "bg-amber-500/15" : "bg-blue-500/15",
                    )}>
                      <Icon className={cn(
                        "size-5",
                        rec.severity === "high" ? "text-rose-400" : rec.severity === "medium" ? "text-amber-400" : "text-blue-400",
                      )} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className={cn(
                          "inline-flex items-center px-2 py-0.5 rounded-lg text-[9px] font-semibold uppercase tracking-wider border",
                          severityColors[rec.severity],
                        )}>
                          {typeLabels[rec.type]}
                        </span>
                        <span className="text-[11px] text-white/30">{rec.projectName}</span>
                      </div>
                      <p className="text-sm text-white/70 leading-relaxed">{rec.message}</p>
                      <p className="text-[11px] text-white/20 mt-1">{new Date(rec.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Predictive QA */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div>
            <h2 className="text-lg font-bold text-white/80 mb-4 flex items-center gap-2">
              <Zap className="size-5 text-amber-400" />
              Predictive QA — Risk Forecast
            </h2>
            <div className="space-y-3">
              {MOCK_PREDICTIVE_ALERTS.map((alert) => (
                <motion.div
                  key={alert.area}
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="glass rounded-2xl p-4 border border-white/[0.06]"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "size-2.5 rounded-full",
                        alert.risk === "high" ? "bg-rose-400" : alert.risk === "medium" ? "bg-amber-400" : "bg-emerald-400",
                      )} />
                      <span className="text-sm font-semibold text-white/80">{alert.area}</span>
                    </div>
                    <span className={cn(
                      "text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-lg",
                      alert.risk === "high" ? "text-rose-400 bg-rose-500/10" : alert.risk === "medium" ? "text-amber-400 bg-amber-500/10" : "text-emerald-400 bg-emerald-500/10",
                    )}>
                      {alert.risk} risk
                    </span>
                  </div>
                  <p className="text-sm text-white/50 mb-2">{alert.description}</p>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          alert.probability > 70 ? "bg-rose-400" : alert.probability > 50 ? "bg-amber-400" : "bg-emerald-400",
                        )}
                        style={{ width: `${alert.probability}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono text-white/40 w-10 text-right">{alert.probability}%</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white/80 mb-4 flex items-center gap-2">
              <BarChart3 className="size-5 text-violet-400" />
              Project Risk Analysis
            </h2>
            <div className="space-y-3">
              {MOCK_PROJECT_RISKS.map((project) => (
                <motion.div
                  key={project.projectName}
                  initial={{ opacity: 0, x: 4 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="glass rounded-2xl p-4 border border-white/[0.06]"
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-white/80">{project.projectName}</h3>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-white/30">Risk Score</span>
                      <span className={cn(
                        "text-lg font-bold",
                        project.riskScore > 70 ? "text-rose-400" : project.riskScore > 50 ? "text-amber-400" : "text-emerald-400",
                      )}>
                        {project.riskScore}
                      </span>
                    </div>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden mb-3">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-500",
                        project.riskScore > 70 ? "bg-rose-400" : project.riskScore > 50 ? "bg-amber-400" : "bg-emerald-400",
                      )}
                      style={{ width: `${project.riskScore}%` }}
                    />
                  </div>
                  <div className="space-y-1.5">
                    {project.topIssues.map((issue, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-white/50">
                        <AlertTriangle className="size-3 text-rose-400/70 shrink-0" />
                        <span>{issue}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Executive Summary */}
        <div className="glass rounded-2xl p-6 border border-violet-500/10 bg-gradient-to-br from-violet-500/[0.04] to-transparent">
          <div className="flex items-center gap-3 mb-5">
            <div className="size-12 rounded-2xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 flex items-center justify-center">
              <FileText className="size-6 text-violet-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white/80">Executive Summary</h3>
              <p className="text-xs text-white/40">AI-generated management report — {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-white/70">
                <AlertTriangle className="size-4 text-rose-400" />
                <span>Overall risk score elevated at <strong className="text-rose-400">{metrics.riskScore}%</strong> — primarily driven by E-Commerce Platform issues.</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-white/70">
                <Gauge className="size-4 text-amber-400" />
                <span>Performance score declined to <strong className="text-amber-400">{metrics.performanceScore}%</strong> — checkout page response time increased 32%.</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-white/70">
                <Shield className="size-4 text-emerald-400" />
                <span>Security posture stable at <strong className="text-emerald-400">{metrics.securityScore}%</strong> — 2 moderate vulnerabilities detected in dependencies.</span>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-white/70">
                <Rocket className="size-4 text-amber-400" />
                <span>Release readiness at <strong className="text-amber-400">{metrics.releaseReadiness}%</strong> — Integration Service v3.0.0 blocked by unresolved security issues.</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-white/70">
                <Eye className="size-4 text-amber-400" />
                <span>Accessibility compliance declined — Analytics Dashboard dropped from 78 to 62 in this release cycle.</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-white/70">
                <BrainCircuit className="size-4 text-emerald-400" />
                <span>AI recommends: prioritize login authentication fix, checkout price calculation, and Safari rendering before next release.</span>
              </div>
            </div>
          </div>
          <div className="mt-5 pt-5 border-t border-violet-500/10 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-white/30">
              <BrainCircuit className="size-3.5" />
              Auto-generated by TestPilot AI Engine
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-semibold hover:bg-violet-500/15 transition-all"
            >
              <FileText className="size-3.5" />
              Download Report
            </motion.button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function HeartIcon(props: any) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  );
}
