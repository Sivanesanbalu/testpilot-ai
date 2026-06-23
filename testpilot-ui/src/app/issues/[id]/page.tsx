"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Bug,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  FileText,
  Terminal,
  Network,
  Wrench,
  Calendar,
  Globe,
  FolderKanban,
} from "lucide-react";
import type { IssueSeverity, IssueStatus } from "@/types/qa-platform";
import { MOCK_ISSUES } from "@/data/mock-qa-data";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { BreadcrumbNav } from "@/components/layout/BreadcrumbNav";
import { cn } from "@/lib/utils";

// ─── Severity Badge ──────────────────────────────────────
const severityConfig: Record<IssueSeverity, { label: string; icon: typeof Bug; colors: string }> = {
  critical: {
    label: "Critical",
    icon: AlertTriangle,
    colors: "bg-red-500/10 text-red-400 border-red-500/25",
  },
  high: {
    label: "High",
    icon: AlertTriangle,
    colors: "bg-orange-500/10 text-orange-400 border-orange-500/25",
  },
  medium: {
    label: "Medium",
    icon: Bug,
    colors: "bg-yellow-500/10 text-yellow-400 border-yellow-500/25",
  },
  low: {
    label: "Low",
    icon: Bug,
    colors: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25",
  },
};

// ─── Status Badge ────────────────────────────────────────
const statusConfig: Record<IssueStatus, { label: string; colors: string }> = {
  open: {
    label: "Open",
    colors: "bg-red-500/10 text-red-400 border-red-500/25",
  },
  in_progress: {
    label: "In Progress",
    colors: "bg-blue-500/10 text-blue-400 border-blue-500/25",
  },
  testing: {
    label: "Testing",
    colors: "bg-purple-500/10 text-purple-400 border-purple-500/25",
  },
  resolved: {
    label: "Resolved",
    colors: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25",
  },
  closed: {
    label: "Closed",
    colors: "bg-white/5 text-white/50 border-white/10",
  },
};

