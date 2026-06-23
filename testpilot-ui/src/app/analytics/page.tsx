"use client";

import {
  useEffect,
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  AlertTriangle,
  BarChart3,
  Bug,
  CheckCircle2,
  ClipboardList,
  LineChart,
  ShieldAlert,
  Target,
  Trophy,
  Users,
} from "lucide-react";

import { useReports } from "@/hooks/useReports";
import { dashboardApi } from "@/lib/api";

type Report = {
  id?: string;
  website?: string;
  website_type?: string;
  overall_score?: number;
  grade?: string;
  created_at?: string;
  bugs?: {
    summary?: {
      total_bugs?: number;
      total?: number;
    };
    bugs_found?: unknown[];
  };
  accessibility?: {
    total_issues?: number;
  };
};

type CoverageDimension = {
  key: string;
  label: string;
  covered: boolean;
  runs: number;
  latest_status: string;
};

type TrendPoint = {
  id?: string;
  date?: string;
  website?: string;
  score: number;
  grade: string;
  bugs: number;
  accessibility_issues: number;
  failed_dimensions: string[];
};

type QualityAnalytics = {
  coverage_analytics?: {
    coverage_percent: number;
    covered_dimensions: number;
    total_dimensions: number;
    dimensions: CoverageDimension[];
    gaps: CoverageDimension[];
  };
  historical_trends?: {
    points: TrendPoint[];
    score_delta: number;
    bug_delta: number;
    best_score: number;
    worst_score: number;
  };
  release_risk_prediction?: {
    risk_score: number;
    risk_level: string;
    recommendation: string;
    confidence: number;
    drivers: string[];
    latest_score: number;
    average_recent_score: number;
  };
  report_count: number;
};

type Assignment = {
  id?: string;
  title: string;
  description?: string;
  assignee?: string;
  priority?: string;
  status?: string;
  due_date?: string;
  project_id?: string;
};

