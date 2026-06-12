"use client";

import { useParams } from "next/navigation";
import {
  Download,
  Globe,
  Bug,
  Shield,
  Image as ImageIcon,
  Video,
  Brain,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { dashboardApi } from "@/lib/api";
import { useReports } from "@/hooks/useReports";

type BugFinding = {
  severity?: string;
  type?: string;
  details?: string;
  steps_to_reproduce?: string[];
  expected_result?: string;
  actual_result?: string;
  screenshot?: string;
  video?: string;
};

type ApiCheck = {
  method?: string;
  url?: string;
  status_code?: number;
  response_time_ms?: number;
  content_type?: string;
  details?: string;
  status?: string;
};

type BrowserResult = {
  browser?: string;
  status?: string;
  status_code?: number;
  details?: string;
};

type MobileDeviceResult = {
  device?: string;
  status?: string;
  status_code?: number;
  issues?: string[];
};

type AutomationResult = {
  name?: string;
  tool?: string;
  status?: string;
  details?: string;
};

export default function ReportDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const {
    data = [],
    isLoading,
  } = useReports();

  const report = data.find(
    (r: { id?: string }) =>
      r.id === String(params.id)
  );

  const deleteReport = async () => {
    if (
      !confirm(
        "Delete this report?"
      )
    ) {
      return;
    }

    try {
      await dashboardApi.deleteReport(
        report?.id
      );

      router.push("/reports");
    } catch (err) {
      console.error(err);

      alert(
        "Unable to delete report"
      );
    }
  };

  if (isLoading) {
    return (
      <div className="p-8">
        Loading report...
      </div>
    );
  }

  if (!report) {
    return (
      <div className="p-8">
        Report not found
      </div>
    );
  }
    

  const healthScore = Math.max(
    0,
    (report.overall_score || 0) -
      ((report.bugs?.summary?.critical || 0) * 5)
  );

  const pdfUrl =
    `http://localhost:8000/pdf-report?url=${encodeURIComponent(
      report.website || ""
    )}`;

  const bugsFound =
    report.bugs?.bugs_found || [];

  const mediaUrl = (path?: string) => {
    if (!path) {
      return "";
    }

    if (path.startsWith("http")) {
      return path;
    }

    return `http://localhost:8000${path.startsWith("/") ? "" : "/"}${path}`;
  };

  const bugScreenshot = (
    bug: BugFinding
  ) =>
    mediaUrl(
      bug.screenshot ||
      report.screenshot?.path
    );

  const bugVideo = (
    bug: BugFinding
  ) =>
    mediaUrl(
      bug.video ||
      report.video?.video_path
    );

  return (
    <div className="min-h-screen p-8 space-y-6">

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold">
            QA Report
          </h1>

          <p className="text-muted-foreground mt-2 break-all">
            {report.website}
          </p>
        </div>

        <div className="flex gap-3">

        <a
            href={pdfUrl}
            target="_blank"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white transition"
        >
            <Download className="size-4" />
            Download PDF
        </a>

        <button
            onClick={deleteReport}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white transition"
        >
            <Trash2 className="size-4" />
            Delete Report
        </button>

        </div>
      </div>

      {/* Overview */}

      <div className="grid md:grid-cols-5 gap-4">

        <div className="glass rounded-xl p-5">
          <p className="text-sm text-muted-foreground">
            Overall Score
          </p>

          <p className="text-4xl font-bold mt-2">
            {report.overall_score || 0}
          </p>
        </div>

        <div className="glass rounded-xl p-5">
          <p className="text-sm text-muted-foreground">
            Grade
          </p>

          <p className="text-4xl font-bold text-green-500 mt-2">
            {report.grade || "N/A"}
          </p>
        </div>

        <div className="glass rounded-xl p-5">
          <p className="text-sm text-muted-foreground">
            Website Type
          </p>

          <p className="text-xl font-semibold mt-2">
            {report.website_type || "Unknown"}
          </p>
        </div>

        <div className="glass rounded-xl p-5">
          <p className="text-sm text-muted-foreground">
            Features
          </p>

          <p className="text-4xl font-bold mt-2">
            {report.features?.length || 0}
          </p>
        </div>

        <div className="glass rounded-xl p-5">
          <p className="text-sm text-muted-foreground">
            Health Score
          </p>

          <p className="text-4xl font-bold text-violet-500 mt-2">
            {healthScore}
          </p>
        </div>

      </div>

      {/* Features */}

      <div className="glass rounded-xl p-6">
        <h2 className="text-xl font-semibold mb-4">
          Features Detected
        </h2>

        <div className="flex flex-wrap gap-2">
          {(report.features || []).map(
            (feature: string) => (
              <span
                key={feature}
                className="px-3 py-1 rounded-lg bg-purple-500/10 text-purple-400"
              >
                {feature}
              </span>
            )
          )}
        </div>
      </div>

      {/* Performance */}

      <div className="glass rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Globe className="size-5" />
          <h2 className="text-xl font-semibold">
            Performance
          </h2>
        </div>

        <div className="grid md:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">
              Page Load Time
            </p>

            <p className="text-2xl font-bold">
              {report.performance?.page_load_time || "N/A"}s
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Response Time
            </p>

            <p className="text-2xl font-bold">
              {report.performance?.response_time_ms || "N/A"}ms
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Grade
            </p>

            <p className="text-2xl font-bold">
              {report.performance?.performance_grade || "N/A"}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Status
            </p>

            <p className="text-2xl font-bold text-green-500">
              {report.performance?.status || "N/A"}
            </p>
          </div>
        </div>
      </div>

      {/* Accessibility */}

      <div className="glass rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="size-5" />
          <h2 className="text-xl font-semibold">
            Accessibility
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-4">

          <div>
            <p className="text-sm text-muted-foreground">
              Total Issues
            </p>

            <p className="text-3xl font-bold text-orange-500">
              {report.accessibility?.total_issues || 0}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Compliance
            </p>

            <p className="text-3xl font-bold">
              {report.accessibility?.compliance || "N/A"}
            </p>
          </div>

        </div>
      </div>


            {/* Bugs */}

      <div className="glass rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Bug className="size-5" />
          <h2 className="text-xl font-semibold">
            Bug Summary
          </h2>
        </div>

        <div className="grid md:grid-cols-4 gap-4">

          <div>
            <p className="text-sm text-muted-foreground">
              Total
            </p>

            <p className="text-3xl font-bold">
              {report.bugs?.summary?.total_bugs || 0}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Critical
            </p>

            <p className="text-3xl font-bold text-red-500">
              {report.bugs?.summary?.critical || 0}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              High
            </p>

            <p className="text-3xl font-bold text-orange-500">
              {report.bugs?.summary?.high || 0}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Medium
            </p>

            <p className="text-3xl font-bold text-yellow-500">
              {report.bugs?.summary?.medium || 0}
            </p>
          </div>

        </div>

        {bugsFound.length > 0 ? (
          <div className="mt-6 space-y-3">
            <h3 className="font-semibold">
              Bugs Found
            </h3>

            {bugsFound.map(
              (bug: BugFinding, index: number) => {
                const screenshotUrl =
                  bugScreenshot(bug);
                const videoUrl =
                  bugVideo(bug);

                return (
                <div
                  key={`${bug.type}-${index}`}
                  className="rounded-lg border border-border p-4 space-y-4"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-red-500/10 px-2 py-1 text-xs font-semibold text-red-400">
                      {bug.severity || "Unknown"}
                    </span>

                    <span className="font-medium">
                      {bug.type || "Bug"}
                    </span>
                  </div>

                  <p className="mt-2 break-all text-sm text-muted-foreground">
                    {bug.details || "No details available"}
                  </p>

                  <div>
                    <p className="text-sm font-semibold">
                      Steps to Reproduce
                    </p>

                    <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
                      {(bug.steps_to_reproduce || [
                        "Open the tested website.",
                        "Run the automated QA scan.",
                        "Review the captured issue.",
                      ]).map(
                        (
                          step: string,
                          stepIndex: number
                        ) => (
                          <li key={stepIndex}>
                            {step}
                          </li>
                        )
                      )}
                    </ol>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-semibold">
                        Expected Result
                      </p>

                      <p className="mt-1 text-sm text-muted-foreground">
                        {bug.expected_result || "The feature should work without errors."}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm font-semibold">
                        Actual Result
                      </p>

                      <p className="mt-1 break-all text-sm text-muted-foreground">
                        {bug.actual_result || bug.details || "Issue captured during QA scan."}
                      </p>
                    </div>
                  </div>

                  {(screenshotUrl || videoUrl) && (
                    <div>
                      <p className="text-sm font-semibold">
                        Evidence
                      </p>

                      <div className="mt-2 flex flex-wrap gap-3">
                        {screenshotUrl && (
                          <a
                            href={screenshotUrl}
                            target="_blank"
                            className="rounded-lg bg-violet-600 px-3 py-2 text-sm text-white"
                          >
                            Open Screenshot
                          </a>
                        )}

                        {videoUrl && (
                          <a
                            href={videoUrl}
                            target="_blank"
                            className="rounded-lg bg-pink-600 px-3 py-2 text-sm text-white"
                          >
                            Open Video
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                );
              }
            )}
          </div>
        ) : (
          <p className="mt-6 text-sm text-muted-foreground">
            No failed requests or browser console errors were captured.
          </p>
        )}
      </div>

      {(report.functional_testing ||
        report.api_testing ||
        report.cross_browser_testing ||
        report.mobile_testing ||
        report.automation_testing ||
        report.ui_testing ||
        report.regression_testing) && (
        <div className="grid md:grid-cols-4 gap-4">
          <div className="glass rounded-xl p-5">
            <p className="text-sm text-muted-foreground">
              Functional Testing
            </p>
            <p className="text-3xl font-bold text-cyan-500 mt-2">
              {report.functional_testing?.passed || 0}
              /
              {report.functional_testing?.total_tests || 0}
            </p>
            <p className="text-sm mt-2">
              {report.functional_testing?.status || "Not run"}
            </p>
          </div>

          <div className="glass rounded-xl p-5">
            <p className="text-sm text-muted-foreground">
              API Testing
            </p>
            <p className="text-3xl font-bold text-indigo-500 mt-2">
              {report.api_testing?.passed || 0}
              /
              {report.api_testing?.total_tests || 0}
            </p>
            <p className="text-sm mt-2">
              {report.api_testing?.status || "Not run"}
            </p>
            <p className="text-sm mt-1">
              Failed: {report.api_testing?.failed || 0}
              {" | "}
              Warnings: {report.api_testing?.warnings || 0}
            </p>
          </div>

          <div className="glass rounded-xl p-5">
            <p className="text-sm text-muted-foreground">
              Cross Browser
            </p>
            <p className="text-3xl font-bold text-purple-500 mt-2">
              {report.cross_browser_testing?.passed || 0}
              /
              {report.cross_browser_testing?.total_browsers || 0}
            </p>
            <p className="text-sm mt-2">
              {report.cross_browser_testing?.status || "Not run"}
            </p>
          </div>

          <div className="glass rounded-xl p-5">
            <p className="text-sm text-muted-foreground">
              Mobile Testing
            </p>
            <p className="text-3xl font-bold text-emerald-500 mt-2">
              {report.mobile_testing?.passed || 0}
              /
              {report.mobile_testing?.total_devices || 0}
            </p>
            <p className="text-sm mt-2">
              {report.mobile_testing?.status || "Not run"}
            </p>
          </div>

          <div className="glass rounded-xl p-5">
            <p className="text-sm text-muted-foreground">
              Automation Testing
            </p>
            <p className="text-3xl font-bold text-fuchsia-500 mt-2">
              {report.automation_testing?.passed || 0}
              /
              {report.automation_testing?.total_tests || 0}
            </p>
            <p className="text-sm mt-2">
              {report.automation_testing?.status || "Not run"}
            </p>
          </div>

          <div className="glass rounded-xl p-5">
            <p className="text-sm text-muted-foreground">
              UI Testing
            </p>
            <p className="text-3xl font-bold text-orange-500 mt-2">
              {report.ui_testing?.total_issues || 0}
            </p>
            <p className="text-sm mt-2">
              visual issues
            </p>
            <p className="text-sm mt-1">
              Status: {report.ui_testing?.status || "Not run"}
              {" | "}
              High: {report.ui_testing?.high_issues || 0}
            </p>
          </div>

          <div className="glass rounded-xl p-5">
            <p className="text-sm text-muted-foreground">
              Regression Testing
            </p>
            <p className="text-3xl font-bold text-teal-500 mt-2">
              {report.regression_testing?.change_percent || 0}%
            </p>
            <p className="text-sm mt-2">
              {report.regression_testing?.status === "BASELINE_CREATED"
                ? "Baseline created"
                : report.regression_testing?.status || "Not run"}
            </p>
          </div>
        </div>
      )}

      {report.api_testing?.checks?.length > 0 && (
        <div className="glass rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-4">
            API Test Results
          </h3>

          <div className="space-y-3">
            {report.api_testing.checks.map(
              (check: ApiCheck, index: number) => (
                <div
                  key={`${check.url}-${index}`}
                  className="flex flex-col gap-1 rounded-lg border border-border p-3 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div>
                    <p className="break-all font-medium">
                      {check.method || "GET"} {check.url}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      HTTP {check.status_code ?? "N/A"}
                      {" | "}
                      {check.response_time_ms ?? 0}ms
                      {" | "}
                      {check.content_type || "unknown"}
                      {" | "}
                      {check.details || "Response checked"}
                    </p>
                  </div>
                  <span className="text-sm font-semibold">
                    {check.status || "UNKNOWN"}
                  </span>
                </div>
              )
            )}
          </div>
        </div>
      )}

      {report.cross_browser_testing?.browsers?.length > 0 && (
        <div className="glass rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-4">
            Cross Browser Results
          </h3>

          <div className="grid md:grid-cols-3 gap-3">
            {report.cross_browser_testing.browsers.map(
              (browser: BrowserResult, index: number) => (
                <div
                  key={`${browser.browser}-${index}`}
                  className="rounded-lg border border-border p-3"
                >
                  <p className="font-medium">
                    {browser.browser}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {browser.status}
                    {" | "}
                    HTTP {browser.status_code ?? "N/A"}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {browser.details}
                  </p>
                </div>
              )
            )}
          </div>
        </div>
      )}

      {report.mobile_testing?.devices?.length > 0 && (
        <div className="glass rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-4">
            Mobile Test Results
          </h3>

          <div className="grid md:grid-cols-2 gap-3">
            {report.mobile_testing.devices.map(
              (device: MobileDeviceResult, index: number) => (
                <div
                  key={`${device.device}-${index}`}
                  className="rounded-lg border border-border p-3"
                >
                  <p className="font-medium">
                    {device.device}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {device.status}
                    {" | "}
                    HTTP {device.status_code ?? "N/A"}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {(device.issues || []).length > 0
                      ? device.issues?.join(", ")
                      : "No mobile issues found"}
                  </p>
                </div>
              )
            )}
          </div>
        </div>
      )}

      {report.automation_testing?.execution_results?.length > 0 && (
        <div className="glass rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-4">
            Automation Test Results
          </h3>

          <div className="space-y-3">
            {report.automation_testing.execution_results.map(
              (test: AutomationResult, index: number) => (
                <div
                  key={`${test.name}-${index}`}
                  className="flex flex-col gap-1 rounded-lg border border-border p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-medium">
                      {test.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {test.tool}
                      {" | "}
                      {test.details}
                    </p>
                  </div>
                  <span className="text-sm font-semibold">
                    {test.status}
                  </span>
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* Screenshot + Video */}

      <div className="grid md:grid-cols-2 gap-6">

        <div className="glass rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <ImageIcon className="size-5" />
            <h2 className="text-xl font-semibold">
              Screenshot Report
            </h2>
          </div>

          {report.screenshot?.path ? (
            <>
              <img
                src={mediaUrl(report.screenshot?.path)}
                alt="Screenshot"
                className="rounded-xl border w-full"
              />

              <a
                href={mediaUrl(report.screenshot?.path)}
                target="_blank"
                className="inline-flex mt-4 px-4 py-2 rounded-lg bg-violet-600 text-white"
              >
                Open Screenshot
              </a>
            </>
          ) : (
            <p className="text-muted-foreground">
              Screenshot not available
            </p>
          )}
        </div>

        <div className="glass rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Video className="size-5" />
            <h2 className="text-xl font-semibold">
              Video Report
            </h2>
          </div>

          {report.video?.video_path ? (
            <>
              <video
                controls
                className="rounded-xl w-full"
              >
                <source
                  src={mediaUrl(report.video.video_path)}
                  type="video/webm"
                />
              </video>

              <a
                href={mediaUrl(report.video.video_path)}
                target="_blank"
                className="inline-flex mt-4 px-4 py-2 rounded-lg bg-pink-600 text-white"
              >
                Open Video
              </a>
            </>
          ) : (
            <p className="text-muted-foreground">
              Video not available
            </p>
          )}
        </div>

      </div>

      {/* Scan Information */}

      <div className="glass rounded-xl p-6">
        <h2 className="text-xl font-semibold mb-4">
          Scan Information
        </h2>

        <div className="grid md:grid-cols-4 gap-4">

          <div>
            <p className="text-sm text-muted-foreground">
              Pages Found
            </p>

            <p className="text-2xl font-bold">
              {report.pages_found || 0}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Status
            </p>

            <p className="text-2xl font-bold text-green-500">
              Completed
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Scan Date
            </p>

            <p className="text-sm">
              {report.created_at
                ? new Date(
                    report.created_at
                  ).toLocaleString()
                : "N/A"}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Report ID
            </p>

            <p className="text-sm break-all">
              {report.id}
            </p>
          </div>

        </div>
      </div>

      {/* AI Health Assessment */}

      <div className="glass rounded-xl p-6">
        <h2 className="text-xl font-semibold mb-4">
          AI Health Assessment
        </h2>

        <div className="text-6xl font-bold text-violet-500">
          {report.overall_score || 0}%
        </div>

        <p className="mt-3 text-muted-foreground">
          Automated quality score generated from
          performance, accessibility, bugs and
          website structure analysis.
        </p>
      </div>

      {/* AI Recommendations */}

      <div className="glass rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Brain className="size-5" />
          <h2 className="text-xl font-semibold">
            AI Recommendations
          </h2>
        </div>

        <div className="space-y-3">

          {(report.bugs?.summary?.critical || 0) > 0 && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
              Fix critical bugs immediately.
            </div>
          )}

          {(report.accessibility?.total_issues || 0) > 0 && (
            <div className="p-3 rounded-lg bg-orange-500/10 border border-orange-500/20">
              Improve accessibility compliance.
            </div>
          )}

          {(report.performance?.page_load_time || 0) > 3 && (
            <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
              Optimize page loading speed.
            </div>
          )}

          {(report.overall_score || 0) >= 90 && (
            <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
              Website quality is excellent.
            </div>
          )}

        </div>
      </div>

    </div>
  );
}
