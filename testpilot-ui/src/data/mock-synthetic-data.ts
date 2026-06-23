import type {
  SyntheticJourney,
  SyntheticHealthScore,
  GeoRegion,
  WaterfallData,
  RunDetails,
  AlertRule,
  AlertHistoryItem,
  ScheduledTest,
  ExecutionHistoryEntry,
  AIFailureInsight,
  TrendDataPoint,
  BrowserComparison,
  SyntheticScorecard,
  RootCauseEntry,
  SyntheticAlert,
  JourneyBuilderStep,
} from "@/types/synthetic-monitoring";

// ─── Synthetic Health Score ───────────────────────────
export const MOCK_HEALTH_SCORE: SyntheticHealthScore = {
  score: 96,
  status: "Excellent",
  trend: 2,
  previousScore: 94,
  breakdown: {
    successRate: 98.5,
    availability: 99.99,
    failureCount: 12,
    avgDuration: 1.2,
  },
};

// ─── Scorecard ────────────────────────────────────────
export const MOCK_SCORECARD: SyntheticScorecard = {
  totalJourneys: 45,
  healthy: 38,
  warning: 4,
  failed: 3,
};

// ─── Journeys ─────────────────────────────────────────
export const MOCK_JOURNEYS: SyntheticJourney[] = [
  {
    id: "j1",
    name: "Checkout Flow",
    status: "Failed",
    duration: "1.8s",
    durationMs: 1800,
    browser: "Chrome",
    device: "Desktop",
    environment: "Production",
    timestamp: "2026-06-15T14:02:45Z",
    steps: [
      { name: "Open Homepage", stepType: "Open URL", status: "Passed", duration: "320ms", durationMs: 320, reason: null },
      { name: "Login", stepType: "Click Element", status: "Passed", duration: "450ms", durationMs: 450, reason: null },
      { name: "Generate Report", stepType: "Submit Form", status: "Failed", duration: "1030ms", durationMs: 1030, reason: "Element Not Found", selector: "#generate-report-btn", expectedResult: "Report generated successfully", actualResult: "Button not visible on page", errorMessage: "Timed out waiting for #generate-report-btn to be visible" },
      { name: "Download PDF", stepType: "File Download Validation", status: "Skipped", duration: "-", durationMs: 0, reason: null },
    ],
  },
  {
    id: "j2",
    name: "User Signup",
    status: "Passed",
    duration: "1.1s",
    durationMs: 1100,
    browser: "Firefox",
    device: "Desktop",
    environment: "Staging",
    timestamp: "2026-06-15T14:15:00Z",
    steps: [
      { name: "Navigate to /signup", stepType: "Open URL", status: "Passed", duration: "400ms", durationMs: 400, reason: null },
      { name: "Fill Registration Form", stepType: "Fill Input", status: "Passed", duration: "300ms", durationMs: 300, reason: null },
      { name: "Submit", stepType: "Submit Form", status: "Passed", duration: "400ms", durationMs: 400, reason: null },
    ],
  },
  {
    id: "j3",
    name: "API Health Check",
    status: "Passed",
    duration: "250ms",
    durationMs: 250,
    browser: "Chrome",
    device: "Desktop",
    environment: "Production",
    timestamp: "2026-06-15T14:30:00Z",
    steps: [
      { name: "GET /api/v1/health", stepType: "API Validation", status: "Passed", duration: "250ms", durationMs: 250, reason: null },
    ],
  },
  {
    id: "j4",
    name: "Payment Gateway Flow",
    status: "Failed",
    duration: "3.2s",
    durationMs: 3200,
    browser: "Safari",
    device: "Mobile",
    environment: "Production",
    timestamp: "2026-06-15T13:45:00Z",
    steps: [
      { name: "Open Cart", stepType: "Open URL", status: "Passed", duration: "200ms", durationMs: 200, reason: null },
      { name: "Proceed to Checkout", stepType: "Click Element", status: "Passed", duration: "350ms", durationMs: 350, reason: null },
      { name: "Enter Payment Details", stepType: "Fill Input", status: "Passed", duration: "500ms", durationMs: 500, reason: null },
      { name: "Submit Payment", stepType: "Submit Form", status: "Failed", duration: "2150ms", durationMs: 2150, reason: "Timeout", selector: ".payment-gateway-iframe", expectedResult: "Payment processed successfully", actualResult: "Third-party iframe failed to load within timeout", errorMessage: "Timeout exceeded 2000ms waiting for iframe content" },
    ],
  },
  {
    id: "j5",
    name: "Dashboard Load Test",
    status: "Warning",
    duration: "2.9s",
    durationMs: 2900,
    browser: "Edge",
    device: "Tablet",
    environment: "Staging",
    timestamp: "2026-06-15T14:10:00Z",
    steps: [
      { name: "Login as Admin", stepType: "Submit Form", status: "Passed", duration: "600ms", durationMs: 600, reason: null },
      { name: "Navigate to Dashboard", stepType: "Verify URL", status: "Passed", duration: "300ms", durationMs: 300, reason: null },
      { name: "Verify Chart Rendering", stepType: "Verify Text", status: "Passed", duration: "800ms", durationMs: 800, reason: null },
      { name: "Wait for Data Load", stepType: "Wait For Element", status: "Failed", duration: "1200ms", durationMs: 1200, reason: "Slow Response", selector: "#dashboard-data-grid", expectedResult: "Data grid populated within 1s", actualResult: "Data load took 1.2s", errorMessage: "API response delayed due to high server load" },
    ],
  },
];

