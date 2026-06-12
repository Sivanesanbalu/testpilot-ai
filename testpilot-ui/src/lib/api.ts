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
    console.error(
      "API Error:",
      error?.response?.data ||
        error.message
    );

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
        params: { url },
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
    token: string
  ) =>
    api.post(
      "/integration/github",
      null,
      {
        params: {
          user_id: userId,
          token,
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
    domain: string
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
    settings: any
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
    api.get(
      "/execute-login"
    ),

  generateTests: () =>
    api.get("/test-ai"),
};