// ─── Utility ─────────────────────────────────────────────
function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ─── Section Card Wrapper ────────────────────────────────
function SectionCard({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Bug;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="glass rounded-2xl p-5 border border-white/[0.06]">
      <div className="flex items-center gap-2.5 mb-4">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500/20 to-violet-500/20 flex items-center justify-center">
          <Icon className="size-4 text-purple-400" />
        </div>
        <h3 className="text-sm font-semibold text-white/80">{title}</h3>
      </div>
      <div className="text-sm text-white/60 leading-relaxed">{children}</div>
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────
export default function IssueDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const issue = MOCK_ISSUES.find((i) => i.id === params.id);

  // ── Not Found ──────────────────────────────────────────
  if (!issue) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
            <Bug className="size-7 text-white/30" />
          </div>
          <h1 className="text-xl font-semibold text-white/80">Issue Not Found</h1>
          <p className="text-sm text-white/40">
            The issue with ID <span className="text-white/60 font-mono">{params.id}</span> does not exist.
          </p>
          <Link
            href="/issues"
            className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.06] text-sm text-white/70 transition-colors"
          >
            <ArrowLeft className="size-4" />
            Back to Issues
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const SeverityIcon = severityConfig[issue.severity].icon;

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* ── Breadcrumbs ─────────────────────────────── */}
        <BreadcrumbNav
          items={[
            { label: "Issues", href: "/issues" },
            { label: issue.id },
          ]}
        />

        {/* ── Top Bar ─────────────────────────────────── */}
        <div className="flex items-start justify-between flex-wrap gap-4">
          {/* Left */}
          <div className="space-y-3">
            <button
              onClick={() => router.back()}
              className="inline-flex items-center gap-1.5 text-xs text-white/40 hover:text-white/70 transition-colors"
            >
              <ArrowLeft className="size-3.5" />
              Back
            </button>

            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-xs font-mono font-medium text-white/30 tracking-wide bg-white/[0.04] px-2.5 py-1 rounded-lg border border-white/[0.06]">
                {issue.id}
              </span>
              <h1 className="text-xl lg:text-2xl font-bold text-white/90">
                {issue.title}
              </h1>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              {/* Severity Badge */}
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border",
                  severityConfig[issue.severity].colors,
                )}
              >
                <SeverityIcon className="size-3.5" />
                {severityConfig[issue.severity].label}
              </span>

              {/* Status Badge */}
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border",
                  statusConfig[issue.status].colors,
                )}
              >
                {issue.status === "resolved" || issue.status === "closed" ? (
                  <CheckCircle2 className="size-3.5" />
                ) : (
                  <div className="size-2 rounded-full bg-current animate-pulse" />
                )}
                {statusConfig[issue.status].label}
              </span>
            </div>
          </div>
        </div>

        {/* ── Meta Grid ────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="glass rounded-2xl p-4 border border-white/[0.06] space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs text-white/40">
              <FolderKanban className="size-3.5" />
              Project
            </div>
            <p className="text-sm font-medium text-white/70">{issue.projectName}</p>
          </div>

          <div className="glass rounded-2xl p-4 border border-white/[0.06] space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs text-white/40">
              <Globe className="size-3.5" />
              Affected URL
            </div>
            <p className="text-sm font-mono text-white/70 truncate">{issue.affectedUrl}</p>
          </div>

          <div className="glass rounded-2xl p-4 border border-white/[0.06] space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs text-white/40">
              <Calendar className="size-3.5" />
              Created
            </div>
            <p className="text-sm font-medium text-white/70">{formatDate(issue.createdAt)}</p>
          </div>

          <div className="glass rounded-2xl p-4 border border-white/[0.06] space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs text-white/40">
              <Calendar className="size-3.5" />
              Updated
            </div>
            <p className="text-sm font-medium text-white/70">{formatDate(issue.updatedAt)}</p>
          </div>
        </div>

        {/* ── Description ──────────────────────────────── */}
        <div className="glass rounded-2xl p-5 border border-white/[0.06] space-y-2.5">
          <h2 className="text-sm font-semibold text-white/80">Description</h2>
          <p className="text-sm text-white/60 leading-relaxed">{issue.description}</p>
        </div>

        {/* ── AI Bug Analysis ──────────────────────────── */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500/20 to-violet-500/20 flex items-center justify-center">
              <Lightbulb className="size-3.5 text-purple-400" />
            </div>
            <h2 className="text-base font-semibold text-white/80">AI Bug Analysis</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {issue.rootCause && (
              <SectionCard icon={Bug} title="Root Cause Analysis">
                <p>{issue.rootCause}</p>
              </SectionCard>
            )}

            {issue.possibleImpact && (
              <SectionCard icon={AlertTriangle} title="Possible Impact">
                <p>{issue.possibleImpact}</p>
              </SectionCard>
            )}

            {issue.recommendedFix && (
              <SectionCard icon={Wrench} title="Recommended Fix">
                <p>{issue.recommendedFix}</p>
              </SectionCard>
            )}

            {issue.developerSuggestions && issue.developerSuggestions.length > 0 && (
              <SectionCard icon={Lightbulb} title="Developer Suggestions">
                <ul className="space-y-2 list-disc list-inside">
                  {issue.developerSuggestions.map((s, i) => (
                    <li key={i} className="text-white/60">{s}</li>
                  ))}
                </ul>
              </SectionCard>
            )}

            {!issue.rootCause && !issue.possibleImpact && !issue.recommendedFix && (
              <div className="col-span-full text-center py-8 text-white/30 text-sm">
                No AI analysis available for this issue yet.
              </div>
            )}
          </div>
        </div>

        {/* ── Technical Details ─────────────────────────── */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500/20 to-violet-500/20 flex items-center justify-center">
              <FileText className="size-3.5 text-purple-400" />
            </div>
            <h2 className="text-base font-semibold text-white/80">Technical Details</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Reproduction Steps */}
            {issue.reproductionSteps && issue.reproductionSteps.length > 0 && (
              <div className="glass rounded-2xl p-5 border border-white/[0.06]">
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500/20 to-violet-500/20 flex items-center justify-center">
                    <Terminal className="size-4 text-purple-400" />
                  </div>
                  <h3 className="text-sm font-semibold text-white/80">Reproduction Steps</h3>
                </div>
                <ol className="space-y-2.5">
                  {issue.reproductionSteps.map((step, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-white/60">
                      <span className="shrink-0 w-5 h-5 rounded-full bg-white/[0.06] flex items-center justify-center text-xs font-medium text-white/40">
                        {i + 1}
                      </span>
                      <span className="pt-0.5">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Screenshots Placeholder */}
            <div className="glass rounded-2xl p-5 border border-white/[0.06]">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500/20 to-violet-500/20 flex items-center justify-center">
                  <FileText className="size-4 text-purple-400" />
                </div>
                <h3 className="text-sm font-semibold text-white/80">Screenshots</h3>
              </div>
              {issue.screenshots && issue.screenshots.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {issue.screenshots.map((src, i) => (
                    <div
                      key={i}
                      className="aspect-video rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-white/20 text-xs"
                    >
                      Screenshot {i + 1}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-white/20">
                  <FileText className="size-8 mb-2 opacity-40" />
                  <p className="text-xs">No screenshots attached</p>
                </div>
              )}
            </div>

            {/* Logs Placeholder */}
            <div className="glass rounded-2xl p-5 border border-white/[0.06]">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500/20 to-violet-500/20 flex items-center justify-center">
                  <Terminal className="size-4 text-purple-400" />
                </div>
                <h3 className="text-sm font-semibold text-white/80">Logs</h3>
              </div>
              {issue.logs && issue.logs.length > 0 ? (
                <pre className="bg-black/30 rounded-xl p-3 text-xs font-mono text-white/50 overflow-x-auto max-h-40">
                  {issue.logs.join("\n")}
                </pre>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-white/20">
                  <Terminal className="size-8 mb-2 opacity-40" />
                  <p className="text-xs">No logs available</p>
                </div>
              )}
            </div>

            {/* Network Requests */}
            <div className="glass rounded-2xl p-5 border border-white/[0.06]">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500/20 to-violet-500/20 flex items-center justify-center">
                  <Network className="size-4 text-purple-400" />
                </div>
                <h3 className="text-sm font-semibold text-white/80">Network Requests</h3>
              </div>
              {issue.networkRequests && issue.networkRequests.length > 0 ? (
                <ul className="space-y-2">
                  {issue.networkRequests.map((req, i) => (
                    <li
                      key={i}
                      className="flex items-center gap-2 text-sm text-white/60 font-mono bg-white/[0.03] rounded-lg px-3 py-2 border border-white/[0.04]"
                    >
                      <Network className="size-3.5 text-white/20 shrink-0" />
                      {req}
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-white/20">
                  <Network className="size-8 mb-2 opacity-40" />
                  <p className="text-xs">No network requests recorded</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Suggested Fixes ──────────────────────────── */}
        {issue.developerSuggestions && issue.developerSuggestions.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500/20 to-violet-500/20 flex items-center justify-center">
                <Wrench className="size-3.5 text-purple-400" />
              </div>
              <h2 className="text-base font-semibold text-white/80">Suggested Fixes</h2>
            </div>

            <div className="glass rounded-2xl p-5 border border-white/[0.06]">
              <ul className="space-y-3">
                {issue.developerSuggestions.map((suggestion, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.04]"
                  >
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500/15 to-violet-500/15 flex items-center justify-center shrink-0 mt-0.5">
                      <Lightbulb className="size-3.5 text-purple-400" />
                    </div>
                    <div>
                      <p className="text-sm text-white/70 font-medium">
                        Suggestion {i + 1}
                      </p>
                      <p className="text-sm text-white/50 mt-0.5">{suggestion}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}