// ─── Waterfall Data ──────────────────────────────────
export const MOCK_WATERFALL: WaterfallData = {
  dns: 40,
  tcp: 20,
  ssl: 50,
  ttfb: 120,
  domLoad: 300,
  resourceDownload: 450,
  pageLoadComplete: 1200,
  bottleneckLabel: "Resource Download",
  bottleneckMs: 450,
  aiRecommendation: "Large image assets increased load time. Optimize images and lazy load resources.",
};

// ─── Run Details ──────────────────────────────────────
export const MOCK_RUN_DETAILS: RunDetails = {
  executionId: "EXEC-20260615-001",
  journeyName: "Checkout Flow",
  browser: "Chrome",
  device: "Desktop",
  environment: "Production",
  status: "Failed",
  duration: "1.8s",
  executionTime: "2026-06-15T14:02:45Z",
  failureInfo: {
    failedStep: "Generate Report",
    failureReason: "Element Not Found",
    selector: "#generate-report-btn",
    errorMessage: "Timed out waiting for #generate-report-btn to be visible",
    expectedResult: "Report generated successfully",
    actualResult: "Button not visible on page",
  },
  consoleLogs: [
    { level: "log", message: "Navigating to homepage", timestamp: "14:02:45.001" },
    { level: "log", message: "Page loaded successfully", timestamp: "14:02:45.320" },
    { level: "log", message: "Clicking login button", timestamp: "14:02:45.450" },
    { level: "error", message: "Element #generate-report-btn not found after 1000ms wait", timestamp: "14:02:46.480" },
    { level: "error", message: "Script execution failed: Timed out", timestamp: "14:02:46.490" },
  ],
  networkRequests: [
    { url: "GET /api/v1/homepage", statusCode: 200, responseTime: "120ms", responseTimeMs: 120, method: "GET" },
    { url: "POST /api/auth/login", statusCode: 200, responseTime: "245ms", responseTimeMs: 245, method: "POST" },
    { url: "POST /api/reports/generate", statusCode: 404, responseTime: "1030ms", responseTimeMs: 1030, method: "POST" },
    { url: "GET /api/reports/templates", statusCode: 200, responseTime: "80ms", responseTimeMs: 80, method: "GET" },
  ],
  screenshots: {
    before: "/window.svg",
    after: "/window.svg",
  },
  aiInvestigation: {
    rootCause: "Selector changed after deployment.",
    recommendation: "Update locator strategy.",
  },
  waterfall: MOCK_WATERFALL,
};

