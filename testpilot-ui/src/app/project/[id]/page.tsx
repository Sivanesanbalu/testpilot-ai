"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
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
  ClipboardList,
  Bug,
  ExternalLink,
  Ticket,
  Camera,
  FileText,
  Link2,
  Download,
  FileSpreadsheet,
  Gauge,
  TimerReset,
  Database,
  Network,
  Radio,
  Boxes,
  Radar,
  Eye,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { BreadcrumbNav } from "@/components/layout/BreadcrumbNav";
import { ProductionMonitoringPanel } from "@/components/production/ProductionMonitoringPanel";
import { dashboardApi } from "@/lib/api";

const USER_ID = "sivanesan";

type ApiCheck = {
  method?: string;
  url?: string;
  resource_type?: string;
  status_code?: number;
  response_time_ms?: number;
  content_type?: string;
  details?: string;
  status?: string;
  severity?: string;
  body_preview?: string;
};

type ApiEndpoint = {
  method?: string;
  url?: string;
  resource_type?: string;
  has_body?: boolean;
};

type ApiIssue = {
  endpoint?: string;
  severity?: string;
  issue?: string;
  status_code?: number | null;
  response_time_ms?: number;
  recommendation?: string;
};

type SecurityFinding = {
  category?: string;
  severity?: string;
  title?: string;
  url?: string;
  evidence?: string;
  recommendation?: string;
  source?: string;
  confidence?: string | null;
  cwe?: string | null;
  zap_plugin_id?: string | null;
};

