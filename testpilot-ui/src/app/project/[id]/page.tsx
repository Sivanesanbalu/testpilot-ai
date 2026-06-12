"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  Globe,
  Calendar,
  Brain,
  Activity,
  ShieldCheck,
  PlayCircle,
  Loader2,
  CheckCircle2,
  MonitorCheck,
  GitCompare,
} from "lucide-react";

import { dashboardApi } from "@/lib/api";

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

export default function ProjectDetailPage() {
  const params = useParams();

  const projectId = params?.id as string;

  const [project, setProject] =
    useState<any>(null);

  const [loading, setLoading] =
    useState(true);

  const [running, setRunning] =
    useState("");

  const [result, setResult] =
    useState<any>(null);
    
  useEffect(() => {
  if (!projectId) return;

  loadProject();
}, [projectId]);

  const loadProject =
    async () => {
      try {
        const { data } =
          await dashboardApi.getProject(
            projectId
          );

        setProject(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

  const runAIAnalysis = async () => {
  try {
    setRunning("ai");

    const { data } =
      await dashboardApi.aiAnalysis(
        project.website
      );

    console.log(
      "FULL AI RESPONSE",
      data
    );

    setResult(data);

  } catch (error) {
    console.error(
      "AI ERROR:",
      error
    );

    alert(
      "AI Analysis Failed"
    );
  } finally {
    setRunning("");
  }
};

  const runAccessibility = async () => {
  try {
    setRunning("accessibility");

    const { data } =
      await dashboardApi.qaReport(
        project.website
      );

    console.log(
      "ACCESSIBILITY DATA",
      data.accessibility
    );

    setResult(data);

  } catch (error) {
    console.error(error);

    alert(
      "Accessibility Test Failed"
    );
  } finally {
    setRunning("");
  }
};

  const runPerformance = async () => {
  try {
    setRunning("performance");

    const { data } =
      await dashboardApi.qaReport(
        project.website
      );

    console.log(
      "PERFORMANCE DATA",
      data.performance
    );

    setResult(data);

  } catch (error) {
    console.error(error);

    alert(
      "Performance Test Failed"
    );
  } finally {
    setRunning("");
  }
};

  const runAutonomousQA = async () => {
  try {
    setRunning("qa");
    setResult(null);

    const { data } =
      await dashboardApi.autonomousQA(
        project.website,
        "demo-user"
      );

    console.log(
      "FULL QA RESPONSE",
      data
    );

    setResult(data);

  } catch (error) {
    console.error(error);

    alert(
      "Autonomous QA Failed"
    );
  } finally {
    setRunning("");
  }
};

  const runFunctionalTest = async () => {
  try {
    setRunning("functional");

    const { data } =
      await dashboardApi.functionalTest(
        project.website
      );

    setResult((previous: any) => ({
      ...previous,
      functional_testing: data,
    }));
  } catch (error) {
    console.error(error);
    alert("Functional Test Failed");
  } finally {
    setRunning("");
  }
};

  const runAPITest = async () => {
  try {
    setRunning("api");

    const { data } =
      await dashboardApi.apiTest(
        project.website
      );

    setResult((previous: Record<string, unknown> | null) => ({
      ...(previous || {}),
      api_testing: data,
    }));
  } catch (error) {
    console.error(error);
    alert("API Test Failed");
  } finally {
    setRunning("");
  }
};

  const runCrossBrowserTest = async () => {
  try {
    setRunning("cross-browser");

    const { data } =
      await dashboardApi.crossBrowserTest(
        project.website
      );

    setResult((previous: Record<string, unknown> | null) => ({
      ...(previous || {}),
      cross_browser_testing: data,
    }));
  } catch (error) {
    console.error(error);
    alert("Cross Browser Test Failed");
  } finally {
    setRunning("");
  }
};

  const runMobileTest = async () => {
  try {
    setRunning("mobile");

    const { data } =
      await dashboardApi.mobileTest(
        project.website
      );

    setResult((previous: Record<string, unknown> | null) => ({
      ...(previous || {}),
      mobile_testing: data,
    }));
  } catch (error) {
    console.error(error);
    alert("Mobile Test Failed");
  } finally {
    setRunning("");
  }
};

  const runAutomationTest = async () => {
  try {
    setRunning("automation");

    const { data } =
      await dashboardApi.automationTest(
        project.website
      );

    setResult((previous: Record<string, unknown> | null) => ({
      ...(previous || {}),
      automation_testing: data,
    }));
  } catch (error) {
    console.error(error);
    alert("Automation Test Failed");
  } finally {
    setRunning("");
  }
};

  const runUITest = async () => {
  try {
    setRunning("ui");

    const { data } =
      await dashboardApi.uiTest(
        project.website
      );

    setResult((previous: any) => ({
      ...previous,
      ui_testing: data,
    }));
  } catch (error) {
    console.error(error);
    alert("UI Test Failed");
  } finally {
    setRunning("");
  }
};

  const runRegressionTest = async () => {
  try {
    setRunning("regression");

    const { data } =
      await dashboardApi.regressionTest(
        project.website
      );

    setResult((previous: any) => ({
      ...previous,
      regression_testing: data,
    }));
  } catch (error) {
    console.error(error);
    alert("Regression Test Failed");
  } finally {
    setRunning("");
  }
};

  const updateRegressionBaseline = async () => {
  try {
    setRunning("regression-baseline");

    const { data } =
      await dashboardApi.regressionTest(
        project.website,
        true
      );

    setResult((previous: any) => ({
      ...previous,
      regression_testing: data,
    }));
  } catch (error) {
    console.error(error);
    alert("Unable to update regression baseline");
  } finally {
    setRunning("");
  }
};

  if (loading) {
    return (
      <div className="p-8">
        Loading Project...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="p-8">
        Project Not Found
      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* Header */}

      <div>
        <h1 className="text-4xl font-bold">
          {project.name}
        </h1>

        <p className="text-muted-foreground mt-2">
          Project Dashboard
        </p>
      </div>

      {/* Info */}

      <div className="grid md:grid-cols-3 gap-4">

        <div className="glass rounded-xl p-6">
          <div className="flex items-center gap-2 mb-2">
            <Globe className="size-5 text-violet-500" />
            Website
          </div>

          <p className="break-all">
            {project.website}
          </p>
        </div>

        <div className="glass rounded-xl p-6">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="size-5 text-blue-500" />
            Created
          </div>

          <p>
            {project.created_at
              ? new Date(
                  project.created_at
                ).toLocaleString()
              : "N/A"}
          </p>
        </div>

        <div className="glass rounded-xl p-6">
          <div className="flex items-center gap-2 mb-2">
            <Activity className="size-5 text-green-500" />
            Status
          </div>

          <p>Active</p>
        </div>

      </div>

      {/* Actions */}

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">

        <button
          onClick={runAIAnalysis}
          className="glass rounded-xl p-6 text-left hover:border-violet-500 transition"
        >
          {running === "ai" ? (
            <Loader2 className="size-8 animate-spin text-violet-500 mb-3" />
          ) : (
            <Brain className="size-8 text-violet-500 mb-3" />
          )}

          <h3 className="font-semibold">
            AI Analysis
          </h3>

          <p className="text-sm text-muted-foreground">
            Analyze website using AI
          </p>
        </button>

        <button
          onClick={runAccessibility}
          className="glass rounded-xl p-6 text-left hover:border-blue-500 transition"
        >
          {running ===
          "accessibility" ? (
            <Loader2 className="size-8 animate-spin text-blue-500 mb-3" />
          ) : (
            <ShieldCheck className="size-8 text-blue-500 mb-3" />
          )}

          <h3 className="font-semibold">
            Accessibility Test
          </h3>

          <p className="text-sm text-muted-foreground">
            Run accessibility scan
          </p>
        </button>

        <button
          onClick={runPerformance}
          className="glass rounded-xl p-6 text-left hover:border-green-500 transition"
        >
          {running ===
          "performance" ? (
            <Loader2 className="size-8 animate-spin text-green-500 mb-3" />
          ) : (
            <Activity className="size-8 text-green-500 mb-3" />
          )}

          <h3 className="font-semibold">
            Performance Test
          </h3>

          <p className="text-sm text-muted-foreground">
            Check speed metrics
          </p>
        </button>

        <button
          onClick={runAutonomousQA}
          className="glass rounded-xl p-6 text-left hover:border-pink-500 transition"
        >
          {running === "qa" ? (
            <Loader2 className="size-8 animate-spin text-pink-500 mb-3" />
          ) : (
            <PlayCircle className="size-8 text-pink-500 mb-3" />
          )}

          <h3 className="font-semibold">
            Autonomous QA
          </h3>

          <p className="text-sm text-muted-foreground">
            Run full AI testing
          </p>
        </button>

        <button
          onClick={runFunctionalTest}
          className="glass rounded-xl p-6 text-left hover:border-cyan-500 transition"
        >
          {running === "functional" ? (
            <Loader2 className="size-8 animate-spin text-cyan-500 mb-3" />
          ) : (
            <CheckCircle2 className="size-8 text-cyan-500 mb-3" />
          )}

          <h3 className="font-semibold">
            Functional Test
          </h3>

          <p className="text-sm text-muted-foreground">
            Verify buttons and user flows
          </p>
        </button>

        <button
          onClick={runAPITest}
          className="glass rounded-xl p-6 text-left hover:border-indigo-500 transition"
        >
          {running === "api" ? (
            <Loader2 className="size-8 animate-spin text-indigo-500 mb-3" />
          ) : (
            <Globe className="size-8 text-indigo-500 mb-3" />
          )}

          <h3 className="font-semibold">
            API Test
          </h3>

          <p className="text-sm text-muted-foreground">
            Check backend API responses
          </p>
        </button>

        <button
          onClick={runCrossBrowserTest}
          className="glass rounded-xl p-6 text-left hover:border-purple-500 transition"
        >
          {running === "cross-browser" ? (
            <Loader2 className="size-8 animate-spin text-purple-500 mb-3" />
          ) : (
            <Globe className="size-8 text-purple-500 mb-3" />
          )}

          <h3 className="font-semibold">
            Cross Browser Test
          </h3>

          <p className="text-sm text-muted-foreground">
            Check Chrome, Firefox and Edge
          </p>
        </button>

        <button
          onClick={runMobileTest}
          className="glass rounded-xl p-6 text-left hover:border-emerald-500 transition"
        >
          {running === "mobile" ? (
            <Loader2 className="size-8 animate-spin text-emerald-500 mb-3" />
          ) : (
            <MonitorCheck className="size-8 text-emerald-500 mb-3" />
          )}

          <h3 className="font-semibold">
            Mobile Test
          </h3>

          <p className="text-sm text-muted-foreground">
            Check Android and iPhone layouts
          </p>
        </button>

        <button
          onClick={runAutomationTest}
          className="glass rounded-xl p-6 text-left hover:border-fuchsia-500 transition"
        >
          {running === "automation" ? (
            <Loader2 className="size-8 animate-spin text-fuchsia-500 mb-3" />
          ) : (
            <PlayCircle className="size-8 text-fuchsia-500 mb-3" />
          )}

          <h3 className="font-semibold">
            Automation Test
          </h3>

          <p className="text-sm text-muted-foreground">
            Generate Selenium, Playwright and Cypress cases
          </p>
        </button>

        <button
          onClick={runUITest}
          className="glass rounded-xl p-6 text-left hover:border-orange-500 transition"
        >
          {running === "ui" ? (
            <Loader2 className="size-8 animate-spin text-orange-500 mb-3" />
          ) : (
            <MonitorCheck className="size-8 text-orange-500 mb-3" />
          )}

          <h3 className="font-semibold">
            UI Test
          </h3>

          <p className="text-sm text-muted-foreground">
            Check layout on desktop and mobile
          </p>
        </button>

        <button
          onClick={runRegressionTest}
          className="glass rounded-xl p-6 text-left hover:border-teal-500 transition"
        >
          {running === "regression" ? (
            <Loader2 className="size-8 animate-spin text-teal-500 mb-3" />
          ) : (
            <GitCompare className="size-8 text-teal-500 mb-3" />
          )}

          <h3 className="font-semibold">
            Regression Test
          </h3>

          <p className="text-sm text-muted-foreground">
            Compare against visual baseline
          </p>
        </button>

      </div>

      {/* Result Panel */}

      {/* Result Dashboard */}

{result && (
  <div className="space-y-6">

    {result.message && (
      <div className="glass rounded-xl border border-yellow-500/40 p-5">
        <p className="font-medium text-yellow-500">
          {result.message}
        </p>
      </div>
    )}

    {/* Score Cards */}

    {(result.overall_score !== undefined ||
      result.grade !== undefined ||
      result.bugs ||
      result.accessibility) && (
    <div className="grid md:grid-cols-4 gap-4">

      {result.overall_score !== undefined && (
      <div className="glass rounded-xl p-5">
        <p className="text-sm text-muted-foreground">
          Overall Score
        </p>

        <h2 className="text-4xl font-bold text-violet-500">
          {result.overall_score}%
        </h2>
      </div>
      )}

      {result.grade !== undefined && (
      <div className="glass rounded-xl p-5">
        <p className="text-sm text-muted-foreground">
          Grade
        </p>

        <h2 className="text-4xl font-bold text-green-500">
          {result.grade}
        </h2>
      </div>
      )}

      {result.bugs && (
      <div className="glass rounded-xl p-5">
        <p className="text-sm text-muted-foreground">
          Bugs Found
        </p>

        <h2 className="text-4xl font-bold text-red-500">
          {result.bugs?.summary?.total_bugs || 0}
        </h2>
      </div>
      )}

      {result.accessibility && (
      <div className="glass rounded-xl p-5">
        <p className="text-sm text-muted-foreground">
          Accessibility Issues
        </p>

        <h2 className="text-4xl font-bold text-yellow-500">
          {result.accessibility?.total_issues || 0}
        </h2>
      </div>
      )}

    </div>
    )}

    {/* Performance */}

    {result.performance && (
    <div className="glass rounded-xl p-6">

      <h3 className="text-xl font-semibold mb-4">
        Performance Metrics
      </h3>

      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">

        <div>
          <p className="text-muted-foreground">
            Load Time
          </p>

          <h4 className="text-2xl font-bold">
            {result.performance.page_load_time ?? 0}s
          </h4>
        </div>

        <div>
          <p className="text-muted-foreground">
            Grade
          </p>

          <h4 className="text-2xl font-bold">
            {result.performance.performance_grade || "-"}
          </h4>
        </div>

        <div>
          <p className="text-muted-foreground">
            Status
          </p>

          <h4 className="text-2xl font-bold">
            {result.performance.status || "-"}
          </h4>
        </div>

        <div>
          <p className="text-muted-foreground">
            Page Size
          </p>

          <h4 className="text-2xl font-bold">
            {result.performance.page_size_kb ?? 0} KB
          </h4>
        </div>

        <div>
          <p className="text-muted-foreground">
            Resources
          </p>

          <h4 className="text-2xl font-bold">
            {result.performance.resources ?? 0}
          </h4>
        </div>

      </div>

    </div>
    )}

    {(result.functional_testing ||
      result.api_testing ||
      result.cross_browser_testing ||
      result.mobile_testing ||
      result.automation_testing ||
      result.ui_testing ||
      result.regression_testing) && (
      <div className="grid lg:grid-cols-4 gap-4">

        {result.functional_testing && (
          <div className="glass rounded-xl p-6">
            <h3 className="text-lg font-semibold">
              Functional Testing
            </h3>
            <p className="mt-3 text-3xl font-bold text-cyan-500">
              {result.functional_testing.passed ?? 0}
              /
              {result.functional_testing.total_tests ?? 0}
            </p>
            <p className="text-sm text-muted-foreground">
              tests passed
            </p>
            <p className="mt-3 text-sm">
              Status: {result.functional_testing.status ?? "ERROR"}
              {" | "}
              Failed: {result.functional_testing.failed ?? 0}
              {" | "}
              Warnings: {result.functional_testing.warnings ?? 0}
            </p>
          </div>
        )}

        {result.api_testing && (
          <div className="glass rounded-xl p-6">
            <h3 className="text-lg font-semibold">
              API Testing
            </h3>
            <p className="mt-3 text-3xl font-bold text-indigo-500">
              {result.api_testing.passed ?? 0}
              /
              {result.api_testing.total_tests ?? 0}
            </p>
            <p className="text-sm text-muted-foreground">
              API responses passed
            </p>
            <p className="mt-3 text-sm">
              Status: {result.api_testing.status ?? "ERROR"}
              {" | "}
              Failed: {result.api_testing.failed ?? 0}
              {" | "}
              Warnings: {result.api_testing.warnings ?? 0}
            </p>
          </div>
        )}

        {result.cross_browser_testing && (
          <div className="glass rounded-xl p-6">
            <h3 className="text-lg font-semibold">
              Cross Browser Testing
            </h3>
            <p className="mt-3 text-3xl font-bold text-purple-500">
              {result.cross_browser_testing.passed ?? 0}
              /
              {result.cross_browser_testing.total_browsers ?? 0}
            </p>
            <p className="text-sm text-muted-foreground">
              browsers passed
            </p>
            <p className="mt-3 text-sm">
              Status: {result.cross_browser_testing.status ?? "ERROR"}
              {" | "}
              Failed: {result.cross_browser_testing.failed ?? 0}
            </p>
          </div>
        )}

        {result.mobile_testing && (
          <div className="glass rounded-xl p-6">
            <h3 className="text-lg font-semibold">
              Mobile Testing
            </h3>
            <p className="mt-3 text-3xl font-bold text-emerald-500">
              {result.mobile_testing.passed ?? 0}
              /
              {result.mobile_testing.total_devices ?? 0}
            </p>
            <p className="text-sm text-muted-foreground">
              devices passed
            </p>
            <p className="mt-3 text-sm">
              Status: {result.mobile_testing.status ?? "ERROR"}
              {" | "}
              Failed: {result.mobile_testing.failed ?? 0}
            </p>
          </div>
        )}

        {result.automation_testing && (
          <div className="glass rounded-xl p-6">
            <h3 className="text-lg font-semibold">
              Automation Testing
            </h3>
            <p className="mt-3 text-3xl font-bold text-fuchsia-500">
              {result.automation_testing.passed ?? 0}
              /
              {result.automation_testing.total_tests ?? 0}
            </p>
            <p className="text-sm text-muted-foreground">
              smoke tests passed
            </p>
            <p className="mt-3 text-sm">
              Tools: {(result.automation_testing.tools || []).join(", ")}
            </p>
          </div>
        )}

        {result.ui_testing && (
          <div className="glass rounded-xl p-6">
            <h3 className="text-lg font-semibold">
              UI Testing
            </h3>
            <p className="mt-3 text-3xl font-bold text-orange-500">
              {result.ui_testing.total_issues ?? 0}
            </p>
            <p className="text-sm text-muted-foreground">
              layout and visual issues
            </p>
            <p className="mt-3 text-sm">
              Status: {result.ui_testing.status ?? "ERROR"}
              {" | "}
              High: {result.ui_testing.high_issues ?? 0}
            </p>
          </div>
        )}

        {result.regression_testing && (
          <div className="glass rounded-xl p-6">
            <h3 className="text-lg font-semibold">
              Regression Testing
            </h3>
            <p className="mt-3 text-3xl font-bold text-teal-500">
              {result.regression_testing.change_percent ?? 0}%
            </p>
            <p className="text-sm text-muted-foreground">
              visual change detected
            </p>
            <p className="mt-3 text-sm">
              Status: {result.regression_testing.status ?? "ERROR"}
            </p>
            {result.regression_testing.status === "BASELINE_CREATED" && (
              <p className="mt-2 text-sm text-muted-foreground">
                First run captured the baseline. Run again to compare changes.
              </p>
            )}
          </div>
        )}

      </div>
    )}

    {result.functional_testing?.tests?.length > 0 && (
      <div className="glass rounded-xl p-6">
        <h3 className="text-xl font-semibold mb-4">
          Functional Test Results
        </h3>

        <div className="space-y-3">
          {result.functional_testing.tests.map(
            (test: any, index: number) => (
              <div
                key={`${test.name}-${index}`}
                className="flex flex-col gap-1 rounded-lg border border-border p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium">
                    {test.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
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

    {result.api_testing?.checks?.length > 0 && (
      <div className="glass rounded-xl p-6">
        <h3 className="text-xl font-semibold mb-4">
          API Test Results
        </h3>

        <div className="space-y-3">
          {result.api_testing.checks.map(
            (check: ApiCheck, index: number) => (
              <div
                key={`${check.url}-${index}`}
                className="flex flex-col gap-1 rounded-lg border border-border p-3 lg:flex-row lg:items-center lg:justify-between"
              >
                <div>
                  <p className="break-all font-medium">
                    {check.method} {check.url}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    HTTP {check.status_code ?? "N/A"}
                    {" | "}
                    {check.response_time_ms ?? 0}ms
                    {" | "}
                    {check.content_type ?? "unknown"}
                    {" | "}
                    {check.details}
                  </p>
                </div>
                <span className="text-sm font-semibold">
                  {check.status}
                </span>
              </div>
            )
          )}
        </div>
      </div>
    )}

    {result.cross_browser_testing?.browsers?.length > 0 && (
      <div className="glass rounded-xl p-6">
        <h3 className="text-xl font-semibold mb-4">
          Cross Browser Results
        </h3>

        <div className="grid md:grid-cols-3 gap-3">
          {result.cross_browser_testing.browsers.map(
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

    {result.mobile_testing?.devices?.length > 0 && (
      <div className="glass rounded-xl p-6">
        <h3 className="text-xl font-semibold mb-4">
          Mobile Test Results
        </h3>

        <div className="grid md:grid-cols-2 gap-3">
          {result.mobile_testing.devices.map(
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

    {result.automation_testing?.execution_results?.length > 0 && (
      <div className="glass rounded-xl p-6">
        <h3 className="text-xl font-semibold mb-4">
          Automation Test Results
        </h3>

        <div className="space-y-3">
          {result.automation_testing.execution_results.map(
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

    {result.ui_testing?.issues?.length > 0 && (
      <div className="glass rounded-xl p-6">
        <h3 className="text-xl font-semibold mb-4">
          UI Test Issues
        </h3>

        <div className="grid md:grid-cols-2 gap-3">
          {result.ui_testing.issues.map(
            (issue: any, index: number) => (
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
            )
          )}
        </div>
      </div>
    )}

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
            {running === "regression-baseline"
              ? "Updating..."
              : "Accept Current as Baseline"}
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



    {/* Test Cases */}

{Array.isArray(result.test_cases) && (
<div className="glass rounded-xl p-6">

  <h3 className="text-xl font-semibold mb-4">
    Generated Test Cases
  </h3>

  <div className="space-y-3">
    {result?.test_cases &&
    result.test_cases.length > 0 ? (
      result.test_cases.map((tc: any) => (
        <div
          key={tc.id}
          className="border border-border rounded-xl p-4"
        >
          <div className="flex justify-between items-center">
            <h4 className="font-semibold">
              {tc.id}
            </h4>

            <span className="px-2 py-1 rounded bg-violet-500/20 text-violet-400 text-xs">
              {tc.priority}
            </span>
          </div>

          <p className="mt-2 font-medium">
            {tc.name}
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

        {result?.recommendations?.length > 0 &&
            result.recommendations.map(
          (rec: string, index: number) => (
            <li
              key={index}
              className="text-sm"
            >
              ✅ {rec}
            </li>
          )
        )}

      </ul>

    </div>
    )}

  </div>
)}

    </div>
  );
}