// ─── Geo Regions ──────────────────────────────────────
export const MOCK_GEO_REGIONS: GeoRegion[] = [
  {
    country: "India",
    flag: "🇮🇳",
    successRate: 99.5,
    latency: "180ms",
    latencyMs: 180,
    failedRuns: 2,
    lastExecution: "1 min ago",
    cities: [
      { name: "Chennai", successRate: 99.8, latency: "120ms", latencyMs: 120, failedRuns: 0 },
      { name: "Bangalore", successRate: 99.5, latency: "150ms", latencyMs: 150, failedRuns: 1 },
      { name: "Mumbai", successRate: 99.2, latency: "190ms", latencyMs: 190, failedRuns: 1 },
      { name: "Delhi", successRate: 98.9, latency: "220ms", latencyMs: 220, failedRuns: 2 },
    ],
  },
  {
    country: "USA",
    flag: "🇺🇸",
    successRate: 98.8,
    latency: "320ms",
    latencyMs: 320,
    failedRuns: 4,
    lastExecution: "2 mins ago",
    cities: [
      { name: "New York", successRate: 99.1, latency: "280ms", latencyMs: 280, failedRuns: 1 },
      { name: "San Francisco", successRate: 98.5, latency: "350ms", latencyMs: 350, failedRuns: 2 },
      { name: "Dallas", successRate: 99.0, latency: "300ms", latencyMs: 300, failedRuns: 1 },
      { name: "Chicago", successRate: 98.6, latency: "340ms", latencyMs: 340, failedRuns: 1 },
    ],
  },
  {
    country: "Germany",
    flag: "🇩🇪",
    successRate: 99.7,
    latency: "150ms",
    latencyMs: 150,
    failedRuns: 1,
    lastExecution: "30 secs ago",
    cities: [
      { name: "Frankfurt", successRate: 99.9, latency: "110ms", latencyMs: 110, failedRuns: 0 },
      { name: "Berlin", successRate: 99.6, latency: "160ms", latencyMs: 160, failedRuns: 0 },
      { name: "Munich", successRate: 99.5, latency: "170ms", latencyMs: 170, failedRuns: 1 },
    ],
  },
  {
    country: "Singapore",
    flag: "🇸🇬",
    successRate: 99.3,
    latency: "210ms",
    latencyMs: 210,
    failedRuns: 3,
    lastExecution: "1 min ago",
    cities: [
      { name: "Singapore", successRate: 99.3, latency: "210ms", latencyMs: 210, failedRuns: 3 },
    ],
  },
  {
    country: "UK",
    flag: "🇬🇧",
    successRate: 99.1,
    latency: "250ms",
    latencyMs: 250,
    failedRuns: 2,
    lastExecution: "45 secs ago",
    cities: [
      { name: "London", successRate: 99.2, latency: "230ms", latencyMs: 230, failedRuns: 1 },
      { name: "Manchester", successRate: 98.8, latency: "280ms", latencyMs: 280, failedRuns: 1 },
    ],
  },
];

// ─── Root Causes ─────────────────────────────────────
export const MOCK_ROOT_CAUSES: RootCauseEntry[] = [
  { id: "rc1", type: "Element Not Found", selector: "#generate-report-btn", occurrences: 34, severity: "High", environment: "Production", suggestedFix: "Selector changed after deployment." },
  { id: "rc2", type: "Timeout", selector: ".payment-gateway-iframe", occurrences: 12, severity: "Critical", environment: "Staging", suggestedFix: "Third-party service slow response." },
  { id: "rc3", type: "Slow Response", selector: "#dashboard-data-grid", occurrences: 8, severity: "Medium", environment: "Staging", suggestedFix: "Optimize API query performance and add caching." },
  { id: "rc4", type: "Assertion Failed", selector: "#price-total", occurrences: 5, severity: "High", environment: "Production", suggestedFix: "Tax calculation logic changed in latest deployment." },
];

// ─── Alerts ───────────────────────────────────────────
export const MOCK_ALERTS: SyntheticAlert[] = [
  { id: "a1", title: "Checkout Journey Failed", severity: "Critical", timestamp: "2 mins ago", affectedRuns: 5, type: "Element Not Found" },
  { id: "a2", title: "High Latency Detected", severity: "Warning", timestamp: "15 mins ago", affectedRuns: 12, type: "Timeout" },
  { id: "a3", title: "Payment Gateway Timeout", severity: "Critical", timestamp: "30 mins ago", affectedRuns: 8, type: "Timeout" },
  { id: "a4", title: "Safari Rendering Issue", severity: "Warning", timestamp: "1 hour ago", affectedRuns: 3, type: "Assertion Failed" },
];

// ─── Browser Coverage / Comparison ────────────────────
export const MOCK_BROWSER_COVERAGE: BrowserComparison[] = [
  { browser: "Chrome", successRate: 99.8, averageDuration: "1.1s", averageDurationMs: 1100, failureCount: 4, isWorst: false },
  { browser: "Firefox", successRate: 98.9, averageDuration: "1.3s", averageDurationMs: 1300, failureCount: 12, isWorst: false },
  { browser: "Safari", successRate: 95.4, averageDuration: "1.5s", averageDurationMs: 1500, failureCount: 45, isWorst: true },
  { browser: "Edge", successRate: 99.1, averageDuration: "1.2s", averageDurationMs: 1200, failureCount: 8, isWorst: false },
];

