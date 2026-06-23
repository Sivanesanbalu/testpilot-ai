"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

export default function UITestingDashboard() {
  const router = useRouter();
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    const saved = localStorage.getItem("uiTestingResult");

    if (saved) {
      setResult(JSON.parse(saved));
    }
  }, []);

  if (!result) {
    return (
      <div className="min-h-screen bg-black text-white p-8">
        No UI Testing Results Found
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <button
        onClick={() => router.back()}
        className="mb-6 flex items-center gap-2 text-zinc-400 hover:text-white"
      >
        <ChevronLeft size={16} />
        Back
      </button>

      <h1 className="text-3xl font-bold mb-6">
        UI Testing Dashboard
      </h1>

      {/* KPI Cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="glass rounded-xl p-4">
          <p className="text-sm text-zinc-400">
            Risk Score
          </p>
          <p className="text-3xl font-bold text-orange-500">
            {result.ui_testing?.risk_score || 0}
          </p>
        </div>

        <div className="glass rounded-xl p-4">
          <p className="text-sm text-zinc-400">
            Major Bugs
          </p>
          <p className="text-3xl font-bold text-red-500">
            {result.ui_testing?.major_bugs || 0}
          </p>
        </div>

        <div className="glass rounded-xl p-4">
          <p className="text-sm text-zinc-400">
            Confidence
          </p>
          <p className="text-3xl font-bold text-green-500">
            {result.ui_testing?.visual_ai_summary?.confidence || 0}%
          </p>
        </div>
      </div>

      {/* Layout Content Spacing Wrapper */}
      <div className="space-y-6">
        {/* Visual AI Findings */}
        {result.ui_testing?.visual_bugs?.length > 0 && (
          <div className="glass rounded-xl p-6">
            <div className="mb-4 flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
              <div>
                <h3 className="text-xl font-semibold">
                  Visual AI Findings
                </h3>
                <p className="text-sm text-muted-foreground">
                  Risk Score: {result.ui_testing.risk_score ?? 0}/100
                  {" | "}
                  Confidence: {result.ui_testing.visual_ai_summary?.confidence ?? 0}%
                </p>
              </div>

              <span className="w-fit rounded border border-orange-500/30 px-3 py-2 text-sm text-orange-500">
                {result.ui_testing.major_bugs ?? 0} Major Bugs
              </span>
            </div>

            <div className="space-y-4">
              {result.ui_testing.visual_bugs.map((bug: any) => (
                <div
                  key={bug.id}
                  className="rounded-lg border border-border p-4"
                >
                  <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-orange-500">
                        {bug.id} · {bug.viewport}
                      </p>
                      <h4 className="font-semibold">
                        {bug.title}
                      </h4>
                    </div>

                    <div className="flex flex-wrap gap-2 text-xs">
                      <span className="rounded border border-border px-2 py-1">
                        {bug.type}
                      </span>
                      <span className="rounded border border-red-500/30 px-2 py-1 text-red-500">
                        {bug.severity}
                      </span>
                      <span className="rounded border border-green-500/30 px-2 py-1 text-green-500">
                        {bug.confidence}% confidence
                      </span>
                    </div>
                  </div>

                  {bug.root_cause && (
                    <p className="mt-3 text-sm text-muted-foreground">
                      Root Cause: {bug.root_cause}
                    </p>
                  )}

                  {bug.recommendation && (
                    <p className="mt-2 text-sm text-muted-foreground">
                      Suggested Fix: {bug.recommendation}
                    </p>
                  )}

                  {bug.evidence && bug.evidence.length > 0 && (
                    <pre className="mt-3 max-h-40 overflow-auto rounded border border-border/60 p-3 text-xs text-muted-foreground">
                      {JSON.stringify(bug.evidence.slice(0, 3), null, 2)}
                    </pre>
                  )}

                  {bug.screenshot && (
                    <img
                      src={`http://127.0.0.1:8000/${bug.screenshot}`}
                      alt={`${bug.id} visual evidence`}
                      className="mt-4 w-full rounded-lg border border-border"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Raw UI Audit Issues */}
        {result.ui_testing?.issues?.length > 0 && (
          <div className="glass rounded-xl p-6">
            <h3 className="text-xl font-semibold mb-4">
              Raw UI Audit Issues
            </h3>

            <div className="grid md:grid-cols-2 gap-3">
              {result.ui_testing.issues.map((issue: any, index: number) => (
                <div
                  key={`${issue.viewport}-${issue.type}-${index}`}
                  className="rounded-lg border border-border p-3"
                >
                  <p className="font-medium">
                    {issue.type}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {issue.viewport} viewport
                    {" | "}
                    {issue.count} found
                    {" | "}
                    {issue.severity}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Visual Regression Block Commented Out for Missing Handler Context
        {result.regression_testing?.baseline_path && (
          <div className="glass rounded-xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-xl font-semibold">
                  Visual Regression Comparison
                </h3>
                <p className="text-sm text-muted-foreground">
                  Allowed change: {result.regression_testing.threshold_percent}%
                </p>
              </div>

              <button
                onClick={updateRegressionBaseline}
                disabled={running === "regression-baseline"}
                className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
              >
                {running === "regression-baseline" ? "Updating..." : "Accept Current as Baseline"}
              </button>
            </div>

            <div className="grid lg:grid-cols-3 gap-4">
              {[
                ["Baseline", result.regression_testing.baseline_path],
                ["Current", result.regression_testing.current_path],
                ["Difference", result.regression_testing.diff_path],
              ].map(([label, path]) => (
                path && (
                  <div key={label}>
                    <p className="mb-2 text-sm font-medium">
                      {label}
                    </p>
                    <img
                      src={`http://127.0.0.1:8000/${path}`}
                      alt={`${label} regression screenshot`}
                      className="w-full rounded-lg border border-border"
                    />
                  </div>
                )
              ))}
            </div>
          </div>
        )}
        */}

        {/* Generated Test Cases */}
        {Array.isArray(result.test_cases) && (
          <div className="glass rounded-xl p-6">
            <h3 className="text-xl font-semibold mb-4">
              Generated Test Cases
            </h3>

            <div className="space-y-3">
              {result.test_cases.length > 0 ? (
                result.test_cases.map((tc: any, index: number) => (
                  <div
                    key={tc.id || `${tc.flow}-${tc.test}-${index}`}
                    className="border border-border rounded-xl p-4"
                  >
                    <div className="flex justify-between items-center">
                      <h4 className="font-semibold">
                        {tc.id || tc.flow || "Generated"}
                      </h4>

                      <span className="px-2 py-1 rounded bg-violet-500/20 text-violet-400 text-xs">
                        {tc.priority}
                      </span>
                    </div>

                    <p className="mt-2 font-medium">
                      {tc.name || tc.test}
                    </p>

                    {tc.expected_result && (
                      <p className="text-sm text-muted-foreground mt-2">
                        Expected: {tc.expected_result}
                      </p>
                    )}

                    {tc.expected_url && (
                      <p className="text-xs text-blue-400 mt-1 break-all">
                        {tc.expected_url}
                      </p>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground">
                  No Test Cases Found
                </p>
              )}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {result?.recommendations?.length > 0 && (
          <div className="glass rounded-xl p-6">
            <h3 className="text-xl font-semibold mb-4">
              Recommendations
            </h3>

            <ul className="space-y-2">
              {result.recommendations.map((rec: string, index: number) => (
                <li key={index} className="text-sm">
                  ✅ {rec}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}