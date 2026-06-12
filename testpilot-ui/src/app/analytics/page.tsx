"use client";

import { useReports } from "@/hooks/useReports";
import {
  FileText,
  Trophy,
  Bug,
  ShieldAlert,
} from "lucide-react";

export default function AnalyticsPage() {
  const { data = [] } = useReports();

  const totalReports = data.length;

  const avgScore =
    totalReports > 0
      ? Math.round(
          data.reduce(
            (sum: number, report: any) =>
              sum +
              (report.overall_score || 0),
            0
          ) / totalReports
        )
      : 0;

  const passingProjects =
    data.filter(
      (report: any) =>
        report.grade === "A" ||
        report.grade === "B"
    ).length;

  const failingProjects =
    data.filter(
      (report: any) =>
        report.grade === "C" ||
        report.grade === "D"
    ).length;

  const totalBugs =
    data.reduce(
      (sum: number, report: any) =>
        sum +
        (report.bugs?.summary
          ?.total_bugs || 0),
      0
    );

  const avgBugs =
    totalReports > 0
      ? Math.round(
          totalBugs / totalReports
        )
      : 0;

  const accessibilityIssues =
    data.reduce(
      (sum: number, report: any) =>
        sum +
        (report.accessibility
          ?.total_issues || 0),
      0
    );

  return (
    <div className="space-y-8">

      <div>
        <h1 className="text-4xl font-bold">
          Analytics
        </h1>

        <p className="text-muted-foreground mt-2">
          QA performance insights
        </p>
      </div>

      {/* KPI Cards */}

      <div className="grid md:grid-cols-3 xl:grid-cols-6 gap-4">

        <div className="glass rounded-xl p-6">
          <FileText className="size-6 mb-3 text-violet-500" />
          <p className="text-sm text-muted-foreground">
            Reports
          </p>
          <h2 className="text-4xl font-bold">
            {totalReports}
          </h2>
        </div>

        <div className="glass rounded-xl p-6">
          <Trophy className="size-6 mb-3 text-green-500" />
          <p className="text-sm text-muted-foreground">
            Avg Score
          </p>
          <h2 className="text-4xl font-bold">
            {avgScore}
          </h2>
        </div>

        <div className="glass rounded-xl p-6">
          <p className="text-sm text-muted-foreground">
            Passing
          </p>
          <h2 className="text-4xl font-bold text-green-500">
            {passingProjects}
          </h2>
        </div>

        <div className="glass rounded-xl p-6">
          <p className="text-sm text-muted-foreground">
            Failing
          </p>
          <h2 className="text-4xl font-bold text-red-500">
            {failingProjects}
          </h2>
        </div>

        <div className="glass rounded-xl p-6">
          <Bug className="size-6 mb-3 text-orange-500" />
          <p className="text-sm text-muted-foreground">
            Avg Bugs
          </p>
          <h2 className="text-4xl font-bold">
            {avgBugs}
          </h2>
        </div>

        <div className="glass rounded-xl p-6">
          <ShieldAlert className="size-6 mb-3 text-yellow-500" />
          <p className="text-sm text-muted-foreground">
            Accessibility
          </p>
          <h2 className="text-4xl font-bold">
            {accessibilityIssues}
          </h2>
        </div>

      </div>

      {/* Grade Distribution */}

      <div className="glass rounded-xl p-6">

        <h2 className="text-xl font-semibold mb-5">
          Grade Distribution
        </h2>

        <div className="grid md:grid-cols-4 gap-4">

          {["A", "B", "C", "D"].map(
            (grade) => (
              <div
                key={grade}
                className="rounded-xl border border-border p-5"
              >
                <p className="text-sm text-muted-foreground">
                  Grade {grade}
                </p>

                <h3 className="text-4xl font-bold mt-2">
                  {
                    data.filter(
                      (r: any) =>
                        r.grade === grade
                    ).length
                  }
                </h3>
              </div>
            )
          )}

        </div>

      </div>

      {/* Recent Reports */}

      <div className="glass rounded-xl p-6">

        <h2 className="text-xl font-semibold mb-5">
          Recent Reports
        </h2>

        <div className="space-y-3">

          {data
            .slice(0, 10)
            .map((report: any) => (
              <div
                key={report.id}
                className="flex items-center justify-between border-b border-border pb-3"
              >
                <div>
                  <p className="font-medium">
                    {report.website}
                  </p>

                  <p className="text-sm text-muted-foreground">
                    {report.website_type}
                  </p>
                </div>

                <div className="text-right">
                  <p className="font-semibold">
                    {report.overall_score}
                  </p>

                  <p className="text-sm text-muted-foreground">
                    Grade {report.grade}
                  </p>
                </div>
              </div>
            ))}

        </div>

      </div>

    </div>
  );
}