// ─── Historical Runs ─────────────────────────────────
export const MOCK_HISTORICAL_RUNS = [
  { time: "09:00", status: "Passed" },
  { time: "10:00", status: "Passed" },
  { time: "11:00", status: "Passed" },
  { time: "12:00", status: "Passed" },
  { time: "13:00", status: "Passed" },
  { time: "14:00", status: "Passed" },
  { time: "15:00", status: "Failed" },
  { time: "16:00", status: "Passed" },
  { time: "17:00", status: "Passed" },
  { time: "18:00", status: "Passed" },
  { time: "19:00", status: "Passed" },
  { time: "20:00", status: "Passed" },
];

// ─── Screenshots ──────────────────────────────────────
export const MOCK_SCREENSHOTS = [
  { id: "s1", journey: "Checkout Flow", timestamp: "15:02:45 UTC", browser: "Chrome" as const, environment: "Production" as const, src: "/window.svg" },
  { id: "s2", journey: "Profile Update", timestamp: "14:22:10 UTC", browser: "Firefox" as const, environment: "Staging" as const, src: "/window.svg" },
  { id: "s3", journey: "Payment Gateway", timestamp: "13:45:00 UTC", browser: "Safari" as const, environment: "Production" as const, src: "/window.svg" },
  { id: "s4", journey: "Dashboard Load", timestamp: "14:10:30 UTC", browser: "Edge" as const, environment: "Staging" as const, src: "/window.svg" },
];

// ─── Alert Rules ─────────────────────────────────────
export const MOCK_ALERT_RULES: AlertRule[] = [
  { id: "ar1", name: "Success Rate Drop", condition: "success_rate_below", threshold: 95, severity: "Critical", enabled: true, createdAt: "2026-06-01", lastTriggered: "2026-06-15T14:02:00Z" },
  { id: "ar2", name: "High Duration", condition: "duration_above", threshold: 3, severity: "Warning", enabled: true, createdAt: "2026-06-01", lastTriggered: "2026-06-15T13:45:00Z" },
  { id: "ar3", name: "Consecutive Failures", condition: "consecutive_failures", threshold: 3, severity: "Incident", enabled: true, createdAt: "2026-06-05", lastTriggered: "2026-06-14T10:00:00Z" },
  { id: "ar4", name: "Availability Drop", condition: "availability_below", threshold: 99, severity: "Incident", enabled: false, createdAt: "2026-06-01", lastTriggered: null },
];

// ─── Alert History ───────────────────────────────────
export const MOCK_ALERT_HISTORY: AlertHistoryItem[] = [
  { id: "ah1", ruleId: "ar1", ruleName: "Success Rate Drop", severity: "Critical", message: "Checkout Flow success rate dropped to 82%", timestamp: "2026-06-15T14:02:00Z", acknowledged: false },
  { id: "ah2", ruleId: "ar2", ruleName: "High Duration", severity: "Warning", message: "Payment Gateway duration exceeded 3s threshold", timestamp: "2026-06-15T13:45:00Z", acknowledged: false },
  { id: "ah3", ruleId: "ar3", ruleName: "Consecutive Failures", severity: "Incident", message: "Checkout Flow failed 3 consecutive times", timestamp: "2026-06-14T10:00:00Z", acknowledged: true },
  { id: "ah4", ruleId: "ar1", ruleName: "Success Rate Drop", severity: "Critical", message: "User Signup success rate dropped to 88%", timestamp: "2026-06-13T09:30:00Z", acknowledged: true },
];

// ─── Scheduled Tests ─────────────────────────────────
export const MOCK_SCHEDULED_TESTS: ScheduledTest[] = [
  { id: "st1", journeyName: "Checkout Flow", frequency: "Every 5 Minutes", lastRun: "2 mins ago", nextRun: "in 3 mins", totalRuns: 12450, enabled: true },
  { id: "st2", journeyName: "User Signup", frequency: "Every 15 Minutes", lastRun: "5 mins ago", nextRun: "in 10 mins", totalRuns: 4150, enabled: true },
  { id: "st3", journeyName: "API Health Check", frequency: "Every 5 Minutes", lastRun: "1 min ago", nextRun: "in 4 mins", totalRuns: 24800, enabled: true },
  { id: "st4", journeyName: "Payment Gateway", frequency: "Hourly", lastRun: "25 mins ago", nextRun: "in 35 mins", totalRuns: 720, enabled: true },
  { id: "st5", journeyName: "Dashboard Load", frequency: "Every 30 Minutes", lastRun: "12 mins ago", nextRun: "in 18 mins", totalRuns: 3400, enabled: false },
];

