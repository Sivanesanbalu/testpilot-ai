export type SettingCategoryId =
  | "profile"
  | "ai-assistant"
  | "website-testing"
  | "performance"
  | "security"
  | "accessibility"
  | "cicd"
  | "notifications"
  | "reports"
  | "appearance"
  | "organization";

export interface SettingCategoryInfo {
  id: SettingCategoryId;
  label: string;
  description: string;
  icon: string;
}

export interface SettingsState {
  // Profile
  name: string;
  email: string;
  avatar: string;
  role: string;
  organization: string;
  timezone: string;
  language: string;

  // AI Assistant
  aiModel: string;
  autoBugAnalysis: boolean;
  autoTestCaseGeneration: boolean;
  autoReleaseRecommendations: boolean;
  rootCauseAnalysisMode: string;
  aiResponseStyle: string;
  contextMemory: boolean;

  // Website Testing
  defaultBrowser: string;
  crawlDepth: number;
  maxPages: number;
  authUrls: string;
  loginCredentials: string;
  screenshotCapture: boolean;
  scanTimeout: number;
  ignoreUrls: string;

  // Performance Testing
  concurrentUsers: number;
  rampUpTime: number;
  testDuration: number;
  cpuThreshold: number;
  memoryThreshold: number;
  networkSimulation: string;

  // Security
  owaspScanLevel: string;
  sqlInjectionTesting: boolean;
  xssTesting: boolean;
  headerValidation: boolean;
  sslVerification: boolean;
  cookieSecurityValidation: boolean;

  // Accessibility
  wcagVersion: string;
  complianceLevel: string;
  keyboardNavTesting: boolean;
  colorContrastValidation: boolean;
  screenReaderChecks: boolean;

  // CI/CD
  githubIntegration: boolean;
  gitlabIntegration: boolean;
  jenkinsIntegration: boolean;
  azureDevOpsIntegration: boolean;
  autoTriggerTests: boolean;
  prValidation: boolean;

  // Notifications
  emailAlerts: boolean;
  slackAlerts: boolean;
  teamsAlerts: boolean;
  criticalIssueNotifications: boolean;
  weeklyReports: boolean;
  releaseNotifications: boolean;

  // Reports
  pdfExport: boolean;
  excelExport: boolean;
  csvExport: boolean;
  includeScreenshots: boolean;
  includeLogs: boolean;
  executiveSummary: boolean;
  aiInsights: boolean;

  // Appearance
  theme: "dark" | "light";
  accentColor: string;
  compactMode: boolean;
  sidebarAutoCollapse: boolean;

  // Organization
  teamManagement: boolean;
  rolesPermissions: boolean;
  inviteMembers: boolean;
  accessControl: boolean;
  auditLogs: boolean;
}

export const DEFAULT_SETTINGS: SettingsState = {
  // Profile
  name: "Sivanesan B",
  email: "apsiva69@gmail.com",
  avatar: "",
  role: "QA Engineering Lead",
  organization: "TestPilot AI",
  timezone: "Asia/Kolkata (UTC +5:30)",
  language: "English (US)",

  // AI Assistant
  aiModel: "GPT-4 Turbo",
  autoBugAnalysis: true,
  autoTestCaseGeneration: true,
  autoReleaseRecommendations: false,
  rootCauseAnalysisMode: "deep",
  aiResponseStyle: "technical",
  contextMemory: true,

  // Website Testing
  defaultBrowser: "Chrome (Headless)",
  crawlDepth: 3,
  maxPages: 50,
  authUrls: "",
  loginCredentials: "",
  screenshotCapture: true,
  scanTimeout: 60,
  ignoreUrls: "",

  // Performance Testing
  concurrentUsers: 100,
  rampUpTime: 30,
  testDuration: 300,
  cpuThreshold: 80,
  memoryThreshold: 85,
  networkSimulation: "4G (Medium Latency)",

  // Security
  owaspScanLevel: "Standard",
  sqlInjectionTesting: true,
  xssTesting: true,
  headerValidation: true,
  sslVerification: true,
  cookieSecurityValidation: true,

  // Accessibility
  wcagVersion: "WCAG 2.2",
  complianceLevel: "AA",
  keyboardNavTesting: true,
  colorContrastValidation: true,
  screenReaderChecks: false,

  // CI/CD
  githubIntegration: true,
  gitlabIntegration: false,
  jenkinsIntegration: false,
  azureDevOpsIntegration: true,
  autoTriggerTests: true,
  prValidation: true,

  // Notifications
  emailAlerts: true,
  slackAlerts: false,
  teamsAlerts: true,
  criticalIssueNotifications: true,
  weeklyReports: false,
  releaseNotifications: true,

  // Reports
  pdfExport: true,
  excelExport: true,
  csvExport: false,
  includeScreenshots: true,
  includeLogs: true,
  executiveSummary: true,
  aiInsights: true,

  // Appearance
  theme: "dark",
  accentColor: "purple",
  compactMode: false,
  sidebarAutoCollapse: false,

  // Organization
  teamManagement: true,
  rolesPermissions: true,
  inviteMembers: false,
  accessControl: true,
  auditLogs: true,
};
