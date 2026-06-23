"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Rocket,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Shield,
  Gauge,
  Eye,
  FileText,
  Download,
  Clock,
  ArrowUpRight,
  Ban,
  AlertOctagon,
  Users,
  BrainCircuit,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { BreadcrumbNav } from "@/components/layout/BreadcrumbNav";
import { MetricCard } from "@/components/qa/MetricCard";
import { FilterBar, type FilterGroup } from "@/components/qa/FilterBar";
import { MOCK_RELEASES } from "@/data/mock-qa-data";
import type { Release, ReleaseDecision, ApprovalStatus } from "@/types/qa-platform";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const decisionConfig: Record<ReleaseDecision, { label: string; icon: typeof Rocket; colors: string }> = {
  go: { label: "Go", icon: Rocket, colors: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25" },
  go_with_risk: { label: "Go With Risk", icon: AlertTriangle, colors: "bg-amber-500/10 text-amber-400 border-amber-500/25" },
  no_go: { label: "No Go", icon: Ban, colors: "bg-rose-500/10 text-rose-400 border-rose-500/25" },
};

const approvalConfig: Record<ApprovalStatus, { label: string; colors: string }> = {
  approved: { label: "Approved", colors: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25" },
  rejected: { label: "Rejected", colors: "bg-rose-500/10 text-rose-400 border-rose-500/25" },
  pending: { label: "Pending", colors: "bg-amber-500/10 text-amber-400 border-amber-500/25" },
};

const statusColors: Record<string, string> = {
  passed: "text-emerald-400",
  failed: "text-rose-400",
  pending: "text-amber-400",
};

const FILTER_GROUPS: FilterGroup[] = [
  { key: "project", label: "Project", options: [
    { label: "E-Commerce Platform", value: "E-Commerce Platform" },
    { label: "Analytics Dashboard", value: "Analytics Dashboard" },
    { label: "Integration Service", value: "Integration Service" },
  ]},
  { key: "decision", label: "AI Decision", options: [
    { label: "Go", value: "go" },
    { label: "Go With Risk", value: "go_with_risk" },
    { label: "No Go", value: "no_go" },
  ]},
  { key: "qaStatus", label: "QA Status", options: [
    { label: "Approved", value: "approved" },
    { label: "Rejected", value: "rejected" },
    { label: "Pending", value: "pending" },
  ]},
];

export default function ReleasesPage() {
  const router = useRouter();
  const [filters, setFilters] = useState<Record<string, string[]>>({});

  const filtered = useMemo(() => {
    return MOCK_RELEASES.filter((rel) => {
      if (filters.project?.length && !filters.project.includes(rel.projectName)) return false;
      if (filters.decision?.length && !filters.decision.includes(rel.aiDecision)) return false;
      if (filters.qaStatus?.length && !filters.qaStatus.includes(rel.qaStatus)) return false;
      return true;
    });
  }, [filters]);

  const avgReadiness = Math.round(MOCK_RELEASES.reduce((sum, r) => sum + r.readinessScore, 0) / MOCK_RELEASES.length);
  const totalCritical = MOCK_RELEASES.reduce((sum, r) => sum + r.openCriticalBugs, 0);
  const noGoCount = MOCK_RELEASES.filter((r) => r.aiDecision === "no_go").length;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <BreadcrumbNav items={[{ label: "Release Center" }]} showHome />

        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold flex items-center gap-3">
              <Rocket className="size-8 text-violet-400" />
              Release Center
            </h1>
            <p className="text-muted-foreground mt-2">
              Release readiness, Go/No-Go decisions, and AI-powered risk analysis.
            </p>
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <MetricCard label="Avg Readiness" value={`${avgReadiness}%`} icon={<Rocket className="size-4" />} color="violet" />
          <MetricCard label="Open Critical" value={totalCritical} icon={<AlertOctagon className="size-4" />} color="rose" />
          <MetricCard label="No Go Releases" value={noGoCount} icon={<Ban className="size-4" />} color="rose" trend={{ value: 33, isUp: true }} />
          <MetricCard label="Security OK" value={MOCK_RELEASES.filter((r) => r.securityStatus === "passed").length} icon={<Shield className="size-4" />} color="emerald" />
          <MetricCard label="Performance OK" value={MOCK_RELEASES.filter((r) => r.performanceStatus === "passed").length} icon={<Gauge className="size-4" />} color="amber" />
          <MetricCard label="Accessibility OK" value={MOCK_RELEASES.filter((r) => r.accessibilityStatus === "passed").length} icon={<Eye className="size-4" />} color="blue" />
        </div>

        {/* Filters */}
        <FilterBar
          groups={FILTER_GROUPS}
          values={filters}
          onChange={(key, vals) => setFilters((f) => ({ ...f, [key]: vals }))}
          onClear={() => setFilters({})}
        />

        {/* Release Cards */}
        <div className="space-y-4">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-white/30 text-sm">No releases match the current filters.</div>
          ) : (
            filtered.map((release) => {
              const DecisionIcon = decisionConfig[release.aiDecision].icon;
              return (
                <motion.div
                  key={release.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -2 }}
                  onClick={() => router.push(`/releases/${release.id}`)}
                  className="glass rounded-2xl p-5 border border-white/[0.06] hover:border-white/[0.12] transition-all cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs text-primary">{release.id}</span>
                        <span className="text-lg font-bold text-white/90">{release.version}</span>
                        <span className="text-sm text-white/50">{release.projectName}</span>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border", decisionConfig[release.aiDecision].colors)}>
                          <DecisionIcon className="size-3.5" />
                          {decisionConfig[release.aiDecision].label}
                        </span>
                        <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border", "bg-white/[0.04] text-white/50 border-white/[0.08]")}>
                          <Clock className="size-3.5" />
                          {new Date(release.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[10px] uppercase tracking-wider text-white/30 mb-1">Readiness</p>
                      <p className={cn("text-2xl font-bold", release.readinessScore >= 70 ? "text-emerald-400" : release.readinessScore >= 50 ? "text-amber-400" : "text-rose-400")}>
                        {release.readinessScore}%
                      </p>
                    </div>
                  </div>

                  {/* Status Bar */}
                  <div className="flex items-center gap-4 mb-4">
                    {(["securityStatus", "performanceStatus", "accessibilityStatus"] as const).map((key) => {
                      const status = release[key];
                      const label = key.replace("Status", "").replace(/([A-Z])/g, " $1").trim();
                      const icons = { securityStatus: Shield, performanceStatus: Gauge, accessibilityStatus: Eye };
                      const Icon = icons[key];
                      return (
                        <div key={key} className="flex items-center gap-1.5 text-xs">
                          <Icon className={cn("size-3.5", statusColors[status])} />
                          <span className="text-white/40">{label}</span>
                          <span className={cn("font-semibold", statusColors[status])}>
                            {status === "passed" ? "Passed" : status === "failed" ? "Failed" : "Pending"}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Test Results */}
                  <div className="flex items-center gap-6 text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 text-emerald-400" />
                      <span className="text-white/60">{release.passedTests} passed</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <XCircle className="size-4 text-rose-400" />
                      <span className="text-white/60">{release.failedTests} failed</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="size-4 text-amber-400" />
                      <span className="text-white/60">{release.criticalIssues} critical</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ArrowUpRight className="size-4 text-white/30" />
                      <span className="text-white/30">{release.knownRisks.length} known risks</span>
                    </div>
                  </div>

                  {/* Approval Row */}
                  <div className="flex items-center gap-3 mt-4 pt-4 border-t border-white/[0.04]">
                    <div className="flex items-center gap-1.5 text-xs">
                      <Users className="size-3 text-white/30" />
                      <span className="text-white/30">QA:</span>
                      <span className={cn("font-semibold", approvalConfig[release.qaStatus].colors.split(" ")[1])}>{approvalConfig[release.qaStatus].label}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs">
                      <Users className="size-3 text-white/30" />
                      <span className="text-white/30">Dev:</span>
                      <span className={cn("font-semibold", approvalConfig[release.developerStatus].colors.split(" ")[1])}>{approvalConfig[release.developerStatus].label}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs">
                      <BrainCircuit className="size-3 text-emerald-400" />
                      <span className="text-white/30">AI:</span>
                      <span className={cn("font-semibold", decisionConfig[release.aiDecision].colors.split(" ")[1])}>{decisionConfig[release.aiDecision].label}</span>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>

        {/* Checklist Summary */}
        <div className="glass rounded-2xl p-5 border border-white/[0.06]">
          <h3 className="text-sm font-semibold text-white/60 mb-4 flex items-center gap-2">
            <FileText className="size-4 text-violet-400" />
            Release Checklist Summary
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: "Functional Tests", count: MOCK_RELEASES[0].checklist.filter((c) => c.category === "functional" && c.status === "passed").length, total: MOCK_RELEASES[0].checklist.filter((c) => c.category === "functional").length },
              { label: "Security Tests", count: MOCK_RELEASES[0].checklist.filter((c) => c.category === "security" && c.status === "passed").length, total: MOCK_RELEASES[0].checklist.filter((c) => c.category === "security").length },
              { label: "Performance Tests", count: MOCK_RELEASES[0].checklist.filter((c) => c.category === "performance" && c.status === "passed").length, total: MOCK_RELEASES[0].checklist.filter((c) => c.category === "performance").length },
              { label: "Accessibility Tests", count: MOCK_RELEASES[0].checklist.filter((c) => c.category === "accessibility" && c.status === "passed").length, total: MOCK_RELEASES[0].checklist.filter((c) => c.category === "accessibility").length },
              { label: "Regression Tests", count: MOCK_RELEASES[0].checklist.filter((c) => c.category === "regression" && c.status === "passed").length, total: MOCK_RELEASES[0].checklist.filter((c) => c.category === "regression").length },
              { label: "API Tests", count: MOCK_RELEASES[0].checklist.filter((c) => c.category === "api" && c.status === "passed").length, total: MOCK_RELEASES[0].checklist.filter((c) => c.category === "api").length },
            ].map((item) => (
              <div key={item.label} className="glass rounded-xl p-3.5 border border-white/[0.06] text-center">
                <p className="text-lg font-bold text-white/80">{item.count}/{item.total}</p>
                <p className="text-[9px] uppercase tracking-wider text-white/30 mt-0.5">{item.label}</p>
                <div className="mt-2 h-1 rounded-full bg-white/[0.06] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                    style={{ width: `${item.total > 0 ? (item.count / item.total) * 100 : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