type SecurityCoverage = {
  status?: string;
  findings?: number;
  highest_severity?: string;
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

type VisualAIBug = {
  id?: string;
  viewport?: string;
  type?: string;
  severity?: string;
  title?: string;
  root_cause?: string;
  recommendation?: string;
  confidence?: number;
  screenshot?: string;
  evidence?: unknown[];
};

type UserJourney = {
  name?: string;
  steps?: string[];
};

type DiscoveredPage = {
  url?: string;
  title?: string;
  role?: string;
  status_code?: number | null;
  links_found?: number;
  priority?: number;
};

type DiscoveryJourney = {
  name?: string;
  pages?: DiscoveredPage[];
};

type CoverageTarget = {
  role?: string;
  url?: string;
  reason?: string;
  priority?: number;
};

type GeneratedTestCase = {
  id?: string;
  flow?: string;
  test?: string;
  name?: string;
  priority?: string;
  expected_result?: string;
  expected_url?: string;
};

type DetailedTestCase = {
  id?: string;
  title?: string;
  priority?: string;
  type?: string;
  preconditions?: string[];
  test_data?: Record<string, unknown>;
  steps?: string[];
  expected?: string;
  risk?: string;
};

type DetailedTestModule = {
  module?: string;
  test_cases?: DetailedTestCase[];
};

type AITestStep = {
  step?: string;
  status?: string;
  selector?: string;
  reason?: string;
  self_healed?: boolean;
  healing?: {
    failed_selector?: string | null;
    selector?: string;
    actual_type?: string | null;
    expected_type?: string;
    confidence?: number;
    reason?: string;
  };
};

type SelfHealingEvent = {
  test_id?: string;
  test_title?: string;
  step?: string;
  failed_selector?: string | null;
  healed_selector?: string;
  actual_type?: string | null;
  expected_type?: string;
  confidence?: number;
  reason?: string;
};

type SelectorCandidate = {
  selector?: string;
  text?: string;
  tag?: string;
  visible?: boolean;
  enabled?: boolean;
  score?: number;
};

type DebuggingAgentReport = {
  status?: string;
  issue?: string;
  selected?: string | null;
  actual_type?: string | null;
  expected_type?: string | null;
  confidence?: number;
  exact_cause?: string;
  recommended_selector?: string | null;
  ai_diagnosis?: {
    issue?: string;
    selected?: string | null;
    actual_type?: string | null;
    expected_type?: string | null;
    recommended_selector?: string | null;
    recommended_type?: string | null;
    confidence?: number;
    explanation?: string;
  };
  dom_inspection?: {
    title?: string;
    url?: string;
    total_controls?: number;
    visible_controls?: number;
    visible_control_sample?: {
      selector?: string;
      text?: string;
      tag?: string;
      enabled?: boolean;
    }[];
  };
  selector_inspection?: {
    current_selector?: string | null;
    selector_valid?: boolean;
    match_count?: number;
    found?: boolean;
    visible?: boolean;
    enabled?: boolean;
    covered_by?: string | null;
  };
  console_inspection?: {
    errors_found?: number;
    sample?: string[];
  };
  network_inspection?: {
    failures_found?: number;
    sample?: string[];
  };
  selector_candidates?: SelectorCandidate[];
};

type AITestResult = {
  id?: string;
  module?: string;
  title?: string;
  status?: string;
  reason?: string;
  failed_step?: string | null;
  screenshot?: string;
  matched_elements?: string[];
  steps?: AITestStep[];
};

type AIBug = {
  id?: string;
  title?: string;
  severity?: string;
  status?: string;
  failed_step?: string | null;
  reason?: string;
  screenshot?: string;
  screenshot_before?: string;
  screenshot_after?: string;
  possible_cause?: string;
  suggested_fix?: string;
  ai_fix_recommendation?: {
    title?: string;
    issue?: string;
    priority?: string;
    code_fix?: string;
    playwright_fix?: string;
    developer_notes?: string[];
    validation_steps?: string[];
  };
  matched_elements?: string[];
  confidence?: number;
  rca?: {
    hypothesis?: string;
    confidence?: number;
    element_state?: {
      selector?: string | null;
      found?: boolean;
      attached?: boolean;
      visible?: boolean;
      enabled?: boolean;
      covered_by?: string | null;
    };
    investigation?: {
      check?: string;
      result?: unknown;
    }[];
    exact_cause?: string;
    suggested_selector?: string | null;
    ai_diagnosis?: DebuggingAgentReport["ai_diagnosis"];
    selector_candidates?: SelectorCandidate[];
    debugging_agent?: DebuggingAgentReport;
  };
};

type CreatedTicket = {
  provider?: string;
  ticket_key?: string;
  ticket_url?: string;
  severity?: string;
  screenshot_attached?: boolean;
  rca_attached?: boolean;
};

type FoundElement = {
  type?: string;
  selector?: string;
  label?: string;
};

type SkippedFlow = {
  flow?: string;
  executable?: boolean;
  reason?: string;
  missing?: string[];
};

type ScreenshotHistoryItem = {
  id?: string;
  url?: string;
  label?: string;
  screenshot?: string;
  path?: string;
  created_at?: string;
  status?: string;
};

type TestScheduleItem = {
  id?: string;
  frequency?: string;
  test_types?: string[];
  time_of_day?: string;
  timezone?: string;
  enabled?: boolean;
  updated_at?: string;
};

type StressPhase = {
  phase?: number;
  virtual_users?: number;
  p95_ms?: number;
  error_rate?: number;
};

type UIAuditIssue = {
  viewport?: string;
  type?: string;
  count?: number;
  severity?: string;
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

  const [creatingTicket, setCreatingTicket] =
    useState("");

  const [createdTickets, setCreatedTickets] =
    useState<Record<string, CreatedTicket>>({});

  const [severityOverrides, setSeverityOverrides] =
    useState<Record<string, string>>({});

  const [screenshotHistory, setScreenshotHistory] =
    useState<ScreenshotHistoryItem[]>([]);

  const [schedule, setSchedule] =
    useState<TestScheduleItem | null>(null);

  const [scheduleFrequency, setScheduleFrequency] =
    useState("daily");

  const [scheduleTime, setScheduleTime] =
    useState("09:00");

  const [prodMonOpen, setProdMonOpen] =
    useState(false);

  const bugCount = Array.isArray(result?.bugs)
    ? result.bugs.length
    : result?.bugs?.summary?.total_bugs || 0;
    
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

  const loadAdvancedHistory = async () => {
    try {
      const [historyResponse, schedulesResponse] =
        await Promise.all([
          dashboardApi.screenshotHistory(
            projectId
          ),
          dashboardApi.getTestSchedules(
            projectId
          ),
        ]);

      setScreenshotHistory(
        historyResponse.data?.items || []
      );

      const savedSchedule =
        schedulesResponse.data?.items?.[0] ||
        null;

      setSchedule(savedSchedule);

      if (savedSchedule?.frequency) {
        setScheduleFrequency(
          savedSchedule.frequency
        );
      }

      if (savedSchedule?.time_of_day) {
        setScheduleTime(
          savedSchedule.time_of_day
        );
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (!projectId) return;

    const timer = window.setTimeout(
      () => {
        loadProject();
        loadAdvancedHistory();
      },
      0
    );

    return () =>
      window.clearTimeout(timer);
  }, [projectId]);

  const downloadBlob = (
    blob: Blob,
    filename: string
  ) => {
    const objectUrl =
      window.URL.createObjectURL(blob);
    const link =
      document.createElement("a");

    link.href = objectUrl;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(objectUrl);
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


  const runDetailedTestCases = async () => {
  try {
    setRunning("detailed-tests");
    setResult(null);

    const { data } =
      await dashboardApi.detailedTestCases(
        project.website
      );

    setResult(data);
  } catch (error) {
    console.error(
      "DETAILED TEST CASE ERROR:",
      error
    );

    alert(
      "Detailed Test Case Generation Failed"
    );
  } finally {
    setRunning("");
  }
};

  const runAITestCases = async () => {
    alert("FUNCTION STARTED");

    try {
      setRunning("ai-test-execution");
      setResult(null);

      console.log("PROJECT =", project);
      console.log("WEBSITE =", project?.website);

      const { data } =
        await dashboardApi.aiTestExecution(
          project.website
        );

      console.log("AI RESPONSE =", data);

      localStorage.setItem(
        "uiTestingResult",
        JSON.stringify(data)
      );

      alert("DATA SAVED");

      window.location.href =
        `/project/${projectId}/ui-testing`;

    } catch (error) {
      console.error(
        "AI TEST EXECUTION ERROR:",
        error
      );

      alert(
        "AI Test Execution Failed"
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
      await dashboardApi.lighthouseAudit(
        project.website
      );

    console.log(
      "PERFORMANCE DATA",
      data
    );

    setResult((previous: Record<string, unknown> | null) => ({
      ...(previous || {}),
      performance: data,
    }));

  } catch (error) {
    console.error(error);

    alert(
      "Performance Test Failed"
    );
  } finally {
    setRunning("");
  }
};

  const runWCAGScore = async () => {
  try {
    setRunning("wcag");

    const { data } =
      await dashboardApi.wcagScore(
        project.website
      );

    setResult((previous: Record<string, unknown> | null) => ({
      ...(previous || {}),
      accessibility: data,
      wcag_score: Math.max(
        0,
        100 - (data.total_issues || 0) * 5
      ),
    }));
  } catch (error) {
    console.error(error);
    alert("WCAG Score Failed");
  } finally {
    setRunning("");
  }
};

  const runBrokenLinkScan = async () => {
  try {
    setRunning("broken-links");

    const { data } =
      await dashboardApi.brokenLinkScan(
        project.website,
        60
      );

    setResult((previous: Record<string, unknown> | null) => ({
      ...(previous || {}),
      broken_link_scan: data,
    }));
  } catch (error) {
    console.error(error);
    alert("Broken Link Scan Failed");
  } finally {
    setRunning("");
  }
};

  const exportPdfReport = async () => {
  try {
    setRunning("pdf-export");

    const { data } =
      await dashboardApi.exportPdfReport(
        project.website
      );

    downloadBlob(
      data,
      "testpilot-qa-report.pdf"
    );
  } catch (error) {
    console.error(error);
    alert("PDF Export Failed");
  } finally {
    setRunning("");
  }
};

  const exportExcelReport = async () => {
  try {
    setRunning("excel-export");

    const { data } =
      await dashboardApi.exportExcelReport(
        project.website
      );

    downloadBlob(
      data,
      "testpilot-qa-report.xlsx"
    );
  } catch (error) {
    console.error(error);
    alert("Excel Export Failed");
  } finally {
    setRunning("");
  }
};

  const captureScreenshotHistory = async () => {
  try {
    setRunning("screenshot-history");

    const { data } =
      await dashboardApi.captureScreenshotHistory(
        project.website,
        projectId,
        `${project.name} capture`
      );

    setScreenshotHistory((previous) => [
      data,
      ...previous,
    ]);

    setResult((previous: Record<string, unknown> | null) => ({
      ...(previous || {}),
      screenshot_history: {
        latest: data,
        items: [
          data,
          ...screenshotHistory,
        ],
      },
    }));
  } catch (error) {
    console.error(error);
    alert("Screenshot Capture Failed");
  } finally {
    setRunning("");
  }
};

  const runLoadTest = async () => {
  try {
    setRunning("load-test");

    const { data } =
      await dashboardApi.loadTest(
        project.website,
        8,
        6
      );

    setResult((previous: Record<string, unknown> | null) => ({
      ...(previous || {}),
      load_testing: data,
    }));
  } catch (error) {
    console.error(error);
    alert("Load Test Failed");
  } finally {
    setRunning("");
  }
};

  const runStressTest = async () => {
  try {
    setRunning("stress-test");

    const { data } =
      await dashboardApi.stressTest(
        project.website,
        5,
        5,
        4
      );

    setResult((previous: Record<string, unknown> | null) => ({
      ...(previous || {}),
      stress_testing: data,
    }));
  } catch (error) {
    console.error(error);
    alert("Stress Test Failed");
  } finally {
    setRunning("");
  }
};

  const saveSchedule = async () => {
  try {
    setRunning("schedule");

    const { data } =
      await dashboardApi.saveTestSchedule(
        projectId,
        project.website,
        scheduleFrequency,
        [
          "lighthouse",
          "accessibility",
          "broken_links",
          "load",
        ],
        scheduleTime,
        Intl.DateTimeFormat()
          .resolvedOptions()
          .timeZone || "UTC",
        true
      );

    setSchedule(data);
    alert("Test schedule saved");
  } catch (error) {
    console.error(error);
    alert("Unable to save schedule");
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

  const runSecurityTest = async () => {
  try {
    setRunning("security");

    const { data } =
      await dashboardApi.securityTest(
        project.website,
        true
      );

    setResult((previous: Record<string, unknown> | null) => ({
      ...previous,
      security_testing: data,
    }));
  } catch (error) {
    console.error(error);
    alert("Security Test Failed");
  } finally {
    setRunning("");
  }
};

  const runAdvancedTest = async (
    runningKey: string,
    resultKey: string,
    request: (url: string) => Promise<{ data: unknown }>,
    label: string
  ) => {
    try {
      setRunning(runningKey);

      const { data } = await request(
        project.website
      );

      setResult((previous: Record<string, unknown> | null) => ({
        ...(previous || {}),
        [resultKey]: data,
      }));
    } catch (error) {
      console.error(error);
      alert(`${label} Failed`);
    } finally {
      setRunning("");
    }
  };

  const createTicket = async (
    provider: string,
    bug: AIBug
  ) => {
  const bugKey =
    bug.id || bug.title || "bug";
  const ticketKey =
    `${provider}-${bugKey}`;
  const selectedSeverity =
    severityOverrides[bugKey] ||
    bug.severity ||
    "High";

  try {
    setCreatingTicket(ticketKey);

    const { data } =
      await dashboardApi.createBugTicket(
        USER_ID,
        provider,
        {
          ...bug,
          severity:
            selectedSeverity,
        } as unknown as Record<string, unknown>
      );

    setCreatedTickets((previous) => ({
      ...previous,
      [ticketKey]: data,
    }));
  } catch (error) {
    console.error(error);
    alert(`Unable to create ${provider} ticket`);
  } finally {
    setCreatingTicket("");
  }
};

  const updateBugSeverity = (
    bug: AIBug,
    severity: string
  ) => {
    const bugKey =
      bug.id || bug.title || "bug";

    setSeverityOverrides((previous) => ({
      ...previous,
      [bugKey]: severity,
    }));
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
      <DashboardLayout>
        <div className="p-8 text-white/50">Loading Project...</div>
      </DashboardLayout>
    );
  }

  if (!project) {
    return (
      <DashboardLayout>
        <div className="p-8 text-white/50">Project Not Found</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">

        {/* Breadcrumbs: Projects > {project.name} */}
        <BreadcrumbNav
          items={[
            { label: "Projects", href: "/projects" },
            { label: project.name },
          ]}
          showHome
        />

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

        <Link
          href={`/project/${projectId}/website-understanding`}
          className="glass rounded-xl p-6 text-left hover:border-amber-500 transition block"
        >
          <Brain className="size-8 text-amber-500 mb-3" />

          <h3 className="font-semibold">
            Website Understanding
          </h3>

          <p className="text-sm text-muted-foreground">
            Discover flows and risks
          </p>
        </Link>

        <button
          onClick={runDetailedTestCases}
          className="glass rounded-xl p-6 text-left hover:border-sky-500 transition"
        >
          {running === "detailed-tests" ? (
            <Loader2 className="size-8 animate-spin text-sky-500 mb-3" />
          ) : (
            <ClipboardList className="size-8 text-sky-500 mb-3" />
          )}

          <h3 className="font-semibold">
            Detailed Test Cases
          </h3>

          <p className="text-sm text-muted-foreground">
            Generate QA-ready cases
          </p>
        </button>

        <button
          onClick={runAITestCases}
          className="glass rounded-xl p-6 text-left hover:border-red-500 transition"
        >
          {running === "ai-test-execution" ? (
            <Loader2 className="size-8 animate-spin text-red-500 mb-3" />
          ) : (
            <PlayCircle className="size-8 text-red-500 mb-3" />
          )}

          <h3 className="font-semibold">
            Self-Healing Automation
          </h3>

          <p className="text-sm text-muted-foreground">
            Recover broken selectors and continue tests
          </p>
        </button>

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
          onClick={runPerformance}
          className="glass rounded-xl p-6 text-left hover:border-lime-500 transition"
        >
          {running === "performance" ? (
            <Loader2 className="size-8 animate-spin text-lime-500 mb-3" />
          ) : (
            <Gauge className="size-8 text-lime-500 mb-3" />
          )}

          <h3 className="font-semibold">
            Lighthouse Audit
          </h3>

          <p className="text-sm text-muted-foreground">
            Capture load time, resources and grade
          </p>
        </button>

        <button
          onClick={runWCAGScore}
          className="glass rounded-xl p-6 text-left hover:border-blue-500 transition"
        >
          {running === "wcag" ? (
            <Loader2 className="size-8 animate-spin text-blue-500 mb-3" />
          ) : (
            <ShieldCheck className="size-8 text-blue-500 mb-3" />
          )}

          <h3 className="font-semibold">
            WCAG Score
          </h3>

          <p className="text-sm text-muted-foreground">
            Score alt text, labels and controls
          </p>
        </button>

        <button
          onClick={runBrokenLinkScan}
          className="glass rounded-xl p-6 text-left hover:border-rose-500 transition"
        >
          {running === "broken-links" ? (
            <Loader2 className="size-8 animate-spin text-rose-500 mb-3" />
          ) : (
            <Link2 className="size-8 text-rose-500 mb-3" />
          )}

          <h3 className="font-semibold">
            Broken Link Scanner
          </h3>

          <p className="text-sm text-muted-foreground">
            Validate links, images, scripts and assets
          </p>
        </button>

        <button
          onClick={exportPdfReport}
          className="glass rounded-xl p-6 text-left hover:border-red-500 transition"
        >
          {running === "pdf-export" ? (
            <Loader2 className="size-8 animate-spin text-red-500 mb-3" />
          ) : (
            <Download className="size-8 text-red-500 mb-3" />
          )}

          <h3 className="font-semibold">
            PDF Export
          </h3>

          <p className="text-sm text-muted-foreground">
            Download a full QA report
          </p>
        </button>

        <button
          onClick={exportExcelReport}
          className="glass rounded-xl p-6 text-left hover:border-emerald-500 transition"
        >
          {running === "excel-export" ? (
            <Loader2 className="size-8 animate-spin text-emerald-500 mb-3" />
          ) : (
            <FileSpreadsheet className="size-8 text-emerald-500 mb-3" />
          )}

          <h3 className="font-semibold">
            Excel Export
          </h3>

          <p className="text-sm text-muted-foreground">
            Export summary, bugs and metrics
          </p>
        </button>

        <button
          onClick={captureScreenshotHistory}
          className="glass rounded-xl p-6 text-left hover:border-cyan-500 transition"
        >
          {running === "screenshot-history" ? (
            <Loader2 className="size-8 animate-spin text-cyan-500 mb-3" />
          ) : (
            <Camera className="size-8 text-cyan-500 mb-3" />
          )}

          <h3 className="font-semibold">
            Screenshot History
          </h3>

          <p className="text-sm text-muted-foreground">
            Capture and save visual evidence
          </p>
        </button>

        <button
          onClick={runLoadTest}
          className="glass rounded-xl p-6 text-left hover:border-orange-500 transition"
        >
          {running === "load-test" ? (
            <Loader2 className="size-8 animate-spin text-orange-500 mb-3" />
          ) : (
            <Activity className="size-8 text-orange-500 mb-3" />
          )}

          <h3 className="font-semibold">
            Load Testing
          </h3>

          <p className="text-sm text-muted-foreground">
            Run bounded concurrent probes
          </p>
        </button>

        <button
          onClick={runStressTest}
          className="glass rounded-xl p-6 text-left hover:border-fuchsia-500 transition"
        >
          {running === "stress-test" ? (
            <Loader2 className="size-8 animate-spin text-fuchsia-500 mb-3" />
          ) : (
            <TimerReset className="size-8 text-fuchsia-500 mb-3" />
          )}

          <h3 className="font-semibold">
            Stress Testing
          </h3>

          <p className="text-sm text-muted-foreground">
            Step users upward and find degradation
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

        <Link
          href={`/project/${projectId}/ui-testing`}
          className="glass rounded-xl p-6 text-left hover:border-orange-500 transition block"
        >
          <MonitorCheck className="size-8 text-orange-500 mb-3" />

          <h3 className="font-semibold">
            UI Testing Dashboard
          </h3>

          <p className="text-sm text-muted-foreground">
            View UI testing reports and findings
          </p>
        </Link>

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

        <button
          onClick={runSecurityTest}
          className="glass rounded-xl p-6 text-left hover:border-rose-500 transition"
        >
          {running === "security" ? (
            <Loader2 className="size-8 animate-spin text-rose-500 mb-3" />
          ) : (
            <ShieldCheck className="size-8 text-rose-500 mb-3" />
          )}

          <h3 className="font-semibold">
            Security Test
          </h3>

          <p className="text-sm text-muted-foreground">
            OWASP ZAP, XSS, SQLi, headers and cookies
          </p>
        </button>

        <button
          onClick={() =>
            runAdvancedTest(
              "database",
              "database_testing",
              dashboardApi.databaseTest,
              "Database Test"
            )
          }
          className="glass rounded-xl p-6 text-left hover:border-slate-500 transition"
        >
          {running === "database" ? (
            <Loader2 className="size-8 animate-spin text-slate-500 mb-3" />
          ) : (
            <Database className="size-8 text-slate-500 mb-3" />
          )}

          <h3 className="font-semibold">
            Database Test
          </h3>

          <p className="text-sm text-muted-foreground">
            Validate data-backed endpoints and leakage
          </p>
        </button>

        <button
          onClick={() =>
            runAdvancedTest(
              "graphql",
              "graphql_testing",
              dashboardApi.graphqlTest,
              "GraphQL Test"
            )
          }
          className="glass rounded-xl p-6 text-left hover:border-violet-500 transition"
        >
          {running === "graphql" ? (
            <Loader2 className="size-8 animate-spin text-violet-500 mb-3" />
          ) : (
            <Network className="size-8 text-violet-500 mb-3" />
          )}

          <h3 className="font-semibold">
            GraphQL Test
          </h3>

          <p className="text-sm text-muted-foreground">
            Probe GraphQL endpoint shape and health
          </p>
        </button>

        <button
          onClick={() =>
            runAdvancedTest(
              "websocket",
              "websocket_testing",
              dashboardApi.websocketTest,
              "WebSocket Test"
            )
          }
          className="glass rounded-xl p-6 text-left hover:border-sky-500 transition"
        >
          {running === "websocket" ? (
            <Loader2 className="size-8 animate-spin text-sky-500 mb-3" />
          ) : (
            <Radio className="size-8 text-sky-500 mb-3" />
          )}

          <h3 className="font-semibold">
            WebSocket Test
          </h3>

          <p className="text-sm text-muted-foreground">
            Detect realtime connections and errors
          </p>
        </button>

        <button
          onClick={() =>
            runAdvancedTest(
              "contract",
              "contract_testing",
              dashboardApi.contractTest,
              "Contract Test"
            )
          }
          className="glass rounded-xl p-6 text-left hover:border-amber-500 transition"
        >
          {running === "contract" ? (
            <Loader2 className="size-8 animate-spin text-amber-500 mb-3" />
          ) : (
            <Boxes className="size-8 text-amber-500 mb-3" />
          )}

          <h3 className="font-semibold">
            Contract Test
          </h3>

          <p className="text-sm text-muted-foreground">
            Infer API contracts for service boundaries
          </p>
        </button>

        <button
          onClick={() =>
            runAdvancedTest(
              "chaos",
              "chaos_engineering",
              dashboardApi.chaosTest,
              "Chaos Engineering"
            )
          }
          className="glass rounded-xl p-6 text-left hover:border-red-500 transition"
        >
          {running === "chaos" ? (
            <Loader2 className="size-8 animate-spin text-red-500 mb-3" />
          ) : (
            <Radar className="size-8 text-red-500 mb-3" />
          )}

          <h3 className="font-semibold">
            Chaos Engineering
          </h3>

          <p className="text-sm text-muted-foreground">
            Run safe resilience probes
          </p>
        </button>

        <button
          onClick={() =>
            setProdMonOpen(prev => !prev)
          }
          className="glass rounded-xl p-6 text-left hover:border-green-500 transition"
        >
          <Activity className="size-8 text-green-500 mb-3" />

          <h3 className="font-semibold">
            Production Monitoring
          </h3>

          <p className="text-sm text-muted-foreground">
            {prodMonOpen ? "Close observability panel" : "View full production observability"}
          </p>
        </button>

        <button
          onClick={() =>
            runAdvancedTest(
              "synthetic-monitoring",
              "synthetic_monitoring",
              dashboardApi.syntheticMonitoring,
              "Synthetic Monitoring"
            )
          }
          className="glass rounded-xl p-6 text-left hover:border-cyan-500 transition"
        >
          {running === "synthetic-monitoring" ? (
            <Loader2 className="size-8 animate-spin text-cyan-500 mb-3" />
          ) : (
            <MonitorCheck className="size-8 text-cyan-500 mb-3" />
          )}

          <h3 className="font-semibold">
            Synthetic Monitoring
          </h3>

          <p className="text-sm text-muted-foreground">
            Run a browser journey health check
          </p>
        </button>

        <button
          onClick={() =>
            runAdvancedTest(
              "rum",
              "real_user_monitoring",
              dashboardApi.rumTest,
              "Real User Monitoring"
            )
          }
          className="glass rounded-xl p-6 text-left hover:border-lime-500 transition"
        >
          {running === "rum" ? (
            <Loader2 className="size-8 animate-spin text-lime-500 mb-3" />
          ) : (
            <Eye className="size-8 text-lime-500 mb-3" />
          )}

          <h3 className="font-semibold">
            Real User Monitoring
          </h3>

          <p className="text-sm text-muted-foreground">
            Detect RUM agents and browser metrics
          </p>
        </button>

      </div>

      {/* Scheduling */}

      <div className="glass rounded-xl p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Calendar className="size-5 text-amber-500" />
              <h2 className="text-xl font-semibold">
                Test Scheduling
              </h2>
            </div>

            <p className="mt-2 text-sm text-muted-foreground">
              Save an automated run cadence for this project.
            </p>
          </div>

          {schedule?.enabled && (
            <span className="w-fit rounded-lg border border-emerald-500/30 px-3 py-2 text-sm text-emerald-500">
              Active {schedule.frequency}
            </span>
          )}
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-[220px_180px_1fr]">
          <select
            value={scheduleFrequency}
            onChange={(event) =>
              setScheduleFrequency(
                event.target.value
              )
            }
            className="h-12 rounded-xl border border-border bg-background/30 px-4"
          >
            <option value="hourly">
              Hourly
            </option>
            <option value="daily">
              Daily
            </option>
            <option value="weekly">
              Weekly
            </option>
            <option value="monthly">
              Monthly
            </option>
          </select>

          <input
            type="time"
            value={scheduleTime}
            onChange={(event) =>
              setScheduleTime(
                event.target.value
              )
            }
            className="h-12 rounded-xl border border-border bg-background/30 px-4"
          />

          <button
            onClick={saveSchedule}
            className="h-12 rounded-xl bg-amber-500 px-6 font-medium text-black"
          >
            {running === "schedule"
              ? "Saving..."
              : "Save Schedule"}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 text-sm text-muted-foreground">
          {(
            schedule?.test_types || [
              "lighthouse",
              "accessibility",
              "broken_links",
              "load",
            ]
          ).map((testType) => (
            <span
              key={testType}
              className="rounded-lg border border-border px-3 py-2"
            >
              {testType.replace("_", " ")}
            </span>
          ))}
        </div>
      </div>

      {screenshotHistory.length > 0 && (
        <div className="glass rounded-xl p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">
                Screenshot History
              </h2>
              <p className="text-sm text-muted-foreground">
                Latest saved visual captures for this project.
              </p>
            </div>
            <span className="rounded-lg border border-border px-3 py-2 text-sm">
              {screenshotHistory.length} captures
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {screenshotHistory
              .slice(0, 4)
              .map((item) => (
                <div
                  key={item.id || item.screenshot}
                  className="rounded-lg border border-border p-3"
                >
                  {item.screenshot && (
                    <img
                      src={`http://127.0.0.1:8000/screenshots/${item.screenshot}`}
                      alt={item.label || "Saved screenshot"}
                      className="h-40 w-full rounded-md object-cover"
                    />
                  )}
                  <p className="mt-3 text-sm font-medium">
                    {item.label || "Capture"}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {item.created_at
                      ? new Date(
                          item.created_at
                        ).toLocaleString()
                      : "Saved"}
                  </p>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Production Monitoring Panel */}
      <ProductionMonitoringPanel
        open={prodMonOpen}
        onClose={() => setProdMonOpen(false)}
      />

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
      bugCount > 0 ||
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

      {bugCount > 0 && (
      <div className="glass rounded-xl p-5">
        <p className="text-sm text-muted-foreground">
          Bugs Found
        </p>

        <h2 className="text-4xl font-bold text-red-500">
          {bugCount}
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

    {(result.wcag_score !== undefined ||
      result.broken_link_scan ||
      result.load_testing ||
      result.stress_testing) && (
      <div className="grid gap-4 lg:grid-cols-2">
        {result.wcag_score !== undefined && (
          <div className="glass rounded-xl p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-semibold">
                  WCAG Score
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Accessibility quality estimate from detected issues.
                </p>
              </div>
              <span className="text-4xl font-bold text-blue-500">
                {result.wcag_score}%
              </span>
            </div>
          </div>
        )}

        {result.broken_link_scan && (
          <div className="glass rounded-xl p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-semibold">
                  Broken Link Scanner
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {result.broken_link_scan.links_checked || 0} links checked
                </p>
              </div>
              <span className="text-4xl font-bold text-rose-500">
                {result.broken_link_scan.broken_count || 0}
              </span>
            </div>

            {result.broken_link_scan.broken_links?.length > 0 && (
              <div className="mt-4 space-y-2">
                {result.broken_link_scan.broken_links
                  .slice(0, 6)
                  .map((link: ApiCheck) => (
                    <div
                      key={link.url}
                      className="rounded-lg border border-border p-3 text-sm"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-medium capitalize text-rose-500">
                          {link.status || "broken"}
                        </span>
                        <span className="text-muted-foreground">
                          HTTP {link.status_code ?? "N/A"}
                        </span>
                      </div>
                      <p className="mt-2 break-all font-mono text-xs">
                        {link.url}
                      </p>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {result.load_testing && (
          <div className="glass rounded-xl p-6">
            <h3 className="text-xl font-semibold">
              Load Testing
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
              {[
                ["Requests", result.load_testing.total_requests],
                ["P95", `${result.load_testing.p95_ms}ms`],
                ["Avg", `${result.load_testing.average_ms}ms`],
                ["RPS", result.load_testing.requests_per_second],
              ].map(([label, value]) => (
                <div
                  key={String(label)}
                  className="rounded-lg border border-border p-3"
                >
                  <p className="text-muted-foreground">
                    {label}
                  </p>
                  <p className="mt-1 text-lg font-semibold">
                    {value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {result.stress_testing && (
          <div className="glass rounded-xl p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-semibold">
                  Stress Testing
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Status: {result.stress_testing.status}
                </p>
              </div>
              <span className="rounded-lg border border-border px-3 py-2 text-sm">
                {result.stress_testing.breaking_point
                  ? `${result.stress_testing.breaking_point} users`
                  : "No break"}
              </span>
            </div>

            <div className="mt-4 space-y-2">
              {result.stress_testing.phases?.map((phase: StressPhase) => (
                <div
                  key={phase.phase}
                  className="grid grid-cols-4 gap-3 rounded-lg border border-border p-3 text-sm"
                >
                  <span>Phase {phase.phase}</span>
                  <span>{phase.virtual_users} users</span>
                  <span>P95 {phase.p95_ms}ms</span>
                  <span>{phase.error_rate}% errors</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    )}

    {(result.website_type ||
      result.critical_flows ||
      result.main_user_journeys ||
      result.high_risk_areas) && (
      <div className="glass rounded-xl p-6">
        <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">
              Website Type
            </p>
            <h3 className="text-2xl font-semibold">
              {result.website_type || "Unknown"}
            </h3>
          </div>

          {result.metadata?.counts && (
            <div className="grid grid-cols-3 gap-3 text-sm md:grid-cols-5">
              {Object.entries(result.metadata.counts).map(
                ([key, value]) => (
                  <div
                    key={key}
                    className="rounded-lg border border-border p-3 text-center"
                  >
                    <p className="font-semibold">
                      {String(value)}
                    </p>
                    <p className="capitalize text-muted-foreground">
                      {key}
                    </p>
                  </div>
                )
              )}
            </div>
          )}
        </div>

        {result.primary_business_objective && (
          <p className="mt-4 text-sm text-muted-foreground">
            {result.primary_business_objective}
          </p>
        )}

        {result.metadata?.element_inventory?.length > 0 && (
          <div className="mt-5">
            <h4 className="mb-3 font-semibold">
              Found Elements
            </h4>
            <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
              {result.metadata.element_inventory
                .slice(0, 18)
                .map((element: FoundElement, index: number) => (
                  <div
                    key={`${element.selector}-${index}`}
                    className="rounded-lg border border-border p-3 text-sm"
                  >
                    <p className="font-mono text-amber-500 break-all">
                      {element.selector}
                    </p>
                    <p className="mt-1 text-muted-foreground">
                      {element.type} · {element.label || "Element"}
                    </p>
                  </div>
                ))}
            </div>
          </div>
        )}

        {result.site_discovery?.pages?.length > 0 && (
          <div className="mt-5 rounded-lg border border-border p-4">
            <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
              <div>
                <h4 className="font-semibold">
                  Multi-Page Discovery
                </h4>
                <p className="mt-1 text-sm text-muted-foreground">
                  {result.site_discovery.total_pages || 0} pages mapped from homepage navigation
                </p>
              </div>

              <span className="w-fit rounded border border-emerald-500/30 px-3 py-2 text-sm text-emerald-500">
                Sitemap Generated
              </span>
            </div>

            {result.site_discovery.coverage_targets?.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-sm font-medium">
                  Coverage Targets
                </p>
                <div className="grid gap-2 md:grid-cols-2">
                  {result.site_discovery.coverage_targets
                    .slice(0, 6)
                    .map((target: CoverageTarget, index: number) => (
                      <div
                        key={`${target.role}-${index}`}
                        className="rounded border border-border/60 p-3 text-sm"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="font-medium">
                            {target.role}
                          </p>
                          <span className="text-xs text-muted-foreground">
                            P{target.priority ?? 0}
                          </span>
                        </div>
                        <p className="mt-1 break-all font-mono text-xs text-emerald-500">
                          {target.url}
                        </p>
                        <p className="mt-2 text-muted-foreground">
                          {target.reason}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {result.site_discovery.journey_map?.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-sm font-medium">
                  Discovered User Journeys
                </p>
                <div className="space-y-2">
                  {result.site_discovery.journey_map.map(
                    (journey: DiscoveryJourney, index: number) => (
                      <div
                        key={`${journey.name}-${index}`}
                        className="rounded border border-border/60 p-3 text-sm"
                      >
                        <p className="font-medium">
                          {journey.name}
                        </p>
                        <p className="mt-2 break-all text-muted-foreground">
                          {(journey.pages || [])
                            .map((page) => page.role || page.title || page.url)
                            .join(" -> ")}
                        </p>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

            <div className="mt-4">
              <p className="mb-2 text-sm font-medium">
                Sitemap
              </p>
              <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
                {result.site_discovery.pages
                  .slice(0, 12)
                  .map((page: DiscoveredPage, index: number) => (
                    <div
                      key={`${page.url}-${index}`}
                      className="rounded border border-border/60 p-3 text-sm"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded border border-border px-2 py-1 text-xs">
                          {page.role || "Page"}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          HTTP {page.status_code ?? "N/A"}
                        </span>
                      </div>
                      <p className="mt-2 font-medium">
                        {page.title || page.role || "Untitled"}
                      </p>
                      <p className="mt-1 break-all font-mono text-xs text-muted-foreground">
                        {page.url}
                      </p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {page.links_found ?? 0} links found
                      </p>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {result.critical_flows?.length > 0 && (
          <div className="mt-5">
            <h4 className="mb-3 font-semibold">
              Critical Flows
            </h4>
            <div className="flex flex-wrap gap-2">
              {result.critical_flows.map(
                (flow: string) => (
                  <span
                    key={flow}
                    className="rounded-lg border border-amber-500/30 px-3 py-2 text-sm text-amber-500"
                  >
                    {flow}
                  </span>
                )
              )}
            </div>
          </div>
        )}

        {result.main_user_journeys?.length > 0 && (
          <div className="mt-5 grid gap-3 lg:grid-cols-2">
            {result.main_user_journeys.map(
              (journey: UserJourney, index: number) => (
                <div
                  key={`${journey.name}-${index}`}
                  className="rounded-lg border border-border p-4"
                >
                  <h4 className="font-semibold">
                    {journey.name}
                  </h4>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {(journey.steps || []).join(
                      " -> "
                    )}
                  </p>
                </div>
              )
            )}
          </div>
        )}

        {result.high_risk_areas?.length > 0 && (
          <div className="mt-5">
            <h4 className="mb-3 font-semibold">
              High-Risk Areas
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {result.high_risk_areas.map(
                (risk: string, index: number) => (
                  <li key={`${risk}-${index}`}>
                    {risk}
                  </li>
                )
              )}
            </ul>
          </div>
        )}
      </div>
    )}

    {result.detailed_test_cases?.length > 0 && (
      <div className="glass rounded-xl p-6">
        <div className="mb-5 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-xl font-semibold">
              Detailed Test Cases
            </h3>
            <p className="text-sm text-muted-foreground">
              {result.detailed_test_cases.reduce(
                (
                  total: number,
                  module: DetailedTestModule
                ) =>
                  total +
                  (module.test_cases?.length || 0),
                0
              )}{" "}
              execution-ready scenarios
            </p>
          </div>

          {result.website_type && (
            <span className="rounded-lg border border-sky-500/30 px-3 py-2 text-sm text-sky-500">
              {result.website_type}
            </span>
          )}
        </div>

        <div className="space-y-5">
          {result.detailed_test_cases.map(
            (module: DetailedTestModule, moduleIndex: number) => (
              <div
                key={`${module.module}-${moduleIndex}`}
                className="rounded-lg border border-border p-4"
              >
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h4 className="text-lg font-semibold">
                    {module.module || "General"}
                  </h4>
                  <span className="text-sm text-muted-foreground">
                    {module.test_cases?.length || 0} cases
                  </span>
                </div>

                <div className="space-y-3">
                  {(module.test_cases || []).map(
                    (testCase: DetailedTestCase) => (
                      <div
                        key={testCase.id}
                        className="rounded-lg border border-border/70 p-4"
                      >
                        <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                          <div>
                            <p className="text-sm font-semibold text-sky-500">
                              {testCase.id}
                            </p>
                            <h5 className="font-semibold">
                              {testCase.title}
                            </h5>
                          </div>

                          <div className="flex flex-wrap gap-2 text-xs">
                            <span className="rounded border border-border px-2 py-1">
                              {testCase.priority || "Medium"}
                            </span>
                            <span className="rounded border border-border px-2 py-1">
                              {testCase.type || "Functional"}
                            </span>
                          </div>
                        </div>

                        {testCase.preconditions &&
                          testCase.preconditions.length > 0 && (
                            <p className="mt-3 text-sm text-muted-foreground">
                              Preconditions: {testCase.preconditions.join(", ")}
                            </p>
                          )}

                        {testCase.steps &&
                          testCase.steps.length > 0 && (
                            <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm">
                              {testCase.steps.map(
                                (step: string, index: number) => (
                                  <li key={`${step}-${index}`}>
                                    {step}
                                  </li>
                                )
                              )}
                            </ol>
                          )}

                        {testCase.expected && (
                          <p className="mt-3 text-sm text-muted-foreground">
                            Expected: {testCase.expected}
                          </p>
                        )}

                        {testCase.risk && (
                          <p className="mt-2 text-sm text-muted-foreground">
                            Risk: {testCase.risk}
                          </p>
                        )}
                      </div>
                    )
                  )}
                </div>
              </div>
            )
          )}
        </div>
      </div>
    )}

    {result.execution_feasibility?.skipped_flows?.length > 0 && (
      <div className="glass rounded-xl p-6">
        <h3 className="text-xl font-semibold mb-4">
          Execution Feasibility
        </h3>

        <div className="grid gap-3 md:grid-cols-2">
          {result.execution_feasibility.skipped_flows.map(
            (flow: SkippedFlow, index: number) => (
              <div
                key={`${flow.flow}-${index}`}
                className="rounded-lg border border-orange-500/30 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">
                      {flow.flow}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {flow.reason}
                    </p>
                  </div>
                  <span className="rounded border border-orange-500/30 px-2 py-1 text-xs text-orange-500">
                    Can Execute: NO
                  </span>
                </div>

                {flow.missing && flow.missing.length > 0 && (
                  <p className="mt-3 text-sm text-muted-foreground">
                    Missing: {flow.missing.join(", ")}
                  </p>
                )}
              </div>
            )
          )}
        </div>
      </div>
    )}

    {result.summary && Array.isArray(result.results) && (
      <div className="space-y-5">
        {result.workflow?.length > 0 && (
          <div className="glass rounded-xl p-6">
            <h3 className="text-xl font-semibold mb-4">
              Autonomous QA Workflow
            </h3>
            <div className="grid gap-3 md:grid-cols-5">
              {result.workflow.map(
                (stage: string, index: number) => (
                  <div
                    key={stage}
                    className="rounded-lg border border-border p-3"
                  >
                    <p className="text-xs text-muted-foreground">
                      Stage {index + 1}
                    </p>
                    <p className="font-semibold">
                      {stage}
                    </p>
                  </div>
                )
              )}
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-6 gap-4">
          <div className="glass rounded-xl p-5">
            <p className="text-sm text-muted-foreground">
              Tests Run
            </p>
            <h2 className="text-3xl font-bold">
              {result.tests_run || 0}
            </h2>
          </div>

          <div className="glass rounded-xl p-5">
            <p className="text-sm text-muted-foreground">
              Passed
            </p>
            <h2 className="text-3xl font-bold text-green-500">
              {result.summary.passed || 0}
            </h2>
          </div>

          <div className="glass rounded-xl p-5">
            <p className="text-sm text-muted-foreground">
              Failed
            </p>
            <h2 className="text-3xl font-bold text-red-500">
              {result.summary.failed || 0}
            </h2>
          </div>

          <div className="glass rounded-xl p-5">
            <p className="text-sm text-muted-foreground">
              Critical
            </p>
            <h2 className="text-3xl font-bold text-red-500">
              {result.summary.critical || 0}
            </h2>
          </div>

          <div className="glass rounded-xl p-5">
            <p className="text-sm text-muted-foreground">
              Self-Healed
            </p>
            <h2 className="text-3xl font-bold text-emerald-500">
              {result.self_healing?.total_healed || 0}
            </h2>
          </div>

          <div className="glass rounded-xl p-5">
            <p className="text-sm text-muted-foreground">
              Major
            </p>
            <h2 className="text-3xl font-bold text-orange-500">
              {result.summary.major || 0}
            </h2>
          </div>
        </div>

        {result.found_elements?.length > 0 && (
          <div className="glass rounded-xl p-6">
            <h3 className="text-xl font-semibold mb-4">
              Found Page Elements
            </h3>

            <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
              {result.found_elements
                .slice(0, 24)
                .map((element: FoundElement, index: number) => (
                  <div
                    key={`${element.selector}-${index}`}
                    className="rounded-lg border border-border p-3 text-sm"
                  >
                    <p className="font-mono text-red-500 break-all">
                      {element.selector}
                    </p>
                    <p className="mt-1 text-muted-foreground">
                      {element.type} · {element.label || "Element"}
                    </p>
                  </div>
                ))}
            </div>
          </div>
        )}

        {result.self_healing?.events?.length > 0 && (
          <div className="glass rounded-xl p-6">
            <h3 className="text-xl font-semibold mb-4">
              Self-Healing Automation
            </h3>

            <div className="space-y-3">
              {result.self_healing.events.map(
                (event: SelfHealingEvent, index: number) => (
                  <div
                    key={`${event.test_id}-${event.healed_selector}-${index}`}
                    className="rounded-lg border border-emerald-500/30 p-4"
                  >
                    <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                      <div>
                        <p className="text-sm font-semibold text-emerald-500">
                          {event.test_id} · Selector Healed
                        </p>
                        <h4 className="font-semibold">
                          {event.test_title}
                        </h4>
                      </div>

                      <span className="w-fit rounded border border-emerald-500/30 px-2 py-1 text-xs text-emerald-500">
                        {event.confidence}% confidence
                      </span>
                    </div>

                    <p className="mt-3 text-sm text-muted-foreground">
                      {event.step}
                    </p>

                    <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
                      <div className="rounded border border-border/60 p-3">
                        <p className="font-medium">
                          Failed
                        </p>
                        <p className="mt-1 break-all font-mono text-red-500">
                          {event.failed_selector || "Generated selector"}
                        </p>
                      </div>

                      <div className="rounded border border-border/60 p-3">
                        <p className="font-medium">
                          AI Found
                        </p>
                        <p className="mt-1 break-all font-mono text-emerald-500">
                          {event.healed_selector}
                        </p>
                      </div>
                    </div>

                    <p className="mt-3 text-sm text-muted-foreground">
                      Continued with {event.actual_type || "matching element"} for expected {event.expected_type || "element"}.
                    </p>
                  </div>
                )
              )}
            </div>
          </div>
        )}

        {result.bugs?.length > 0 && (
          <div className="glass rounded-xl p-6">
            <h3 className="text-xl font-semibold mb-4">
              AI Bug Finder
            </h3>

            <div className="space-y-4">
              {result.bugs.map(
                (bug: AIBug) => {
                  const bugKey =
                    bug.id || bug.title || "bug";
                  const selectedSeverity =
                    severityOverrides[bugKey] ||
                    bug.severity ||
                    "High";
                  const hasScreenshot =
                    Boolean(
                      bug.screenshot ||
                        bug.screenshot_before ||
                        bug.screenshot_after
                    );
                  const hasRca =
                    Boolean(bug.rca);
                  const githubTicketKey =
                    `github-${bugKey}`;
                  const jiraTicketKey =
                    `jira-${bugKey}`;
                  const githubTicket =
                    createdTickets[githubTicketKey];
                  const jiraTicket =
                    createdTickets[jiraTicketKey];

                  return (
                  <div
                    key={bugKey}
                    className="rounded-lg border border-border p-4"
                  >
                    <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                      <div>
                        <p className="text-sm font-semibold text-red-500">
                          {bug.id}
                        </p>
                        <h4 className="font-semibold">
                          {bug.title}
                        </h4>
                      </div>

                      <span className="w-fit rounded border border-red-500/30 px-2 py-1 text-xs text-red-500">
                        {bug.severity}
                      </span>
                    </div>

                    {bug.failed_step && (
                      <p className="mt-3 text-sm">
                        Failed Step: {bug.failed_step}
                      </p>
                    )}

                    <p className="mt-2 text-sm text-muted-foreground">
                      Reason: {bug.reason}
                    </p>

                    {bug.matched_elements &&
                      bug.matched_elements.length > 0 && (
                        <p className="mt-2 text-sm text-muted-foreground">
                          Elements: {bug.matched_elements.join(", ")}
                        </p>
                      )}

                    {bug.possible_cause && (
                      <p className="mt-2 text-sm text-muted-foreground">
                        Possible Cause: {bug.possible_cause}
                      </p>
                    )}

                    <div className="mt-4 rounded-lg border border-border/70 p-4">
                      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="inline-flex items-center gap-1 rounded border border-red-500/30 px-2 py-1 text-red-500">
                              <Bug className="size-3" />
                              Bug Found
                            </span>
                            <span className="inline-flex items-center gap-1 rounded border border-border px-2 py-1">
                              <Ticket className="size-3" />
                              Create Ticket
                            </span>
                            <span className="inline-flex items-center gap-1 rounded border border-border px-2 py-1">
                              <ShieldCheck className="size-3" />
                              Assign Severity
                            </span>
                            <span className="inline-flex items-center gap-1 rounded border border-border px-2 py-1">
                              <Camera className="size-3" />
                              {hasScreenshot ? "Screenshot Ready" : "No Screenshot"}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded border border-border px-2 py-1">
                              <FileText className="size-3" />
                              {hasRca ? "RCA Ready" : "No RCA"}
                            </span>
                          </div>
                          <p className="mt-3 text-sm font-semibold">
                            Create Engineering Ticket
                          </p>
                          <p className="mt-1 text-sm text-muted-foreground">
                            Creates a Jira or GitHub bug with severity, screenshot evidence, RCA, and AI fix notes.
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={selectedSeverity}
                            onChange={(event) =>
                              updateBugSeverity(
                                bug,
                                event.target.value
                              )
                            }
                            className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
                            aria-label={`Severity for ${bug.id || bug.title}`}
                          >
                            <option value="Critical">
                              Critical
                            </option>
                            <option value="High">
                              High
                            </option>
                            <option value="Medium">
                              Medium
                            </option>
                            <option value="Low">
                              Low
                            </option>
                          </select>

                          <button
                            onClick={() =>
                              createTicket(
                                "github",
                                bug
                              )
                            }
                            className="inline-flex h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm"
                          >
                            {creatingTicket === githubTicketKey ? (
                              <Loader2 className="size-4 animate-spin" />
                            ) : (
                              <Bug className="size-4" />
                            )}
                            GitHub Issue
                          </button>

                          <button
                            onClick={() =>
                              createTicket(
                                "jira",
                                bug
                              )
                            }
                            className="inline-flex h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm"
                          >
                            {creatingTicket === jiraTicketKey ? (
                              <Loader2 className="size-4 animate-spin" />
                            ) : (
                              <Bug className="size-4" />
                            )}
                            Jira Bug
                          </button>
                        </div>
                      </div>

                      {githubTicket?.ticket_url && (
                        <a
                          href={githubTicket.ticket_url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-3 inline-flex items-center gap-2 text-sm text-emerald-500"
                        >
                          <ExternalLink className="size-4" />
                          GitHub {githubTicket.ticket_key}
                        </a>
                      )}

                      {jiraTicket?.ticket_url && (
                        <a
                          href={jiraTicket.ticket_url}
                          target="_blank"
                          rel="noreferrer"
                          className="ml-0 mt-3 inline-flex items-center gap-2 text-sm text-emerald-500 md:ml-4"
                        >
                          <ExternalLink className="size-4" />
                          Jira {jiraTicket.ticket_key}
                        </a>
                      )}

                      {(githubTicket ||
                        jiraTicket) && (
                        <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
                          {githubTicket?.severity && (
                            <span className="rounded border border-border px-2 py-1">
                              GitHub severity: {githubTicket.severity}
                            </span>
                          )}
                          {jiraTicket?.severity && (
                            <span className="rounded border border-border px-2 py-1">
                              Jira severity: {jiraTicket.severity}
                            </span>
                          )}
                          {jiraTicket?.screenshot_attached && (
                            <span className="rounded border border-emerald-500/30 px-2 py-1 text-emerald-500">
                              Screenshot attached
                            </span>
                          )}
                          {jiraTicket?.rca_attached && (
                            <span className="rounded border border-emerald-500/30 px-2 py-1 text-emerald-500">
                              RCA attached
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {bug.rca && (
                      <div className="mt-4 rounded-lg border border-border/70 p-4">
                        <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                          <div>
                            <p className="text-sm font-semibold">
                              Root Cause Analysis
                            </p>
                            {bug.rca.hypothesis && (
                              <p className="mt-1 text-sm text-muted-foreground">
                                {bug.rca.hypothesis}
                              </p>
                            )}
                          </div>

                          {(bug.confidence || bug.rca.confidence) && (
                            <span className="w-fit rounded border border-sky-500/30 px-2 py-1 text-xs text-sky-500">
                              Confidence: {bug.confidence || bug.rca.confidence}%
                            </span>
                          )}
                        </div>

                        {bug.rca.element_state && (
                          <div className="mt-3 grid gap-2 text-sm md:grid-cols-2 lg:grid-cols-4">
                            <div className="rounded border border-border/60 p-2">
                              Found: {String(bug.rca.element_state.found)}
                            </div>
                            <div className="rounded border border-border/60 p-2">
                              Visible: {String(bug.rca.element_state.visible)}
                            </div>
                            <div className="rounded border border-border/60 p-2">
                              Enabled: {String(bug.rca.element_state.enabled)}
                            </div>
                            <div className="rounded border border-border/60 p-2">
                              Covered: {bug.rca.element_state.covered_by || "No"}
                            </div>
                          </div>
                        )}

                        {bug.rca.debugging_agent && (
                          <div className="mt-4 space-y-3 rounded-lg border border-red-500/20 bg-red-500/5 p-4">
                            <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                              <div>
                                <p className="text-sm font-semibold text-red-500">
                                  AI Diagnosis
                                </p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                  {bug.rca.debugging_agent.ai_diagnosis?.explanation ||
                                    bug.rca.debugging_agent.exact_cause ||
                                    bug.rca.exact_cause}
                                </p>
                              </div>

                              {(bug.rca.debugging_agent.ai_diagnosis?.confidence ||
                                bug.rca.debugging_agent.confidence) && (
                                <span className="w-fit rounded border border-green-500/30 px-2 py-1 font-mono text-xs text-green-500">
                                  {bug.rca.debugging_agent.ai_diagnosis?.confidence ||
                                    bug.rca.debugging_agent.confidence}% confidence
                                </span>
                              )}
                            </div>

                            <div className="grid gap-3 text-sm md:grid-cols-2 xl:grid-cols-3">
                              <div className="rounded border border-border/60 p-3">
                                <p className="font-medium">
                                  Issue
                                </p>
                                <p className="mt-1 text-muted-foreground">
                                  {bug.rca.debugging_agent.ai_diagnosis?.issue ||
                                    bug.rca.debugging_agent.issue ||
                                    "Unknown"}
                                </p>
                              </div>

                              <div className="rounded border border-border/60 p-3">
                                <p className="font-medium">
                                  Selected
                                </p>
                                <p className="mt-1 break-all font-mono text-muted-foreground">
                                  {bug.rca.debugging_agent.ai_diagnosis?.selected ||
                                    bug.rca.debugging_agent.selected ||
                                    "N/A"}
                                </p>
                              </div>

                              <div className="rounded border border-border/60 p-3">
                                <p className="font-medium">
                                  Recommended Selector
                                </p>
                                <p className="mt-1 break-all font-mono text-green-500">
                                  {bug.rca.debugging_agent.ai_diagnosis?.recommended_selector ||
                                    bug.rca.debugging_agent.recommended_selector ||
                                    "N/A"}
                                </p>
                              </div>

                              <div className="rounded border border-border/60 p-3">
                                <p className="font-medium">
                                  Actual Type
                                </p>
                                <p className="mt-1 font-mono text-muted-foreground">
                                  {bug.rca.debugging_agent.ai_diagnosis?.actual_type ||
                                    bug.rca.debugging_agent.actual_type ||
                                    "N/A"}
                                </p>
                              </div>

                              <div className="rounded border border-border/60 p-3">
                                <p className="font-medium">
                                  Expected Type
                                </p>
                                <p className="mt-1 font-mono text-muted-foreground">
                                  {bug.rca.debugging_agent.ai_diagnosis?.expected_type ||
                                    bug.rca.debugging_agent.expected_type ||
                                    "N/A"}
                                </p>
                              </div>

                              <div className="rounded border border-border/60 p-3">
                                <p className="font-medium">
                                  Recommended Type
                                </p>
                                <p className="mt-1 font-mono text-muted-foreground">
                                  {bug.rca.debugging_agent.ai_diagnosis?.recommended_type ||
                                    "N/A"}
                                </p>
                              </div>
                            </div>

                            <div className="grid gap-3 text-sm md:grid-cols-2 xl:grid-cols-4">
                              <div className="rounded border border-border/60 p-3">
                                <p className="font-medium">
                                  DOM
                                </p>
                                <p className="mt-1 text-muted-foreground">
                                  {bug.rca.debugging_agent.dom_inspection?.visible_controls ?? 0} visible controls,
                                  {" "}
                                  {bug.rca.debugging_agent.dom_inspection?.total_controls ?? 0} total
                                </p>
                              </div>

                              <div className="rounded border border-border/60 p-3">
                                <p className="font-medium">
                                  Selector
                                </p>
                                <p className="mt-1 text-muted-foreground">
                                  {bug.rca.debugging_agent.selector_inspection?.match_count ?? 0} matches ·
                                  {" "}
                                  visible {String(bug.rca.debugging_agent.selector_inspection?.visible ?? false)}
                                </p>
                              </div>

                              <div className="rounded border border-border/60 p-3">
                                <p className="font-medium">
                                  Console
                                </p>
                                <p className="mt-1 text-muted-foreground">
                                  {bug.rca.debugging_agent.console_inspection?.errors_found ?? 0} errors
                                </p>
                              </div>

                              <div className="rounded border border-border/60 p-3">
                                <p className="font-medium">
                                  Network
                                </p>
                                <p className="mt-1 text-muted-foreground">
                                  {bug.rca.debugging_agent.network_inspection?.failures_found ?? 0} failures
                                </p>
                              </div>
                            </div>

                            {bug.rca.debugging_agent.selector_candidates &&
                              bug.rca.debugging_agent.selector_candidates.length > 0 && (
                                <div>
                                  <p className="text-sm font-medium">
                                    Selector Candidates
                                  </p>
                                  <div className="mt-2 grid gap-2 md:grid-cols-2">
                                    {bug.rca.debugging_agent.selector_candidates
                                      .slice(0, 4)
                                      .map((candidate, index) => (
                                        <div
                                          key={`${candidate.selector}-${index}`}
                                          className="rounded border border-border/60 p-2 text-sm"
                                        >
                                          <p className="break-all font-mono text-green-500">
                                            {candidate.selector}
                                          </p>
                                          <p className="mt-1 text-muted-foreground">
                                            {candidate.text || candidate.tag || "Element"} ·
                                            {" "}
                                            visible {String(candidate.visible)} · enabled {String(candidate.enabled)}
                                          </p>
                                        </div>
                                      ))}
                                  </div>
                                </div>
                              )}

                            {bug.rca.debugging_agent.dom_inspection?.visible_control_sample &&
                              bug.rca.debugging_agent.dom_inspection.visible_control_sample.length > 0 && (
                                <div>
                                  <p className="text-sm font-medium">
                                    Visible DOM Controls
                                  </p>
                                  <div className="mt-2 grid gap-2 md:grid-cols-2">
                                    {bug.rca.debugging_agent.dom_inspection.visible_control_sample
                                      .slice(0, 4)
                                      .map((control, index) => (
                                        <div
                                          key={`${control.selector}-${index}`}
                                          className="rounded border border-border/60 p-2 text-sm"
                                        >
                                          <p className="break-all font-mono text-sky-500">
                                            {control.selector}
                                          </p>
                                          <p className="mt-1 text-muted-foreground">
                                            {control.text || control.tag || "Control"} · enabled {String(control.enabled)}
                                          </p>
                                        </div>
                                      ))}
                                  </div>
                                </div>
                              )}
                          </div>
                        )}

                        {bug.rca.investigation &&
                          bug.rca.investigation.length > 0 && (
                            <div className="mt-3 space-y-2">
                              {bug.rca.investigation.map(
                                (item, index) => (
                                  <div
                                    key={`${item.check}-${index}`}
                                    className="flex flex-col gap-1 rounded border border-border/60 p-2 text-sm md:flex-row md:items-center md:justify-between"
                                  >
                                    <span className="font-medium">
                                      {item.check}
                                    </span>
                                    <span className="break-all text-muted-foreground">
                                      {Array.isArray(item.result)
                                        ? item.result.join(", ") || "None"
                                        : String(item.result ?? "Unknown")}
                                    </span>
                                  </div>
                                )
                              )}
                            </div>
                          )}
                      </div>
                    )}

                    {bug.suggested_fix && (
                      <p className="mt-2 text-sm text-muted-foreground">
                        Suggested Fix: {bug.suggested_fix}
                      </p>
                    )}

                    {bug.ai_fix_recommendation && (
                      <div className="mt-4 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4">
                        <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                          <div>
                            <p className="text-sm font-semibold text-emerald-500">
                              AI Fix Recommendation
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                              {bug.ai_fix_recommendation.issue}
                            </p>
                          </div>

                          {bug.ai_fix_recommendation.priority && (
                            <span className="w-fit rounded border border-emerald-500/30 px-2 py-1 text-xs text-emerald-500">
                              {bug.ai_fix_recommendation.priority}
                            </span>
                          )}
                        </div>

                        {bug.ai_fix_recommendation.code_fix && (
                          <p className="mt-3 text-sm text-muted-foreground">
                            Code Fix: {bug.ai_fix_recommendation.code_fix}
                          </p>
                        )}

                        {bug.ai_fix_recommendation.playwright_fix && (
                          <div className="mt-3">
                            <p className="mb-2 text-sm font-medium">
                              Playwright Fix
                            </p>
                            <pre className="overflow-auto rounded border border-border/60 p-3 text-xs text-emerald-500">
                              {bug.ai_fix_recommendation.playwright_fix}
                            </pre>
                          </div>
                        )}

                        {bug.ai_fix_recommendation.developer_notes &&
                          bug.ai_fix_recommendation.developer_notes.length > 0 && (
                            <div className="mt-3">
                              <p className="mb-2 text-sm font-medium">
                                Developer Notes
                              </p>
                              <ul className="space-y-1 text-sm text-muted-foreground">
                                {bug.ai_fix_recommendation.developer_notes.map(
                                  (note, index) => (
                                    <li key={`${note}-${index}`}>
                                      {note}
                                    </li>
                                  )
                                )}
                              </ul>
                            </div>
                          )}

                        {bug.ai_fix_recommendation.validation_steps &&
                          bug.ai_fix_recommendation.validation_steps.length > 0 && (
                            <div className="mt-3">
                              <p className="mb-2 text-sm font-medium">
                                Validation Steps
                              </p>
                              <ul className="space-y-1 text-sm text-muted-foreground">
                                {bug.ai_fix_recommendation.validation_steps.map(
                                  (step, index) => (
                                    <li key={`${step}-${index}`}>
                                      {step}
                                    </li>
                                  )
                                )}
                              </ul>
                            </div>
                          )}
                      </div>
                    )}

                    {(bug.screenshot_before || bug.screenshot_after) && (
                      <div className="mt-4 grid gap-4 md:grid-cols-2">
                        {bug.screenshot_before && (
                          <div>
                            <p className="mb-2 text-sm font-medium">
                              Before Failure
                            </p>
                            <img
                              src={`http://127.0.0.1:8000/${bug.screenshot_before}`}
                              alt={`${bug.id} before failure screenshot`}
                              className="w-full rounded-lg border border-border"
                            />
                          </div>
                        )}

                        {bug.screenshot_after && (
                          <div>
                            <p className="mb-2 text-sm font-medium">
                              After Failure
                            </p>
                            <img
                              src={`http://127.0.0.1:8000/${bug.screenshot_after}`}
                              alt={`${bug.id} after failure screenshot`}
                              className="w-full rounded-lg border border-border"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {bug.screenshot && (
                      <img
                        src={`http://127.0.0.1:8000/${bug.screenshot}`}
                        alt={`${bug.id} screenshot`}
                        className="mt-4 w-full rounded-lg border border-border"
                      />
                    )}
                  </div>
                  );
                }
              )}
            </div>
          </div>
        )}

        <div className="glass rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-4">
            AI Test Execution Results
          </h3>

          <div className="space-y-3">
            {result.results.map(
              (testResult: AITestResult) => (
                <div
                  key={testResult.id}
                  className="rounded-lg border border-border p-4"
                >
                  <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">
                        {testResult.id} · {testResult.module}
                      </p>
                      <h4 className="font-semibold">
                        {testResult.title}
                      </h4>
                    </div>

                    <span className="w-fit rounded border border-border px-2 py-1 text-xs">
                      {testResult.status}
                    </span>
                  </div>

                  {testResult.reason && (
                    <p className="mt-3 text-sm text-muted-foreground">
                      {testResult.reason}
                    </p>
                  )}

                  {testResult.matched_elements &&
                    testResult.matched_elements.length > 0 && (
                      <p className="mt-2 text-sm text-muted-foreground">
                        Found: {testResult.matched_elements.join(", ")}
                      </p>
                    )}

                  {testResult.steps &&
                    testResult.steps.length > 0 && (
                      <div className="mt-3 space-y-2">
                        {testResult.steps.map(
                          (step: AITestStep, index: number) => (
                            <div
                              key={`${step.step}-${index}`}
                              className="rounded border border-border/60 p-2 text-sm"
                            >
                              <span className="font-medium">
                                {step.status}
                              </span>
                              {" · "}
                              {step.step}
                              {step.selector && (
                                <span className="text-muted-foreground">
                                  {" "}
                                  ({step.selector})
                                </span>
                              )}
                              {step.self_healed && (
                                <span className="ml-2 rounded border border-emerald-500/30 px-2 py-0.5 text-xs text-emerald-500">
                                  Self-healed
                                </span>
                              )}
                              {step.reason && (
                                <p className="text-muted-foreground">
                                  {step.reason}
                                </p>
                              )}
                              {step.healing && (
                                <p className="mt-1 break-all text-muted-foreground">
                                  Failed {step.healing.failed_selector || "selector"}
                                  {" -> "}
                                  AI found {step.healing.selector} ({step.healing.confidence}%)
                                </p>
                              )}
                            </div>
                          )
                        )}
                      </div>
                    )}
                </div>
              )
            )}
          </div>
        </div>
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
      result.regression_testing ||
      result.security_testing ||
      result.database_testing ||
      result.graphql_testing ||
      result.websocket_testing ||
      result.contract_testing ||
      result.chaos_engineering ||
      result.production_monitoring ||
      result.synthetic_monitoring ||
      result.real_user_monitoring) && (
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
              {result.api_testing.executed_count ?? 0}
            </p>
            <p className="text-sm text-muted-foreground">
              discovered endpoints executed
            </p>
            <p className="mt-3 text-sm">
              Status: {result.api_testing.status ?? "ERROR"}
              {" | "}
              Discovered: {result.api_testing.discovered_count ?? 0}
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
              Visual AI Testing
            </h3>
            <p className="mt-3 text-3xl font-bold text-orange-500">
              {result.ui_testing.risk_score ?? 0}
            </p>
            <p className="text-sm text-muted-foreground">
              visual risk score
            </p>
            <p className="mt-3 text-sm">
              Status: {result.ui_testing.status ?? "ERROR"}
              {" | "}
              Major: {result.ui_testing.major_bugs ?? 0}
              {" | "}
              Issues: {result.ui_testing.total_issues ?? 0}
            </p>
            {result.ui_testing.visual_ai_summary?.headline && (
              <p className="mt-2 text-sm text-muted-foreground">
                {result.ui_testing.visual_ai_summary.headline}
              </p>
            )}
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

        {result.security_testing && (
          <div className="glass rounded-xl p-6">
            <h3 className="text-lg font-semibold">
              Security Testing
            </h3>
            <p className="mt-3 text-3xl font-bold text-rose-500">
              {result.security_testing.summary?.total ?? 0}
            </p>
            <p className="text-sm text-muted-foreground">
              security findings
            </p>
            <p className="mt-3 text-sm">
              Status: {result.security_testing.status ?? "ERROR"}
              {" | "}
              High: {result.security_testing.summary?.high ?? 0}
              {" | "}
              Medium: {result.security_testing.summary?.medium ?? 0}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              OWASP ZAP: {result.security_testing.zap_available ? "Connected" : "Fallback checks"}
            </p>
          </div>
        )}

        {result.database_testing && (
          <div className="glass rounded-xl p-6">
            <h3 className="text-lg font-semibold">
              Database Testing
            </h3>
            <p className="mt-3 text-3xl font-bold text-slate-500">
              {result.database_testing.database_score ?? 0}
            </p>
            <p className="text-sm text-muted-foreground">
              database score
            </p>
            <p className="mt-3 text-sm">
              Status: {result.database_testing.status ?? "ERROR"}
              {" | "}
              Checked: {result.database_testing.summary?.endpoints_checked ?? 0}
              {" | "}
              Findings: {result.database_testing.summary?.findings ?? 0}
            </p>
          </div>
        )}

        {result.graphql_testing && (
          <div className="glass rounded-xl p-6">
            <h3 className="text-lg font-semibold">
              GraphQL Testing
            </h3>
            <p className="mt-3 text-3xl font-bold text-violet-500">
              {result.graphql_testing.reachable_endpoints ?? 0}
            </p>
            <p className="text-sm text-muted-foreground">
              reachable endpoints
            </p>
            <p className="mt-3 text-sm">
              Status: {result.graphql_testing.status ?? "ERROR"}
              {" | "}
              Checked: {result.graphql_testing.endpoints_checked ?? 0}
              {" | "}
              Warnings: {result.graphql_testing.warnings ?? 0}
            </p>
          </div>
        )}

        {result.websocket_testing && (
          <div className="glass rounded-xl p-6">
            <h3 className="text-lg font-semibold">
              WebSocket Testing
            </h3>
            <p className="mt-3 text-3xl font-bold text-sky-500">
              {result.websocket_testing.connections_detected ?? 0}
            </p>
            <p className="text-sm text-muted-foreground">
              connections detected
            </p>
            <p className="mt-3 text-sm">
              Status: {result.websocket_testing.status ?? "ERROR"}
              {" | "}
              Errors: {result.websocket_testing.errors ?? 0}
            </p>
          </div>
        )}

        {result.contract_testing && (
          <div className="glass rounded-xl p-6">
            <h3 className="text-lg font-semibold">
              Contract Testing
            </h3>
            <p className="mt-3 text-3xl font-bold text-amber-500">
              {result.contract_testing.contracts_checked ?? 0}
            </p>
            <p className="text-sm text-muted-foreground">
              contracts checked
            </p>
            <p className="mt-3 text-sm">
              Status: {result.contract_testing.status ?? "ERROR"}
              {" | "}
              Failed: {result.contract_testing.failed ?? 0}
            </p>
          </div>
        )}

        {result.chaos_engineering && (
          <div className="glass rounded-xl p-6">
            <h3 className="text-lg font-semibold">
              Chaos Engineering
            </h3>
            <p className="mt-3 text-3xl font-bold text-red-500">
              {result.chaos_engineering.experiments_run ?? 0}
            </p>
            <p className="text-sm text-muted-foreground">
              experiments run
            </p>
            <p className="mt-3 text-sm">
              Status: {result.chaos_engineering.status ?? "ERROR"}
              {" | "}
              Fault errors: {result.chaos_engineering.fault_error_rate ?? 0}%
            </p>
          </div>
        )}

        {result.production_monitoring && (
          <div className="glass rounded-xl p-6">
            <h3 className="text-lg font-semibold">
              Production Monitoring
            </h3>
            <p className="mt-3 text-3xl font-bold text-green-500">
              {result.production_monitoring.response_time_ms ?? 0}ms
            </p>
            <p className="text-sm text-muted-foreground">
              response time
            </p>
            <p className="mt-3 text-sm">
              Status: {result.production_monitoring.status ?? "ERROR"}
              {" | "}
              Uptime: {result.production_monitoring.uptime_probe ?? "unknown"}
            </p>
          </div>
        )}

        {result.synthetic_monitoring && (
          <Link href={`/project/${projectId}/synthetic-monitoring`} className="glass rounded-xl p-6 text-left hover:border-cyan-500 transition block" >
  <h3 className="text-lg font-semibold">
              Synthetic Monitoring
            </h3>
            <p className="mt-3 text-3xl font-bold text-cyan-500">
              {result.synthetic_monitoring.steps_passed ?? 0}
              /
              {result.synthetic_monitoring.total_steps ?? 0}
            </p>
            <p className="text-sm text-muted-foreground">
              journey steps passed
            </p>
            <p className="mt-3 text-sm">
              Status: {result.synthetic_monitoring.status ?? "ERROR"}
              {" | "}
              Duration: {result.synthetic_monitoring.duration_ms ?? 0}ms
            </p>
            <p className="mt-3 text-sm text-cyan-500 font-medium">
              View Dashboard →
            </p>
          </Link>
        )}

        {result.real_user_monitoring && (
          <Link href="/monitoring/real-user-monitoring" className="glass rounded-xl p-6 hover:border-lime-500 transition block">
            <h3 className="text-lg font-semibold">
              Real User Monitoring
            </h3>
            <p className="mt-3 text-3xl font-bold text-lime-500">
              {result.real_user_monitoring.rum_agent_detected ? "On" : "Off"}
            </p>
            <p className="text-sm text-muted-foreground">
              RUM agent detected
            </p>
            <p className="mt-3 text-sm text-lime-500 font-medium">
              View Dashboard →
            </p>
          </Link>
        )}

      </div>
    )}

    {result.security_testing && (
      <div className="glass rounded-xl p-6">
        <div className="mb-5 flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
          <div>
            <h3 className="text-xl font-semibold">
              Security Testing
            </h3>
            <p className="text-sm text-muted-foreground">
              OWASP ZAP with checks for XSS, SQL injection, security headers, and cookie issues
            </p>
          </div>

          <span className="w-fit rounded border border-rose-500/30 px-3 py-2 text-sm text-rose-500">
            {result.security_testing.zap_available ? "ZAP Connected" : "Fallback Mode"}
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {([
            ["XSS", result.security_testing.coverage?.xss],
            ["SQL Injection", result.security_testing.coverage?.sql_injection],
            ["Security Headers", result.security_testing.coverage?.security_headers],
            ["Cookie Issues", result.security_testing.coverage?.cookie_issues],
          ] as [string, SecurityCoverage | undefined][]).map(([label, coverage]) => (
            <div
              key={label}
              className="rounded-lg border border-border p-4"
            >
              <p className="text-sm text-muted-foreground">
                {label}
              </p>
              <p
                className={`mt-2 text-2xl font-bold ${
                  coverage?.status === "FAIL"
                    ? "text-rose-500"
                    : "text-emerald-500"
                }`}
              >
                {coverage?.status || "PASS"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {coverage?.findings || 0} findings
                {coverage?.highest_severity
                  ? ` · ${coverage.highest_severity}`
                  : ""}
              </p>
            </div>
          ))}
        </div>

        {result.security_testing.zap?.message && (
          <p className="mt-4 rounded border border-border p-3 text-sm text-muted-foreground">
            {result.security_testing.zap.message}
          </p>
        )}

        {result.security_testing.findings?.length > 0 && (
          <div className="mt-5 space-y-3">
            {result.security_testing.findings.map(
              (finding: SecurityFinding, index: number) => (
                <div
                  key={`${finding.category}-${finding.title}-${index}`}
                  className="rounded-lg border border-border p-4"
                >
                  <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-rose-500">
                        {finding.category || "Security"}
                      </p>
                      <h4 className="font-semibold">
                        {finding.title}
                      </h4>
                    </div>

                    <div className="flex flex-wrap gap-2 text-xs">
                      <span className="rounded border border-rose-500/30 px-2 py-1 text-rose-500">
                        {finding.severity}
                      </span>
                      {finding.source && (
                        <span className="rounded border border-border px-2 py-1">
                          {finding.source}
                        </span>
                      )}
                      {finding.cwe && finding.cwe !== "0" && (
                        <span className="rounded border border-border px-2 py-1">
                          CWE-{finding.cwe}
                        </span>
                      )}
                    </div>
                  </div>

                  {finding.url && (
                    <p className="mt-3 break-all font-mono text-xs text-muted-foreground">
                      {finding.url}
                    </p>
                  )}

                  {finding.evidence && (
                    <p className="mt-3 text-sm text-muted-foreground">
                      Evidence: {finding.evidence}
                    </p>
                  )}

                  {finding.recommendation && (
                    <p className="mt-2 text-sm text-muted-foreground">
                      Recommendation: {finding.recommendation}
                    </p>
                  )}
                </div>
              )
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

    {(result.api_testing?.api_discovery?.endpoints?.length > 0 ||
      result.api_testing?.executions?.length > 0 ||
      result.api_testing?.issues?.length > 0) && (
      <div className="glass rounded-xl p-6">
        <div className="mb-4 flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
          <div>
            <h3 className="text-xl font-semibold">
              API Discovery & Execution
            </h3>
            <p className="text-sm text-muted-foreground">
              {result.api_testing.discovered_count ?? 0} discovered,
              {" "}
              {result.api_testing.executed_count ?? 0} executed
            </p>
          </div>

          <span className="w-fit rounded border border-indigo-500/30 px-3 py-2 text-sm text-indigo-500">
            {(result.api_testing.api_discovery?.methods || []).join(", ") || "No methods"}
          </span>
        </div>

        {result.api_testing.issues?.length > 0 && (
          <div className="mb-5">
            <p className="mb-2 text-sm font-medium">
              API Issues
            </p>
            <div className="space-y-2">
              {result.api_testing.issues.map(
                (issue: ApiIssue, index: number) => (
                  <div
                    key={`${issue.endpoint}-${index}`}
                    className="rounded border border-red-500/30 p-3 text-sm"
                  >
                    <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                      <div>
                        <p className="break-all font-medium">
                          {issue.endpoint}
                        </p>
                        <p className="mt-1 text-muted-foreground">
                          {issue.issue}
                          {" | "}
                          HTTP {issue.status_code ?? "N/A"}
                          {" | "}
                          {issue.response_time_ms ?? 0}ms
                        </p>
                      </div>
                      <span className="w-fit rounded border border-red-500/30 px-2 py-1 text-xs text-red-500">
                        {issue.severity}
                      </span>
                    </div>
                    {issue.recommendation && (
                      <p className="mt-2 text-muted-foreground">
                        Recommendation: {issue.recommendation}
                      </p>
                    )}
                  </div>
                )
              )}
            </div>
          </div>
        )}

        {result.api_testing.api_discovery?.endpoints?.length > 0 && (
          <div className="mb-5">
            <p className="mb-2 text-sm font-medium">
              Discovered Endpoints
            </p>
            <div className="grid gap-2 md:grid-cols-2">
              {result.api_testing.api_discovery.endpoints
                .slice(0, 12)
                .map((endpoint: ApiEndpoint, index: number) => (
                  <div
                    key={`${endpoint.method}-${endpoint.url}-${index}`}
                    className="rounded border border-border/60 p-3 text-sm"
                  >
                    <p className="break-all font-medium">
                      {endpoint.method} {endpoint.url}
                    </p>
                    <p className="mt-1 text-muted-foreground">
                      {endpoint.resource_type}
                      {" | "}
                      Body: {endpoint.has_body ? "Yes" : "No"}
                    </p>
                  </div>
                ))}
            </div>
          </div>
        )}

        {result.api_testing.executions?.length > 0 && (
          <div>
            <p className="mb-2 text-sm font-medium">
              Executed API Tests
            </p>
            <div className="space-y-2">
              {result.api_testing.executions
                .slice(0, 20)
                .map((execution: ApiCheck, index: number) => (
                  <div
                    key={`${execution.method}-${execution.url}-${index}`}
                    className="rounded border border-border/60 p-3 text-sm"
                  >
                    <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
                      <div>
                        <p className="break-all font-medium">
                          {execution.method} {execution.url}
                        </p>
                        <p className="mt-1 text-muted-foreground">
                          HTTP {execution.status_code ?? "N/A"}
                          {" | "}
                          {execution.response_time_ms ?? 0}ms
                          {" | "}
                          {execution.content_type ?? "unknown"}
                          {" | "}
                          {execution.details}
                        </p>
                      </div>
                      <span className="w-fit rounded border border-border px-2 py-1 text-xs">
                        {execution.status}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    )}

    {result.api_testing?.checks?.length > 0 && (
      <div className="glass rounded-xl p-6">
        <h3 className="text-xl font-semibold mb-4">
          Passive Network Checks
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
          {result.ui_testing.visual_bugs.map(
            (bug: VisualAIBug) => (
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
            )
          )}
        </div>
      </div>
    )}

    {result.ui_testing?.issues?.length > 0 && (
      <div className="glass rounded-xl p-6">
        <h3 className="text-xl font-semibold mb-4">
          Raw UI Audit Issues
        </h3>

        <div className="grid md:grid-cols-2 gap-3">
          {result.ui_testing.issues.map(
            (issue: UIAuditIssue, index: number) => (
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
      result.test_cases.map((tc: GeneratedTestCase, index: number) => (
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
    </DashboardLayout>
  );
}