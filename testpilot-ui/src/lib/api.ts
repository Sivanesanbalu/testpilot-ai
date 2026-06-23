import axios from "axios";

export const api = axios.create({
  baseURL: "http://127.0.0.1:8000",
  timeout: 300000, // 5 minutes

  headers: {
    "Content-Type": "application/json",
  },
});

/* Global Response Handler */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ECONNABORTED' || error.request) {
      // Network error - no response available
      console.error("Network Error:", error.message);
    } else if (error.response) {
      // HTTP error with response
      console.error("API Error:", error.response.data || error.message);
    } else {
      // Other error
      console.error("Unknown Error:", error.message);
    }
    return Promise.reject(error);
  }
);

export const dashboardApi = {
  /* Health */

  health: () =>
    api.get("/health"),

  /* Scanner */

  scan: (url: string) =>
    api.get("/scan", {
      params: { url },
    }),

  explore: (url: string) =>
    api.get("/explore", {
      params: { url },
    }),

  aiAnalysis: (url: string) =>
    api.get("/ai-analysis", {
      params: { url },
    }),

  websiteUnderstanding: (
    url: string,
    options?: {
      includeGeneratedCode?: boolean;
      persist?: boolean;
      maxPages?: number;
    }
  ) =>
    api.get(
      "/website-understanding",
      {
        params: {
          url,
          include_generated_code:
            options?.includeGeneratedCode ??
            false,
          persist:
            options?.persist ??
            false,
          max_pages:
            options?.maxPages ??
            8,
        },
      }
    ),

  detailedTestCases: (
    url: string
  ) =>
    api.get(
      "/detailed-test-cases",
      {
        params: { url },
      }
    ),

  aiTestExecution: (
    url: string
  ) =>
    api.get(
      "/ai-test-execution",
      {
        params: {
          url,
          max_tests: 8,
        },
      }
    ),

  autonomousQA: (
    url: string,
    userId: string
  ) =>
    api.get("/autonomous-qa", {
      params: {
        url,
        user_id: userId,
      },
    }),

  /* Projects */

  createProject: (
    name: string,
    website: string
  ) =>
    api.post(
      "/project",
      null,
      {
        params: {
          name,
          website,
        },
      }
    ),

  getProjects: () =>
    api.get("/projects"),

  getProject: (
    projectId: string
  ) =>
    api.get(
      `/project/${projectId}`
    ),

  deleteProject: (
    projectId: string
  ) =>
    api.delete(
      `/project/${projectId}`
    ),

  /* Reports */

  performance: (
    url: string
  ) =>
    api.get(
      "/performance-report",
      {
        params: { url },
      }
    ),

  accessibility: (
    url: string
  ) =>
    api.get(
      "/accessibility-report",
      {
        params: { url },
      }
    ),

  functionalTest: (
    url: string
  ) =>
    api.get(
      "/functional-test",
      {
        params: { url },
      }
    ),

  apiTest: (
    url: string
  ) =>
    api.get(
      "/api-test",
      {
        params: {
          url,
          max_endpoints: 20,
        },
      }
    ),

  crossBrowserTest: (
    url: string
  ) =>
    api.get(
      "/cross-browser-test",
      {
        params: { url },
      }
    ),

  mobileTest: (
    url: string
  ) =>
    api.get(
      "/mobile-test",
      {
        params: { url },
      }
    ),

  automationTest: (
    url: string
  ) =>
    api.get(
      "/automation-test",
      {
        params: { url },
      }
    ),

  uiTest: (
    url: string
  ) =>
    api.get(
      "/ui-test",
      {
        params: { url },
      }
    ),

  regressionTest: (
    url: string,
    updateBaseline = false
  ) =>
    api.get(
      "/regression-test",
      {
        params: {
          url,
          update_baseline:
            updateBaseline,
        },
      }
    ),

  securityTest: (
    url: string,
    activeScan = true
  ) =>
    api.get(
      "/security-test",
      {
        params: {
          url,
          active_scan:
            activeScan,
        },
      }
    ),

  databaseTest: (
    url: string
  ) =>
    api.get(
      "/database-test",
      {
        params: {
          url,
          max_endpoints: 20,
        },
      }
    ),

  graphqlTest: (
    url: string
  ) =>
    api.get(
      "/graphql-test",
      {
        params: { url },
      }
    ),

  websocketTest: (
    url: string
  ) =>
    api.get(
      "/websocket-test",
      {
        params: { url },
      }
    ),

  contractTest: (
    url: string
  ) =>
    api.get(
      "/contract-test",
      {
        params: {
          url,
          max_endpoints: 12,
        },
      }
    ),

  chaosTest: (
    url: string
  ) =>
    api.get(
      "/chaos-test",
      {
        params: {
          url,
          samples: 5,
        },
      }
    ),

  productionMonitoring: (
    url: string
  ) =>
    api.get(
      "/production-monitoring",
      {
        params: { url },
      }
    ),

  syntheticMonitoring: (
    url: string
  ) =>
    api.get(
      "/synthetic-monitoring",
      {
        params: { url },
      }
    ),

  rumTest: (
    url: string
  ) =>
    api.get(
      "/rum-test",
      {
        params: { url },
      }
    ),

  bugReport: (
    url: string
  ) =>
    api.get("/bug-report", {
      params: { url },
    }),

  qaReport: (
    url: string
  ) =>
    api.get("/qa-report", {
      params: { url },
    }),

  screenshot: (
    url: string
  ) =>
    api.get(
      "/screenshot-report",
      {
        params: { url },
      }
    ),

  lighthouseAudit: (
    url: string
  ) =>
    api.get(
      "/performance-report",
      {
        params: { url },
      }
    ),

  wcagScore: (
    url: string
  ) =>
    api.get(
      "/accessibility-report",
      {
        params: { url },
      }
    ),

  brokenLinkScan: (
    url: string,
    maxLinks = 50
  ) =>
    api.get(
      "/broken-link-scan",
      {
        params: {
          url,
          max_links:
            maxLinks,
        },
      }
    ),

  exportPdfReport: (
    url: string
  ) =>
    api.get(
      "/export-pdf-report",
      {
        params: { url },
        responseType: "blob",
      }
    ),

  exportExcelReport: (
    url: string
  ) =>
    api.get(
      "/export-excel-report",
      {
        params: { url },
        responseType: "blob",
      }
    ),

  captureScreenshotHistory: (
    url: string,
    projectId?: string,
    label?: string
  ) =>
    api.post(
      "/screenshot-history/capture",
      null,
      {
        params: {
          url,
          project_id:
            projectId,
          label,
        },
      }
    ),

  screenshotHistory: (
    projectId?: string,
    url?: string,
    limit = 20
  ) =>
    api.get(
      "/screenshot-history",
      {
        params: {
          project_id:
            projectId,
          url,
          limit,
        },
      }
    ),

  loadTest: (
    url: string,
    virtualUsers = 5,
    requestsPerUser = 5
  ) =>
    api.get(
      "/load-test",
      {
        params: {
          url,
          virtual_users:
            virtualUsers,
          requests_per_user:
            requestsPerUser,
        },
      }
    ),

  stressTest: (
    url: string,
    startUsers = 5,
    stepUsers = 5,
    steps = 4
  ) =>
    api.get(
      "/stress-test",
      {
        params: {
          url,
          start_users:
            startUsers,
          step_users:
            stepUsers,
          steps,
        },
      }
    ),

  saveTestSchedule: (
    projectId: string,
    url: string,
    frequency = "daily",
    testTypes = [
      "lighthouse",
      "accessibility",
      "broken_links",
    ],
    timeOfDay = "09:00",
    timezone = "UTC",
    enabled = true
  ) =>
    api.post(
      "/test-schedule",
      {
        project_id:
          projectId,
        url,
        frequency,
        test_types:
          testTypes,
        time_of_day:
          timeOfDay,
        timezone,
        enabled,
      }
    ),

  getTestSchedules: (
    projectId?: string
  ) =>
    api.get(
      "/test-schedules",
      {
        params: {
          project_id:
            projectId,
        },
      }
    ),

  video: (
    url: string
  ) =>
    api.get("/video-report", {
      params: { url },
    }),

  interactionExplore: (
    url: string
  ) =>
    api.get(
      "/interaction-explore",
      {
        params: { url },
      }
    ),

  deepExplore: (
    url: string
  ) =>
    api.get("/deep-explore", {
      params: { url },
    }),

  reportHistory: () =>
    api.get(
      "/report-history"
    ),

  qualityAnalytics: (
    projectId?: string
  ) =>
    api.get(
      "/quality-analytics",
      {
        params: {
          project_id:
            projectId,
        },
      }
    ),

  getAssignments: (
    projectId?: string,
    status?: string
  ) =>
    api.get(
      "/assignments",
      {
        params: {
          project_id:
            projectId,
          status,
        },
      }
    ),

  createAssignment: (
    assignment: Record<string, unknown>
  ) =>
    api.post(
      "/assignments",
      assignment
    ),

  updateAssignment: (
    assignmentId: string,
    assignment: Record<string, unknown>
  ) =>
    api.patch(
      `/assignments/${assignmentId}`,
      assignment
    ),

  getReport: (
    reportId: string
  ) =>
    api.get(
      `/report/${reportId}`
    ),

  deleteReport: (
    reportId: string
  ) =>
    api.delete(
      `/report/${reportId}`
    ),

  resetReports: () =>
    api.delete(
      "/reports/reset"
    ),

  /* Billing */

  getPlan: (
    userId: string
  ) =>
    api.get(
      "/billing/plan",
      {
        params: {
          user_id: userId,
        },
      }
    ),

  upgradePlan: (
    userId: string
  ) =>
    api.post(
      "/billing/upgrade",
      null,
      {
        params: {
          user_id: userId,
        },
      }
    ),

  /* GitHub */

  connectGithub: (
    userId: string,
    token: string,
    repository?: string
  ) =>
    api.post(
      "/integration/github",
      null,
      {
        params: {
          user_id: userId,
          token,
          repository,
        },
      }
    ),

  /* Slack */

  connectSlack: (
    userId: string,
    webhook: string
  ) =>
    api.post(
      "/integration/slack",
      null,
      {
        params: {
          user_id: userId,
          webhook,
        },
      }
    ),

  /* Jira */

  connectJira: (
    userId: string,
    email: string,
    apiToken: string,
    domain: string,
    projectKey?: string
  ) =>
    api.post(
      "/integration/jira",
      null,
      {
        params: {
          user_id: userId,
          email,
          api_token:
            apiToken,
          domain,
          project_key:
            projectKey,
        },
      }
    ),

  /* Integration */

  integrationStatus: (
    userId: string
  ) =>
    api.get(
      "/integration/status",
      {
        params: {
          user_id: userId,
        },
      }
    ),

  createBugTicket: (
    userId: string,
    provider: string,
    bug: Record<string, unknown>,
    baseUrl = "http://127.0.0.1:8000"
  ) =>
    api.post(
      "/integration/bug-ticket",
      {
        user_id: userId,
        provider,
        bug,
        base_url:
          baseUrl,
      }
    ),

  configureCICD: (
    userId: string,
    targetUrl: string,
    provider: string,
    failOnBugs = true,
    maxTests = 8
  ) =>
    api.post(
      "/cicd/config",
      {
        user_id: userId,
        target_url: targetUrl,
        provider,
        fail_on_bugs:
          failOnBugs,
        max_tests:
          maxTests,
      }
    ),

  githubActionsTemplate: (
    apiBaseUrl: string,
    targetUrl: string,
    userId: string
  ) =>
    api.get(
      "/cicd/github-actions",
      {
        params: {
          api_base_url:
            apiBaseUrl,
          target_url:
            targetUrl,
          user_id:
            userId,
        },
      }
    ),

  jenkinsfileTemplate: (
    apiBaseUrl: string,
    targetUrl: string,
    userId: string
  ) =>
    api.get(
      "/cicd/jenkinsfile",
      {
        params: {
          api_base_url:
            apiBaseUrl,
          target_url:
            targetUrl,
          user_id:
            userId,
        },
      }
    ),

  /* Settings */

  getSettings: (
    userId: string
  ) =>
    api.get(
      "/settings",
      {
        params: {
          user_id: userId,
        },
      }
    ),

  saveSettings: (
    userId: string,
    settings: Record<string, unknown>
  ) =>
    api.post(
      "/settings",
      settings,
      {
        params: {
          user_id: userId,
        },
      }
    ),

  /* Test Execution */

  runSuite: () =>
    api.get("/run-suite"),

  executeLogin: () =>
    api.get("/execute-login"),

  generateTests: () =>
    api.get("/test-ai"),
};