// ─── Execution History ───────────────────────────────
export const MOCK_EXECUTION_HISTORY: ExecutionHistoryEntry[] = [
  { executionId: "EXEC-001", journeyName: "Checkout Flow", status: "Failed", duration: "1.8s", browser: "Chrome", device: "Desktop", environment: "Production", timestamp: "2026-06-15T14:02:45Z" },
  { executionId: "EXEC-002", journeyName: "User Signup", status: "Passed", duration: "1.1s", browser: "Firefox", device: "Desktop", environment: "Staging", timestamp: "2026-06-15T14:15:00Z" },
  { executionId: "EXEC-003", journeyName: "API Health Check", status: "Passed", duration: "250ms", browser: "Chrome", device: "Desktop", environment: "Production", timestamp: "2026-06-15T14:30:00Z" },
  { executionId: "EXEC-004", journeyName: "Payment Gateway Flow", status: "Failed", duration: "3.2s", browser: "Safari", device: "Mobile", environment: "Production", timestamp: "2026-06-15T13:45:00Z" },
  { executionId: "EXEC-005", journeyName: "Dashboard Load Test", status: "Warning", duration: "2.9s", browser: "Edge", device: "Tablet", environment: "Staging", timestamp: "2026-06-15T14:10:00Z" },
  { executionId: "EXEC-006", journeyName: "Checkout Flow", status: "Passed", duration: "1.2s", browser: "Chrome", device: "Desktop", environment: "Production", timestamp: "2026-06-15T13:57:00Z" },
  { executionId: "EXEC-007", journeyName: "User Signup", status: "Passed", duration: "1.0s", browser: "Chrome", device: "Mobile", environment: "Development", timestamp: "2026-06-15T14:00:00Z" },
  { executionId: "EXEC-008", journeyName: "API Health Check", status: "Passed", duration: "230ms", browser: "Firefox", device: "Desktop", environment: "Production", timestamp: "2026-06-15T14:25:00Z" },
  { executionId: "EXEC-009", journeyName: "Checkout Flow", status: "Failed", duration: "1.9s", browser: "Safari", device: "Desktop", environment: "Production", timestamp: "2026-06-15T13:52:00Z" },
  { executionId: "EXEC-010", journeyName: "Dashboard Load Test", status: "Passed", duration: "1.8s", browser: "Chrome", device: "Desktop", environment: "Staging", timestamp: "2026-06-15T13:40:00Z" },
];

// ─── AI Failure Insights ──────────────────────────────
export const MOCK_AI_FAILURE_INSIGHTS: AIFailureInsight[] = [
  { id: "afi1", journeyName: "Checkout Journey", failureCount: 12, timeWindow: "last 24 hours", rootCause: "Element selector changed.", recommendation: "Update automation locator.", severity: "high" },
  { id: "afi2", journeyName: "Login Journey", failureCount: 8, timeWindow: "last 24 hours", rootCause: "Authentication API slowdown.", recommendation: "Investigate backend authentication service.", severity: "high" },
  { id: "afi3", journeyName: "Payment Gateway", failureCount: 5, timeWindow: "last 12 hours", rootCause: "Third-party iframe timeout configuration changed.", recommendation: "Update iframe wait timeout strategy and add retry logic.", severity: "medium" },
  { id: "afi4", journeyName: "Dashboard Load", failureCount: 3, timeWindow: "last 6 hours", rootCause: "API response time degradation due to increased data volume.", recommendation: "Implement pagination and server-side data aggregation.", severity: "medium" },
];

