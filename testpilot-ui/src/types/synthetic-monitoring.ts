// ─── Synthetic Monitoring Enterprise Types ────────────

export type JourneyStatus = "Passed" | "Failed" | "Warning" | "Skipped";

export type BrowserType = "Chrome" | "Firefox" | "Safari" | "Edge";
export type DeviceType = "Desktop" | "Mobile" | "Tablet";
export type EnvironmentType = "Production" | "Staging" | "Development";

export type JourneyStepType =
  | "Open URL"
  | "Click Element"
  | "Fill Input"
  | "Submit Form"
  | "Wait For Element"
  | "Verify Text"
  | "Verify URL"
  | "Screenshot"
  | "API Validation"
  | "File Download Validation";

export interface JourneyStep {
  name: string;
  stepType: JourneyStepType;
  status: JourneyStatus;
  duration: string;
  durationMs: number;
  reason: string | null;
  selector?: string;
  expectedResult?: string;
  actualResult?: string;
  errorMessage?: string;
}

export interface SyntheticJourney {
  id: string;
  name: string;
  status: JourneyStatus;
  duration: string;
  durationMs: number;
  steps: JourneyStep[];
  browser: BrowserType;
  device: DeviceType;
  environment: EnvironmentType;
  timestamp: string;
}

export interface ExecutionContext {
  browser: BrowserType;
  device: DeviceType;
  environment: EnvironmentType;
}

// ─── Synthetic Health Score ────────────────────────────
export interface SyntheticHealthScore {
  score: number;
  status: "Excellent" | "Good" | "Warning";
  trend: number;
  previousScore: number;
  breakdown: {
    successRate: number;
    availability: number;
    failureCount: number;
    avgDuration: number;
  };
}

// ─── Geo Execution Monitoring ──────────────────────────
export interface GeoRegion {
  country: string;
  flag: string;
  successRate: number;
  latency: string;
  latencyMs: number;
  failedRuns: number;
  lastExecution: string;
  cities: GeoCity[];
}

export interface GeoCity {
  name: string;
  successRate: number;
  latency: string;
  latencyMs: number;
  failedRuns: number;
}

// ─── Waterfall Performance ────────────────────────────
export interface WaterfallMetric {
  label: string;
  durationMs: number;
  category: "network" | "backend" | "frontend";
  color: string;
}

export interface WaterfallData {
  dns: number;
  tcp: number;
  ssl: number;
  ttfb: number;
  domLoad: number;
  resourceDownload: number;
  pageLoadComplete: number;
  bottleneckLabel: string;
  bottleneckMs: number;
  aiRecommendation: string;
}

// ─── Run Details / Investigation ──────────────────────
export interface ConsoleLog {
  level: "log" | "warn" | "error" | "info";
  message: string;
  timestamp: string;
}

export interface NetworkRequest {
  url: string;
  statusCode: number;
  responseTime: string;
  responseTimeMs: number;
  method: string;
}

export interface AIInvestigation {
  rootCause: string;
  recommendation: string;
}

export interface RunDetails {
  executionId: string;
  journeyName: string;
  browser: BrowserType;
  device: DeviceType;
  environment: EnvironmentType;
  status: JourneyStatus;
  duration: string;
  executionTime: string;
  failureInfo: {
    failedStep: string;
    failureReason: string;
    selector: string;
    errorMessage: string;
    expectedResult: string;
    actualResult: string;
  } | null;
  consoleLogs: ConsoleLog[];
  networkRequests: NetworkRequest[];
  screenshots: {
    before: string;
    after: string;
  } | null;
  aiInvestigation: AIInvestigation | null;
  waterfall: WaterfallData | null;
}

// ─── Alert Rule Engine ────────────────────────────────
export type AlertSeverity = "Critical" | "Warning" | "Incident";
export type AlertCondition =
  | "success_rate_below"
  | "duration_above"
  | "consecutive_failures"
  | "availability_below";

export interface AlertRule {
  id: string;
  name: string;
  condition: AlertCondition;
  threshold: number;
  severity: AlertSeverity;
  enabled: boolean;
  createdAt: string;
  lastTriggered: string | null;
}

export interface AlertHistoryItem {
  id: string;
  ruleId: string;
  ruleName: string;
  severity: AlertSeverity;
  message: string;
  timestamp: string;
  acknowledged: boolean;
}

// ─── Test Scheduling ──────────────────────────────────
export type ScheduleFrequency =
  | "Every 5 Minutes"
  | "Every 15 Minutes"
  | "Every 30 Minutes"
  | "Hourly"
  | "Daily"
  | "Weekly";

export interface ScheduledTest {
  id: string;
  journeyName: string;
  frequency: ScheduleFrequency;
  lastRun: string;
  nextRun: string;
  totalRuns: number;
  enabled: boolean;
}

// ─── Execution History Entry ──────────────────────────
export interface ExecutionHistoryEntry {
  executionId: string;
  journeyName: string;
  status: JourneyStatus;
  duration: string;
  browser: BrowserType;
  device: DeviceType;
  environment: EnvironmentType;
  timestamp: string;
}

// ─── AI Failure Analysis ──────────────────────────────
export interface AIFailureInsight {
  id: string;
  journeyName: string;
  failureCount: number;
  timeWindow: string;
  rootCause: string;
  recommendation: string;
  severity: "high" | "medium" | "low";
}

// ─── Historical Trend ─────────────────────────────────
export interface TrendDataPoint {
  timestamp: string;
  value: number;
}

export type TrendMetric =
  | "success_rate"
  | "failure_count"
  | "duration"
  | "availability";

// ─── Browser Comparison ───────────────────────────────
export interface BrowserComparison {
  browser: BrowserType;
  successRate: number;
  averageDuration: string;
  averageDurationMs: number;
  failureCount: number;
  isWorst: boolean;
}

// ─── Scorecard ─────────────────────────────────────────
export interface SyntheticScorecard {
  totalJourneys: number;
  healthy: number;
  warning: number;
  failed: number;
}

// ─── Journey Builder ──────────────────────────────────
export interface JourneyBuilderStep {
  id: string;
  stepType: JourneyStepType;
  label: string;
  config: Record<string, string>;
}

// ─── Root Cause Analysis ──────────────────────────────
export interface RootCauseEntry {
  id: string;
  type: string;
  selector: string;
  occurrences: number;
  severity: "Critical" | "High" | "Medium" | "Low";
  environment: EnvironmentType;
  suggestedFix: string;
}

// ─── Synthetic Alert ──────────────────────────────────
export interface SyntheticAlert {
  id: string;
  title: string;
  severity: "Critical" | "Warning" | "Info";
  timestamp: string;
  affectedRuns: number;
  type: string;
}
