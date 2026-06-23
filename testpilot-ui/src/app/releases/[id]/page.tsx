"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Rocket,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Shield,
  Gauge,
  Eye,
  FileText,
  Download,
  Ban,
  AlertOctagon,
  Users,
  BrainCircuit,
  ClipboardList,
  Calendar,
  FolderKanban,
  ArrowUpRight,
  Clock,
  ListChecks,
  BarChart3,
} from "lucide-react";
import type { Release, ReleaseDecision, ApprovalStatus, ReleaseChecklistItem } from "@/types/qa-platform";
import { MOCK_RELEASES } from "@/data/mock-qa-data";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { BreadcrumbNav } from "@/components/layout/BreadcrumbNav";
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

const checklistCategoryConfig: Record<string, { label: string; icon: typeof ListChecks }> = {
  functional: { label: "Functional", icon: ClipboardList },
  security: { label: "Security", icon: Shield },
  performance: { label: "Performance", icon: Gauge },
  accessibility: { label: "Accessibility", icon: Eye },
  regression: { label: "Regression", icon: ArrowUpRight },
  api: { label: "API", icon: BarChart3 },
};

const riskColors: Record<string, string> = {
  low: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  medium: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  high: "text-rose-400 bg-rose-500/10 border-rose-500/20",
};

function SectionCard({ title, icon: Icon, children }: { title: string; icon: typeof ListChecks; children: React.ReactNode }) {
  return (
    <div className="glass rounded-2xl p-5 border border-white/[0.06]">
      <div className="flex items-center gap-2.5 mb-4">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500/20 to-purple-500/20 flex items-center justify-center">
          <Icon className="size-4 text-violet-400" />
        </div>
        <h3 className="text-sm font-semibold text-white/80">{title}</h3>
      </div>
      {children}
    </div>
  );
}