export default function AnalyticsPage() {
  const { data = [] } = useReports();
  const reports = data as Report[];

  const [analytics, setAnalytics] =
    useState<QualityAnalytics | null>(null);
  const [assignments, setAssignments] =
    useState<Assignment[]>([]);
  const [assignmentTitle, setAssignmentTitle] =
    useState("");
  const [assignmentOwner, setAssignmentOwner] =
    useState("");
  const [assignmentPriority, setAssignmentPriority] =
    useState("High");
  const [savingAssignment, setSavingAssignment] =
    useState(false);

  const loadOperationalAnalytics = useCallback(async () => {
    try {
      const [analyticsResponse, assignmentsResponse] =
        await Promise.all([
          dashboardApi.qualityAnalytics(),
          dashboardApi.getAssignments(),
        ]);

      setAnalytics(analyticsResponse.data);
      setAssignments(
        assignmentsResponse.data?.items || []
      );
    } catch (error) {
      console.error(error);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(
      () => {
        loadOperationalAnalytics();
      },
      0
    );

    return () =>
      window.clearTimeout(timer);
  }, [loadOperationalAnalytics]);

  const createAssignment = async () => {
    if (!assignmentTitle.trim()) {
      return;
    }

    try {
      setSavingAssignment(true);

      await dashboardApi.createAssignment({
        title: assignmentTitle,
        assignee:
          assignmentOwner || "Unassigned",
        priority:
          assignmentPriority,
        status: "open",
        description:
          "Created from analytics dashboard",
      });

      setAssignmentTitle("");
      setAssignmentOwner("");
      await loadOperationalAnalytics();
    } catch (error) {
      console.error(error);
      alert("Unable to create assignment");
    } finally {
      setSavingAssignment(false);
    }
  };

  const markDone = async (
    assignment: Assignment
  ) => {
    if (!assignment.id) {
      return;
    }

    try {
      await dashboardApi.updateAssignment(
        assignment.id,
        {
          ...assignment,
          status: "done",
        }
      );
      await loadOperationalAnalytics();
    } catch (error) {
      console.error(error);
      alert("Unable to update assignment");
    }
  };

  const totalReports = reports.length;
  const totalBugs = reports.reduce(
    (sum, report) =>
      sum + bugCount(report),
    0
  );
  const avgScore =
    totalReports > 0
      ? Math.round(
          reports.reduce(
            (sum, report) =>
              sum +
              (report.overall_score || 0),
            0
          ) / totalReports
        )
      : 0;
  const accessibilityIssues =
    reports.reduce(
      (sum, report) =>
        sum +
        (report.accessibility
          ?.total_issues || 0),
      0
    );
  const passingReports =
    reports.filter((report) =>
      ["A", "B"].includes(report.grade || "")
    ).length;

  const trendPoints = useMemo(
    () =>
      analytics?.historical_trends?.points || [],
    [analytics]
  );
  const coverage =
    analytics?.coverage_analytics;
  const risk =
    analytics?.release_risk_prediction;
  const openAssignments =
    assignments.filter(
      (assignment) =>
        assignment.status !== "done"
    );

  const maxTrendScore = useMemo(
    () =>
      Math.max(
        100,
        ...trendPoints.map(
          (point) => point.score || 0
        )
      ),
    [trendPoints]
  );

  return (
    <div className="space-y-8">

      <div>
        <h1 className="text-4xl font-bold">
          Analytics
        </h1>

        <p className="text-muted-foreground mt-2">
          QA coverage, release risk, trends, and team ownership
        </p>
      </div>

      <div className="grid md:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricCard
          icon={<ClipboardList className="size-6 text-violet-500" />}
          label="Reports"
          value={totalReports}
        />
        <MetricCard
          icon={<Trophy className="size-6 text-green-500" />}
          label="Avg Score"
          value={avgScore}
        />
        <MetricCard
          icon={<CheckCircle2 className="size-6 text-emerald-500" />}
          label="Passing"
          value={passingReports}
        />
        <MetricCard
          icon={<Bug className="size-6 text-orange-500" />}
          label="Bugs"
          value={totalBugs}
        />
        <MetricCard
          icon={<ShieldAlert className="size-6 text-yellow-500" />}
          label="Accessibility"
          value={accessibilityIssues}
        />
        <MetricCard
          icon={<Users className="size-6 text-sky-500" />}
          label="Open Tasks"
          value={openAssignments.length}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="glass rounded-xl p-6">
          <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Users className="size-5 text-sky-500" />
                <h2 className="text-xl font-semibold">
                  Team Collaboration
                </h2>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                Assign owners for release blockers, test gaps, and QA follow-ups.
              </p>
            </div>
            <span className="w-fit rounded-lg border border-border px-3 py-2 text-sm">
              {openAssignments.length} open
            </span>
          </div>

          <div className="grid gap-3 lg:grid-cols-[1fr_180px_150px_120px]">
            <input
              value={assignmentTitle}
              onChange={(event) =>
                setAssignmentTitle(
                  event.target.value
                )
              }
              placeholder="Assignment title"
              className="h-11 rounded-lg border border-border bg-background/30 px-3"
            />
            <input
              value={assignmentOwner}
              onChange={(event) =>
                setAssignmentOwner(
                  event.target.value
                )
              }
              placeholder="Owner"
              className="h-11 rounded-lg border border-border bg-background/30 px-3"
            />
            <select
              value={assignmentPriority}
              onChange={(event) =>
                setAssignmentPriority(
                  event.target.value
                )
              }
              className="h-11 rounded-lg border border-border bg-background/30 px-3"
            >
              <option>Critical</option>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
            <button
              onClick={createAssignment}
              className="h-11 rounded-lg bg-sky-500 px-4 font-medium text-white"
            >
              {savingAssignment
                ? "Saving"
                : "Assign"}
            </button>
          </div>

          <div className="mt-5 space-y-3">
            {assignments.length === 0 && (
              <p className="rounded-lg border border-border p-4 text-sm text-muted-foreground">
                No assignments yet.
              </p>
            )}

            {assignments.slice(0, 8).map(
              (assignment) => (
                <div
                  key={assignment.id || assignment.title}
                  className="flex flex-col gap-3 rounded-lg border border-border p-4 md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium">
                        {assignment.title}
                      </p>
                      <span className="rounded border border-border px-2 py-1 text-xs">
                        {assignment.priority}
                      </span>
                      <span className="rounded border border-border px-2 py-1 text-xs">
                        {assignment.status}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Owner: {assignment.assignee || "Unassigned"}
                    </p>
                  </div>

                  {assignment.status !== "done" && (
                    <button
                      onClick={() =>
                        markDone(assignment)
                      }
                      className="h-10 rounded-lg border border-emerald-500/40 px-4 text-sm text-emerald-500"
                    >
                      Done
                    </button>
                  )}
                </div>
              )
            )}
          </div>
        </div>

        <div className="glass rounded-xl p-6">
          <div className="mb-5 flex items-center gap-2">
            <AlertTriangle className="size-5 text-red-500" />
            <h2 className="text-xl font-semibold">
              Release Risk AI
            </h2>
          </div>

          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm text-muted-foreground">
                Predicted Risk
              </p>
              <p className="mt-2 text-5xl font-bold">
                {risk?.risk_score ?? 0}
              </p>
            </div>
            <span className={`rounded-lg border px-3 py-2 text-sm ${riskClass(risk?.risk_level)}`}>
              {risk?.risk_level || "Unknown"}
            </span>
          </div>

          <p className="mt-4 text-sm text-muted-foreground">
            {risk?.recommendation || "Run reports to generate a release signal."}
          </p>

          <div className="mt-5 space-y-2">
            {(risk?.drivers || []).map(
              (driver) => (
                <div
                  key={driver}
                  className="rounded-lg border border-border p-3 text-sm"
                >
                  {driver}
                </div>
              )
            )}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg border border-border p-3">
              <p className="text-muted-foreground">
                Confidence
              </p>
              <p className="mt-1 text-xl font-semibold">
                {risk?.confidence ?? 0}%
              </p>
            </div>
            <div className="rounded-lg border border-border p-3">
              <p className="text-muted-foreground">
                Recent Avg
              </p>
              <p className="mt-1 text-xl font-semibold">
                {risk?.average_recent_score ?? 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="glass rounded-xl p-6">
          <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Target className="size-5 text-emerald-500" />
                <h2 className="text-xl font-semibold">
                  Test Coverage Analytics
                </h2>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                Coverage across quality dimensions in the latest report history.
              </p>
            </div>
            <span className="w-fit rounded-lg border border-emerald-500/40 px-3 py-2 text-sm text-emerald-500">
              {coverage?.coverage_percent ?? 0}%
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {(coverage?.dimensions || []).map(
              (dimension) => (
                <div
                  key={dimension.key}
                  className="rounded-lg border border-border p-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium">
                      {dimension.label}
                    </p>
                    <span className={dimension.covered ? "text-emerald-500" : "text-red-500"}>
                      {dimension.covered ? "Covered" : "Gap"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {dimension.runs} runs · {dimension.latest_status}
                  </p>
                </div>
              )
            )}
          </div>
        </div>

        <div className="glass rounded-xl p-6">
          <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <LineChart className="size-5 text-violet-500" />
                <h2 className="text-xl font-semibold">
                  Historical Trend Dashboard
                </h2>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                Quality score movement across the most recent reports.
              </p>
            </div>
            <div className="flex gap-2 text-sm">
              <span className="rounded-lg border border-border px-3 py-2">
                Score {analytics?.historical_trends?.score_delta ?? 0}
              </span>
              <span className="rounded-lg border border-border px-3 py-2">
                Bugs {analytics?.historical_trends?.bug_delta ?? 0}
              </span>
            </div>
          </div>

          <div className="flex h-48 items-end gap-2 border-b border-border pb-3">
            {trendPoints.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No historical reports yet.
              </p>
            )}

            {trendPoints.map((point, index) => (
              <div
                key={point.id || `${point.website}-${index}`}
                className="flex min-w-8 flex-1 flex-col items-center gap-2"
              >
                <div
                  className="w-full rounded-t bg-violet-500"
                  style={{
                    height: `${Math.max(
                      8,
                      (point.score / maxTrendScore) * 160
                    )}px`,
                  }}
                  title={`${point.score} score`}
                />
                <span className="text-xs text-muted-foreground">
                  {point.grade}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-3">
            <TrendStat
              label="Best"
              value={analytics?.historical_trends?.best_score ?? 0}
            />
            <TrendStat
              label="Worst"
              value={analytics?.historical_trends?.worst_score ?? 0}
            />
            <TrendStat
              label="Reports"
              value={analytics?.report_count ?? totalReports}
            />
          </div>
        </div>
      </div>

      <div className="glass rounded-xl p-6">
        <div className="mb-5 flex items-center gap-2">
          <BarChart3 className="size-5 text-cyan-500" />
          <h2 className="text-xl font-semibold">
            Recent Reports
          </h2>
        </div>

        <div className="space-y-3">
          {reports.slice(0, 10).map(
            (report) => (
              <div
                key={report.id}
                className="flex items-center justify-between border-b border-border pb-3"
              >
                <div>
                  <p className="font-medium">
                    {report.website}
                  </p>

                  <p className="text-sm text-muted-foreground">
                    {report.website_type || "Unknown"}
                  </p>
                </div>

                <div className="text-right">
                  <p className="font-semibold">
                    {report.overall_score || 0}
                  </p>

                  <p className="text-sm text-muted-foreground">
                    Grade {report.grade || "-"}
                  </p>
                </div>
              </div>
            )
          )}
        </div>
      </div>

    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="glass rounded-xl p-6">
      <div className="mb-3">
        {icon}
      </div>
      <p className="text-sm text-muted-foreground">
        {label}
      </p>
      <h2 className="text-4xl font-bold">
        {value}
      </h2>
    </div>
  );
}

function TrendStat({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-lg border border-border p-3">
      <p className="text-sm text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 text-2xl font-bold">
        {value}
      </p>
    </div>
  );
}

function bugCount(report: Report) {
  return (
    report.bugs?.summary?.total_bugs ||
    report.bugs?.summary?.total ||
    report.bugs?.bugs_found?.length ||
    0
  );
}

function riskClass(level?: string) {
  if (level === "High") {
    return "border-red-500/40 text-red-500";
  }

  if (level === "Medium") {
    return "border-amber-500/40 text-amber-500";
  }

  return "border-emerald-500/40 text-emerald-500";
}