// ─── Historical Trends (last 24 hours) ───────────────
export const MOCK_TREND_DATA: Record<string, TrendDataPoint[]> = {
  success_rate: [
    { timestamp: "00:00", value: 98.2 }, { timestamp: "02:00", value: 98.5 },
    { timestamp: "04:00", value: 98.1 }, { timestamp: "06:00", value: 97.8 },
    { timestamp: "08:00", value: 96.5 }, { timestamp: "10:00", value: 95.2 },
    { timestamp: "12:00", value: 94.8 }, { timestamp: "14:00", value: 95.5 },
    { timestamp: "16:00", value: 96.2 }, { timestamp: "18:00", value: 97.0 },
    { timestamp: "20:00", value: 97.8 }, { timestamp: "22:00", value: 98.0 },
  ],
  failure_count: [
    { timestamp: "00:00", value: 3 }, { timestamp: "02:00", value: 2 },
    { timestamp: "04:00", value: 4 }, { timestamp: "06:00", value: 5 },
    { timestamp: "08:00", value: 8 }, { timestamp: "10:00", value: 12 },
    { timestamp: "12:00", value: 15 }, { timestamp: "14:00", value: 10 },
    { timestamp: "16:00", value: 7 }, { timestamp: "18:00", value: 5 },
    { timestamp: "20:00", value: 4 }, { timestamp: "22:00", value: 3 },
  ],
  duration: [
    { timestamp: "00:00", value: 1.1 }, { timestamp: "02:00", value: 1.2 },
    { timestamp: "04:00", value: 1.3 }, { timestamp: "06:00", value: 1.4 },
    { timestamp: "08:00", value: 1.8 }, { timestamp: "10:00", value: 2.1 },
    { timestamp: "12:00", value: 2.4 }, { timestamp: "14:00", value: 1.9 },
    { timestamp: "16:00", value: 1.5 }, { timestamp: "18:00", value: 1.3 },
    { timestamp: "20:00", value: 1.2 }, { timestamp: "22:00", value: 1.1 },
  ],
  availability: [
    { timestamp: "00:00", value: 99.99 }, { timestamp: "02:00", value: 99.99 },
    { timestamp: "04:00", value: 99.98 }, { timestamp: "06:00", value: 99.97 },
    { timestamp: "08:00", value: 99.95 }, { timestamp: "10:00", value: 99.92 },
    { timestamp: "12:00", value: 99.90 }, { timestamp: "14:00", value: 99.93 },
    { timestamp: "16:00", value: 99.95 }, { timestamp: "18:00", value: 99.97 },
    { timestamp: "20:00", value: 99.98 }, { timestamp: "22:00", value: 99.99 },
  ],
};

export const MOCK_TREND_TIME_FILTERS = ["1 Hour", "24 Hours", "7 Days", "30 Days"];

// ─── Journey Builder Steps (template) ────────────────
export const MOCK_JOURNEY_BUILDER_STEPS: JourneyBuilderStep[] = [
  { id: "step-1", stepType: "Open URL", label: "Homepage", config: { url: "https://example.com" } },
  { id: "step-2", stepType: "Click Element", label: "Login", config: { selector: "#login-btn" } },
  { id: "step-3", stepType: "Submit Form", label: "Generate Report", config: { selector: "#report-form" } },
  { id: "step-4", stepType: "File Download Validation", label: "Download PDF", config: { expectedFileType: ".pdf" } },
];

// ─── Overview Metrics (extending existing) ───────────
export const OVERVIEW_METRICS = [
  { label: "Success Rate", value: "98.5%", trend: "+0.2%", status: "good" },
  { label: "Availability", value: "99.99%", trend: "0.00%", status: "good" },
  { label: "Failed Runs", value: "12", trend: "-3", status: "warning" },
  { label: "Avg Duration", value: "1.2s", trend: "-0.1s", status: "good" },
  { label: "Active Journeys", value: "45", trend: "+2", status: "neutral" },
  { label: "Total Executions", value: "12,450", trend: "+1.2k", status: "neutral" },
];

// ─── Execution Timeline ──────────────────────────────
export const MOCK_EXECUTION_TIMELINE = [
  { time: "09:00 AM", status: "Passed" as const, duration: "1.2s", journey: "Checkout Flow" },
  { time: "09:15 AM", status: "Failed" as const, duration: "2.1s", journey: "User Signup" },
  { time: "09:30 AM", status: "Passed" as const, duration: "0.8s", journey: "API Health Check" },
  { time: "09:45 AM", status: "Passed" as const, duration: "1.5s", journey: "Payment Gateway" },
  { time: "10:00 AM", status: "Warning" as const, duration: "2.9s", journey: "Dashboard Load" },
];