export default function ReleaseDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const release = MOCK_RELEASES.find((r) => r.id === params.id);

  if (!release) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
            <Rocket className="size-7 text-white/30" />
          </div>
          <h1 className="text-xl font-semibold text-white/80">Release Not Found</h1>
          <p className="text-sm text-white/40">The release <span className="text-white/60 font-mono">{params.id}</span> does not exist.</p>
          <Link href="/releases" className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.06] text-sm text-white/70 transition-colors">
            <ArrowLeft className="size-4" />
            Back to Releases
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const DecisionIcon = decisionConfig[release.aiDecision].icon;

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <BreadcrumbNav items={[{ label: "Release Center", href: "/releases" }, { label: release.id }]} />

        {/* Top Bar */}
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="space-y-3">
            <button onClick={() => router.back()} className="inline-flex items-center gap-1.5 text-xs text-white/40 hover:text-white/70 transition-colors">
              <ArrowLeft className="size-3.5" />
              Back
            </button>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-xs font-mono font-medium text-white/30 tracking-wide bg-white/[0.04] px-2.5 py-1 rounded-lg border border-white/[0.06]">
                {release.id}
              </span>
              <h1 className="text-2xl font-bold text-white/90">{release.version}</h1>
              <span className="text-sm text-white/50">{release.projectName}</span>
            </div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border", decisionConfig[release.aiDecision].colors)}>
                <DecisionIcon className="size-3.5" />
                {decisionConfig[release.aiDecision].label}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border bg-white/[0.04] text-white/50 border-white/[0.08]">
                <Clock className="size-3.5" />
                {new Date(release.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/60 text-sm font-medium"
            >
              <Download className="size-4" />
              PDF Report
            </motion.button>
          </div>
        </div>

        {/* Readiness Banner */}
        <div className={cn(
          "glass rounded-2xl p-6 border",
          release.readinessScore >= 70 ? "border-emerald-500/20" : release.readinessScore >= 50 ? "border-amber-500/20" : "border-rose-500/20",
        )}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={cn(
                "size-16 rounded-2xl flex items-center justify-center",
                release.readinessScore >= 70 ? "bg-emerald-500/15" : release.readinessScore >= 50 ? "bg-amber-500/15" : "bg-rose-500/15",
              )}>
                <Rocket className={cn(
                  "size-8",
                  release.readinessScore >= 70 ? "text-emerald-400" : release.readinessScore >= 50 ? "text-amber-400" : "text-rose-400",
                )} />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-white/30 mb-1">Release Readiness Score</p>
                <p className={cn(
                  "text-4xl font-bold",
                  release.readinessScore >= 70 ? "text-emerald-400" : release.readinessScore >= 50 ? "text-amber-400" : "text-rose-400",
                )}>
                  {release.readinessScore}%
                </p>
              </div>
            </div>
            <div className="w-48 h-2 rounded-full bg-white/[0.06] overflow-hidden">
              <div
                className={cn("h-full rounded-full transition-all", release.readinessScore >= 70 ? "bg-emerald-400" : release.readinessScore >= 50 ? "bg-amber-400" : "bg-rose-400")}
                style={{ width: `${release.readinessScore}%` }}
              />
            </div>
          </div>
        </div>

        {/* Status Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {(["securityStatus", "performanceStatus", "accessibilityStatus"] as const).map((key) => {
            const status = release[key];
            const label = key.replace("Status", "").replace(/([A-Z])/g, " $1").trim();
            const icons = { securityStatus: Shield, performanceStatus: Gauge, accessibilityStatus: Eye };
            const Icon = icons[key];
            return (
              <div key={key} className="glass rounded-2xl p-4 border border-white/[0.06] flex items-center gap-3">
                <div className={cn("size-10 rounded-xl flex items-center justify-center", status === "passed" ? "bg-emerald-500/15" : status === "failed" ? "bg-rose-500/15" : "bg-amber-500/15")}>
                  <Icon className={cn("size-5", status === "passed" ? "text-emerald-400" : status === "failed" ? "text-rose-400" : "text-amber-400")} />
                </div>
                <div>
                  <p className="text-xs text-white/30">{label}</p>
                  <p className={cn("text-sm font-semibold", status === "passed" ? "text-emerald-400" : status === "failed" ? "text-rose-400" : "text-amber-400")}>
                    {status === "passed" ? "Passed" : status === "failed" ? "Failed" : "Pending"}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <SectionCard title="Passed Tests" icon={CheckCircle2}>
            <p className="text-3xl font-bold text-emerald-400">{release.passedTests}</p>
            <p className="text-xs text-white/30 mt-1">of {release.passedTests + release.failedTests} total</p>
          </SectionCard>
          <SectionCard title="Failed Tests" icon={XCircle}>
            <p className="text-3xl font-bold text-rose-400">{release.failedTests}</p>
            <p className="text-xs text-white/30 mt-1">needs attention</p>
          </SectionCard>
          <SectionCard title="Critical Issues" icon={AlertOctagon}>
            <p className="text-3xl font-bold text-rose-400">{release.criticalIssues}</p>
            <p className="text-xs text-white/30 mt-1">blocking release</p>
          </SectionCard>
          <SectionCard title="Known Risks" icon={AlertTriangle}>
            <p className="text-3xl font-bold text-amber-400">{release.knownRisks.length}</p>
            <p className="text-xs text-white/30 mt-1">documented</p>
          </SectionCard>
        </div>

        {/* Known Risks */}
        <SectionCard title="Known Risks" icon={AlertTriangle}>
          <div className="space-y-2">
            {release.knownRisks.map((risk, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.04]">
                <AlertTriangle className="size-4 text-amber-400 shrink-0 mt-0.5" />
                <span className="text-sm text-white/60">{risk}</span>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Release Checklist */}
        <SectionCard title="Release Checklist" icon={ListChecks}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {release.checklist.map((item) => {
              const CatConfig = checklistCategoryConfig[item.category];
              const CatIcon = CatConfig?.icon || ListChecks;
              return (
                <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.04]">
                  <div className={cn("size-8 rounded-lg flex items-center justify-center shrink-0", item.status === "passed" ? "bg-emerald-500/15" : item.status === "failed" ? "bg-rose-500/15" : "bg-amber-500/15")}>
                    <CatIcon className={cn("size-4", item.status === "passed" ? "text-emerald-400" : item.status === "failed" ? "text-rose-400" : "text-amber-400")} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white/70 truncate">{item.label}</p>
                    <p className="text-[10px] text-white/30">{CatConfig?.label || item.category}</p>
                  </div>
                  <span className={cn("shrink-0 text-xs font-semibold", item.status === "passed" ? "text-emerald-400" : item.status === "failed" ? "text-rose-400" : "text-amber-400")}>
                    {item.status === "passed" ? "✓" : item.status === "failed" ? "✗" : "..."}
                  </span>
                </div>
              );
            })}
          </div>
        </SectionCard>

        {/* Risk Analysis */}
        <SectionCard title="Risk Analysis" icon={AlertOctagon}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {([
              { label: "Security Risk", value: release.securityRisk },
              { label: "Performance Risk", value: release.performanceRisk },
              { label: "Business Risk", value: release.businessRisk },
            ] as const).map((risk) => (
              <div key={risk.label} className="glass rounded-xl p-4 border border-white/[0.06] text-center">
                <p className="text-xs text-white/30 mb-2">{risk.label}</p>
                <span className={cn("inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold border", riskColors[risk.value])}>
                  {risk.value === "high" ? <AlertTriangle className="size-4" /> : risk.value === "medium" ? <AlertOctagon className="size-4" /> : <CheckCircle2 className="size-4" />}
                  {risk.value.charAt(0).toUpperCase() + risk.value.slice(1)}
                </span>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Approval Dashboard */}
        <SectionCard title="Approval Dashboard" icon={Users}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {([
              { label: "QA Status", value: release.qaStatus },
              { label: "Developer Status", value: release.developerStatus },
              { label: "AI Recommendation", value: release.aiDecision },
            ] as const).map((approval) => {
              type IconType = React.ComponentType<{ className?: string }>;
              let config: { label: string; colors: string };
              let Icon: IconType;

              if (approval.value === "approved" || approval.value === "rejected" || approval.value === "pending") {
                config = approvalConfig[approval.value];
                Icon = Users;
              } else {
                config = decisionConfig[approval.value];
                Icon = BrainCircuit;
              }

              return (
                <div key={approval.label} className="glass rounded-xl p-4 border border-white/[0.06]">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="size-8 rounded-lg bg-white/[0.04] flex items-center justify-center">
                      <Icon className="size-4 text-white/40" />
                    </div>
                    <p className="text-xs font-medium text-white/40">{approval.label}</p>
                  </div>
                  <span className={cn("inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border", config.colors)}>
                    {config.label}
                  </span>
                </div>
              );
            })}
          </div>
        </SectionCard>

        {/* Download Section */}
        <div className="glass rounded-2xl p-5 border border-violet-500/10 bg-gradient-to-br from-violet-500/[0.03] to-transparent">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 flex items-center justify-center">
                <FileText className="size-5 text-violet-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white/80">Downloadable Reports</p>
                <p className="text-xs text-white/30">Executive PDF • Technical PDF • QA Report</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/60 text-sm font-medium"
              >
                <Download className="size-4" />
                Executive PDF
              </motion.button>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/60 text-sm font-medium"
              >
                <Download className="size-4" />
                Technical PDF
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
