"use client";

import { motion } from "framer-motion";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { useReports } from "@/hooks/useReports";

function ChartCard({
  title,
  subtitle,
  delay = 0,
  children,
}: {
  title: string;
  subtitle?: string;
  delay?: number;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="glass rounded-2xl p-5"
    >
      <div className="flex items-baseline justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold">
            {title}
          </h3>

          {subtitle && (
            <p className="text-xs text-muted-foreground">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {children}
    </motion.div>
  );
}

const tooltipStyle = {
  background: "rgba(30,20,50,0.9)",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 12,
  fontSize: 12,
};

export function AnalyticsCharts() {
  const {
    data: reports = [],
    isLoading,
  } = useReports();

  const chartData = [...reports]
    .reverse()
    .slice(0, 10)
    .map((report: any) => ({
      name:
        report.website?.replace(
          /^https?:\/\//,
          ""
        ) || "Unknown",
      score: report.overall_score || 0,
    }));

  const averageScore =
    reports.length > 0
      ? Math.round(
          reports.reduce(
            (sum: number, report: any) =>
              sum + (report.overall_score || 0),
            0
          ) / reports.length
        )
      : 0;

  const passedReports = reports.filter(
    (report: any) =>
      report.grade === "A" ||
      report.grade === "B"
  ).length;

  const failedReports = reports.filter(
    (report: any) =>
      report.grade === "C" ||
      report.grade === "D" ||
      report.grade === "F"
  ).length;

  if (isLoading) {
    return (
      <div className="glass rounded-2xl p-6">
        Loading analytics...
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Success Rate Chart */}

      <ChartCard
        title="QA Scores"
        subtitle="Latest report history"
      >
        <div className="h-56">
          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <AreaChart data={chartData}>
              <defs>
                <linearGradient
                  id="g1"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#a855f7"
                    stopOpacity={0.6}
                  />

                  <stop
                    offset="100%"
                    stopColor="#a855f7"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
              />

              <XAxis dataKey="name" />

              <YAxis domain={[0, 100]} />

              <Tooltip
                contentStyle={tooltipStyle}
              />

              <Area
                type="monotone"
                dataKey="score"
                stroke="#a855f7"
                fill="url(#g1)"
                strokeWidth={3}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      {/* Statistics */}

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-5"
      >
        <h3 className="text-sm font-semibold">
          Dashboard Statistics
        </h3>

        <p className="text-xs text-muted-foreground mb-6">
          Live Firebase metrics
        </p>

        <div className="space-y-4">
          <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20">
            <div className="text-xs text-muted-foreground">
              Total Reports
            </div>

            <div className="text-2xl font-bold">
              {reports.length}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/20">
            <div className="text-xs text-muted-foreground">
              Passed Reports
            </div>

            <div className="text-2xl font-bold">
              {passedReports}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
            <div className="text-xs text-muted-foreground">
              Average Score
            </div>

            <div className="text-2xl font-bold">
              {averageScore}%
            </div>
          </div>
        </div>
      </motion.div>

      {/* QA Summary */}

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-5"
      >
        <h3 className="text-sm font-semibold">
          QA Summary
        </h3>

        <p className="text-xs text-muted-foreground mb-6">
          Current report status
        </p>

        <div className="space-y-5">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>Total Reports</span>

              <span>
                {reports.length}
              </span>
            </div>

            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div className="h-full w-full bg-purple-500 rounded-full" />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>Passed</span>

              <span>
                {passedReports}
              </span>
            </div>

            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-green-500 rounded-full"
                style={{
                  width: `${
                    reports.length
                      ? (passedReports /
                          reports.length) *
                        100
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>Failed</span>

              <span>
                {failedReports}
              </span>
            </div>

            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-red-500 rounded-full"
                style={{
                  width: `${
                    reports.length
                      ? (failedReports /
                          reports.length) *
                        100
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>Average Score</span>

              <span>
                {averageScore}%
              </span>
            </div>

            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full"
                style={{
                  width: `${averageScore}%`,
                }}
              />
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}