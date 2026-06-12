"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Search,
  Globe,
  BarChart3,
  CheckCircle2,
  XCircle,
  Eye,
  Trash2,
  Calendar,
} from "lucide-react";

import { useReports } from "@/hooks/useReports";
import { dashboardApi } from "@/lib/api";

export default function ReportsPage() {
  const [search, setSearch] = useState("");

  const {
    data: reports = [],
    isLoading,
    refetch,
  } = useReports();

  const filteredReports =
    reports.filter((report: any) =>
      report.website
        ?.toLowerCase()
        .includes(search.toLowerCase())
    );

  const averageScore =
    reports.length > 0
      ? Math.round(
          reports.reduce(
            (sum: number, report: any) =>
              sum +
              (report.overall_score || 0),
            0
          ) / reports.length
        )
      : 0;

  const passedReports =
    reports.filter(
      (report: any) =>
        report.grade === "A" ||
        report.grade === "B"
    ).length;

  const failedReports =
    reports.filter(
      (report: any) =>
        report.grade === "C" ||
        report.grade === "D" ||
        report.grade === "F"
    ).length;

  const deleteReport = async (
    reportId: string
  ) => {
    const ok = confirm(
      "Delete this report?"
    );

    if (!ok) return;

    try {
      await dashboardApi.deleteReport(
        reportId
      );

      refetch();
    } catch (err) {
      alert("Delete failed");
    }
  };

  if (isLoading) {
    return (
      <div className="p-8">
        Loading reports...
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 space-y-8">

      {/* Header */}

      <div>
        <h1 className="text-4xl font-bold">
          QA Reports
        </h1>

        <p className="text-muted-foreground mt-2">
          Review completed scans, compare quality scores,
          and open detailed evidence for each website.
        </p>
      </div>

      {/* Stats */}

      <div className="grid md:grid-cols-4 gap-4">

        <div className="glass rounded-xl p-5">
          <div className="flex justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                Total Reports
              </p>

              <h2 className="text-3xl font-bold mt-2">
                {reports.length}
              </h2>
            </div>

            <Globe className="size-8 text-violet-500" />
          </div>
        </div>

        <div className="glass rounded-xl p-5">
          <div className="flex justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                Average Score
              </p>

              <h2 className="text-3xl font-bold mt-2">
                {averageScore}%
              </h2>
            </div>

            <BarChart3 className="size-8 text-blue-500" />
          </div>
        </div>

        <div className="glass rounded-xl p-5">
          <div className="flex justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                Passed
              </p>

              <h2 className="text-3xl font-bold text-green-500 mt-2">
                {passedReports}
              </h2>
            </div>

            <CheckCircle2 className="size-8 text-green-500" />
          </div>
        </div>

        <div className="glass rounded-xl p-5">
          <div className="flex justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                Failed
              </p>

              <h2 className="text-3xl font-bold text-red-500 mt-2">
                {failedReports}
              </h2>
            </div>

            <XCircle className="size-8 text-red-500" />
          </div>
        </div>

      </div>

      {/* Search */}

      <div className="glass rounded-xl p-4">

        <div className="relative">

          <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />

          <input
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            placeholder="Search website..."
            className="w-full h-12 pl-11 pr-4 rounded-xl border border-border bg-background/30 outline-none"
          />

        </div>

      </div>

      {/* Empty State */}

      {filteredReports.length === 0 && (
        <div className="glass rounded-2xl p-10 text-center">
          <h3 className="text-xl font-semibold">
            No Reports Found
          </h3>

          <p className="text-muted-foreground mt-2">
            Run an Autonomous QA scan to generate your first report.
          </p>
        </div>
      )}

      {/* Table */}

      {filteredReports.length > 0 && (

        <div className="glass rounded-2xl overflow-hidden">

          <table className="w-full">

            <thead>

              <tr className="border-b border-border">

                <th className="p-4 text-left">
                  Website
                </th>

                <th className="p-4 text-left">
                  Score
                </th>

                <th className="p-4 text-left">
                  Grade
                </th>

                <th className="p-4 text-left">
                  Type
                </th>

                <th className="p-4 text-left">
                  Created
                </th>

                <th className="p-4 text-left">
                  Actions
                </th>

              </tr>

            </thead>

            <tbody>

              {filteredReports.map(
                (report: any) => (

                  <tr
                    key={report.id}
                    className="border-b border-border/30 hover:bg-white/5"
                  >

                    <td className="p-4">
                      {report.website}
                    </td>

                    <td className="p-4 font-semibold">
                      {report.overall_score}
                    </td>

                    <td className="p-4">

                      <span
                        className={`px-3 py-1 rounded-lg text-sm
                        ${
                          report.grade === "A"
                            ? "bg-green-500/10 text-green-500"
                            : report.grade === "B"
                            ? "bg-blue-500/10 text-blue-500"
                            : report.grade === "C"
                            ? "bg-yellow-500/10 text-yellow-500"
                            : "bg-red-500/10 text-red-500"
                        }`}
                      >
                        {report.grade}
                      </span>

                    </td>

                    <td className="p-4">
                      {report.website_type}
                    </td>

                    <td className="p-4">

                      <div className="flex items-center gap-2">

                        <Calendar className="size-4" />

                        {report.created_at
                          ?.split("T")[0]}

                      </div>

                    </td>

                    <td className="p-4">

                      <div className="flex gap-2">

                        <Link
                          href={`/report/${report.id}`}
                          className="h-9 px-3 rounded-lg bg-violet-600 text-white flex items-center gap-2"
                        >
                          <Eye className="size-4" />
                          View
                        </Link>

                        <button
                          onClick={() =>
                            deleteReport(
                              report.id
                            )
                          }
                          className="h-9 px-3 rounded-lg bg-red-500 text-white flex items-center gap-2"
                        >
                          <Trash2 className="size-4" />
                          Delete
                        </button>

                      </div>

                    </td>

                  </tr>

                )
              )}

            </tbody>

          </table>

        </div>

      )}

    </div>
  );
}
