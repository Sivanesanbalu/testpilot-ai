"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Bug, AlertTriangle, CheckCircle2, RotateCcw, TrendingUp, Clock } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { BreadcrumbNav } from "@/components/layout/BreadcrumbNav";
import { MetricCard } from "@/components/qa/MetricCard";
import { DataTable, type Column } from "@/components/qa/DataTable";
import { FilterBar, type FilterGroup } from "@/components/qa/FilterBar";
import { TrendChart } from "@/components/qa/TrendChart";
import { MOCK_ISSUES, MOCK_ISSUE_METRICS } from "@/data/mock-qa-data";
import type { Issue, IssueSeverity, IssueStatus } from "@/types/qa-platform";
import { cn } from "@/lib/utils";

const severityColors: Record<IssueSeverity, string> = { critical: "text-rose-400", high: "text-orange-400", medium: "text-amber-400", low: "text-blue-400" };
const statusColors: Record<IssueStatus, string> = { open: "text-rose-400", in_progress: "text-blue-400", testing: "text-amber-400", resolved: "text-emerald-400", closed: "text-white/30" };
const statusBg: Record<IssueStatus, string> = { open: "bg-rose-500/10 border-rose-500/20", in_progress: "bg-blue-500/10 border-blue-500/20", testing: "bg-amber-500/10 border-amber-500/20", resolved: "bg-emerald-500/10 border-emerald-500/20", closed: "bg-white/[0.04] border-white/[0.08]" };

const FILTER_GROUPS: FilterGroup[] = [
  { key: "severity", label: "Severity", options: [
    { label: "Critical", value: "critical" }, { label: "High", value: "high" }, { label: "Medium", value: "medium" }, { label: "Low", value: "low" },
  ]},
  { key: "status", label: "Status", options: [
    { label: "Open", value: "open" }, { label: "In Progress", value: "in_progress" }, { label: "Testing", value: "testing" }, { label: "Resolved", value: "resolved" }, { label: "Closed", value: "closed" },
  ]},
  { key: "project", label: "Project", options: [
    { label: "E-Commerce Platform", value: "E-Commerce Platform" }, { label: "Analytics Dashboard", value: "Analytics Dashboard" }, { label: "Integration Service", value: "Integration Service" },
  ]},
];

export default function IssuesPage() {
  const router = useRouter();
  const [filters, setFilters] = useState<Record<string, string[]>>({});

  const filtered = useMemo(() => {
    return MOCK_ISSUES.filter((issue) => {
      if (filters.severity?.length && !filters.severity.includes(issue.severity)) return false;
      if (filters.status?.length && !filters.status.includes(issue.status)) return false;
      if (filters.project?.length && !filters.project.includes(issue.projectName)) return false;
      return true;
    });
  }, [filters]);

  const metrics = MOCK_ISSUE_METRICS;

  const columns: Column<Issue>[] = [
    { key: "id", label: "ID", width: "90px", render: (i) => <span className="font-mono text-xs text-primary">{i.id}</span> },
    { key: "title", label: "Title", sortable: true, render: (i) => <span className="text-white/80 font-medium truncate max-w-[280px] block">{i.title}</span> },
    { key: "severity", label: "Severity", sortable: true, width: "100px", render: (i) => (
      <span className={cn("text-xs font-medium", severityColors[i.severity])}>{i.severity}</span>
    )},
    { key: "status", label: "Status", width: "120px", render: (i) => (
      <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-semibold uppercase tracking-wider border", statusBg[i.status], statusColors[i.status])}>
        {i.status === "open" && <AlertTriangle className="size-3" />}
        {i.status === "resolved" && <CheckCircle2 className="size-3" />}
        {i.status.replace("_", " ")}
      </span>
    )},
    { key: "projectName", label: "Project", sortable: true, render: (i) => <span className="text-white/50 text-xs">{i.projectName}</span> },
    { key: "createdAt", label: "Created", sortable: true, render: (i) => <span className="text-white/30 text-xs">{new Date(i.createdAt).toLocaleDateString()}</span> },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <BreadcrumbNav items={[{ label: "Issues" }]} showHome />

        <div>
          <h1 className="text-4xl font-bold flex items-center gap-3">
            <Bug className="size-8 text-rose-400" />
            Issues Center
          </h1>
          <p className="text-muted-foreground mt-2">Track, manage, and resolve bugs across all projects with AI-powered analysis.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <MetricCard label="Total Issues" value={metrics.total} icon={<Bug className="size-4" />} color="violet" />
          <MetricCard label="Open" value={metrics.open} icon={<AlertTriangle className="size-4" />} color="rose" trend={{ value: 12, isUp: true }} />
          <MetricCard label="Critical" value={metrics.critical} icon={<AlertTriangle className="size-4" />} color="rose" />
          <MetricCard label="Resolved" value={metrics.resolved} icon={<CheckCircle2 className="size-4" />} color="emerald" trend={{ value: 8, isUp: true }} />
          <MetricCard label="Reopened" value={metrics.reopened} icon={<RotateCcw className="size-4" />} color="amber" />
          <MetricCard label="Avg Resolution" value={`${metrics.avgResolutionTime}d`} icon={<Clock className="size-4" />} color="blue" />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="glass rounded-2xl p-5 border border-white/[0.06]">
            <h3 className="text-sm font-semibold text-white/60 mb-4 flex items-center gap-2">
              <TrendingUp className="size-4" /> Bug Trend
            </h3>
            <TrendChart data={metrics.trend.map(t => ({ date: t.date, value: t.count }))} color="#f43f5e" height={180} />
          </div>
          <div className="glass rounded-2xl p-5 border border-white/[0.06]">
            <h3 className="text-sm font-semibold text-white/60 mb-4">Metrics Overview</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-4 text-center">
                <p className="text-[10px] uppercase tracking-wider text-white/30 mb-1">Critical Bug Rate</p>
                <p className="text-3xl font-bold text-rose-400">{metrics.criticalBugRate}%</p>
              </div>
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-4 text-center">
                <p className="text-[10px] uppercase tracking-wider text-white/30 mb-1">Resolution Time</p>
                <p className="text-3xl font-bold text-emerald-400">{metrics.avgResolutionTime}d</p>
              </div>
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-4 text-center col-span-2">
                <p className="text-[10px] uppercase tracking-wider text-white/30 mb-1">Reopened Rate</p>
                <p className="text-3xl font-bold text-amber-400">{Math.round(metrics.reopened / metrics.total * 100)}%</p>
              </div>
            </div>
          </div>
        </div>

        <div>
          <FilterBar
            groups={FILTER_GROUPS}
            values={filters}
            onChange={(key, vals) => setFilters((f) => ({ ...f, [key]: vals }))}
            onClear={() => setFilters({})}
          />
        </div>

        <DataTable
          columns={columns}
          data={filtered}
          keyExtractor={(i) => i.id}
          onRowClick={(i) => router.push(`/issues/${i.id}`)}
          searchKeys={["title", "id", "affectedUrl"]}
          searchPlaceholder="Search by title, ID, or URL..."
          pageSize={10}
        />
      </div>
    </DashboardLayout>
  );
}
